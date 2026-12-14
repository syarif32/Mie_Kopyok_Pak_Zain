import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { parseDashboardData, type DashboardResponse } from "@/lib/dashboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function respond(body: DashboardResponse, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}

export async function GET() {
  try {
    const session = await auth();
    const email = session?.user?.email?.trim().toLowerCase();
    if (!email) return respond({ ok: false, error: "Silakan masuk dengan Google terlebih dahulu." }, 401);

    const endpoint = process.env.PROMO_APPS_SCRIPT_URL?.trim();
    const secret = process.env.PROMO_API_SECRET?.trim();
    if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
      return respond({ ok: false, error: "Layanan dashboard belum dikonfigurasi." }, 503);
    }

    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "get_dashboard", email, secret }),
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
    });

    if (!upstream.ok) throw Error("Upstream unavailable");
    const result = await upstream.json();
    console.log("[Apps Script Response]", {
  httpStatus: upstream.status,
  ok: result?.ok,
  code: result?.code,
  historyCount: result?.dashboard?.history?.length,
  hasSubEmail: result?.dashboard?.history?.[0]
    ?.subEmail !== undefined,
});
    if (result?.ok !== true) throw Error("Upstream rejected dashboard request");

    return respond({ ok: true, dashboard: parseDashboardData(result.dashboard) });
 } catch (error) {
  console.error("[Dashboard Error]", error);

  return respond(
    {
      ok: false,
      error: "Riwayat promo belum dapat dimuat. Silakan coba lagi.",
    },
    503
  );
}
}
