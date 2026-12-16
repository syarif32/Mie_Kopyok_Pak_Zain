import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isCashierEmail } from "@/lib/cashier-auth";
import { parseCashierVoucher, voucherCodePattern, type CashierResponse } from "@/lib/cashier";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
function respond(body: CashierResponse, status = 200, upstreamMs?: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store", ...(upstreamMs===undefined?{}:{"Server-Timing":"apps_script;dur="+upstreamMs}) } });
}

async function handle(request: Request, redeem: boolean) {
  try {
    const session = await auth();
    const actorEmail = session?.user?.email?.trim().toLowerCase();
    if (!actorEmail) return respond({ ok: false, error: "Silakan masuk sebagai kasir." }, 401);
    if (!isCashierEmail(actorEmail)) return respond({ ok: false, error: "Akun ini bukan akun kasir." }, 403);

    let code: unknown;
    if (redeem) {
      if (request.headers.get("sec-fetch-site") === "cross-site" ||
          !request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
        return respond({ ok: false, error: "Permintaan tidak diizinkan." }, 403);
      }
      try { code = (await request.json())?.code; }
      catch { return respond({ ok: false, error: "Kode tidak valid." }, 400); }
    } else {
      code = new URL(request.url).searchParams.get("code");
    }
    if (typeof code !== "string") return respond({ ok: false, error: "Kode tidak valid." }, 400);
    code = code.trim().toUpperCase();
    if (typeof code !== "string" || !voucherCodePattern.test(code)) return respond({ ok: false, error: "Kode tidak valid." }, 400);

    const endpoint = process.env.PROMO_APPS_SCRIPT_URL?.trim();
    const secret = process.env.PROMO_API_SECRET?.trim();
    if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
      throw Error("Configuration");
    }
    const started = performance.now();
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: redeem ? "cashier_redeem" : "cashier_lookup", code, actorEmail, secret }),
      cache: "no-store", redirect: "follow", signal: AbortSignal.timeout(25000),
    });
    if (!upstream.ok) throw Error("Upstream unavailable");
    const result = await upstream.json();
    if (result?.ok !== true) {
      const errors: Record<string, {status: number; error: string}> = {
        FORBIDDEN: {status:403,error:"Akun kasir belum terdaftar di sistem."},
        NOT_FOUND: {status:404,error:"Voucher tidak ditemukan."},
        ALREADY_REDEEMED: {status:409,error:"Voucher sudah ditukarkan. Jangan berikan hadiah lagi."},
        EXPIRED: {status:409,error:"Voucher sudah kedaluwarsa."},
        REJECTED: {status:409,error:"Voucher tidak berlaku."},
        INVALID: {status:400,error:"Kode voucher tidak valid."},
        BUSY: {status:503,error:"Sistem sedang sibuk. Periksa kembali voucher."},
      };
      const known = errors[String(result?.code)];
      if (!known) throw Error("Upstream rejected");
      return respond({ok:false,error:known.error},known.status);
    }
    const voucher = parseCashierVoucher(result.voucher);
    if (voucher.code !== code || (redeem && voucher.status !== "REDEEMED")) throw Error("Invalid response");
    return respond({ok:true,voucher},200,Math.round(performance.now()-started));
  } catch {
    return respond({ok:false,error:"Status voucher belum dapat dipastikan. Periksa ulang sebelum memberi hadiah."},503);
  }
}

export async function GET(request: Request) { return handle(request, false); }
export async function POST(request: Request) { return handle(request, true); }
