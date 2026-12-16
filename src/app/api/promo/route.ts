import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { MAX_FEEDBACK_LENGTH, MAX_PHOTO_BYTES, isReward, type PromoVoucher } from "@/lib/promo";

export const runtime = "nodejs";

const MAX_BODY_BYTES = MAX_PHOTO_BYTES + 64 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const requestPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

function text(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function imageType(bytes: Uint8Array) {
  if (bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v)) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) return fail("Silakan masuk dengan akun Google terlebih dahulu.", 401);
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail("Permintaan tidak diizinkan.", 403);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) return fail("Format pengajuan tidak valid.", 415);
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) return fail("Ukuran foto maksimal 2 MB.", 413);

  const endpoint = process.env.PROMO_APPS_SCRIPT_URL?.trim();
  const secret = process.env.PROMO_API_SECRET?.trim();
  if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    return fail("Promo belum dikonfigurasi. Hubungi penjual.", 503);
  }

  let form: FormData;
  try {
    // Limit streamed data too, so a missing Content-Length cannot bypass the cap.
    const reader = request.body?.getReader();
    if (!reader) return fail("Formulir kosong.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return fail("Ukuran pengajuan terlalu besar.", 413);
      }
      chunks.push(value);
    }
    const data = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { data.set(chunk, offset); offset += chunk.byteLength; }
    form = await new Response(data.buffer, {
      headers: { "Content-Type": request.headers.get("content-type")! },
    }).formData();
  } catch { return fail("Formulir tidak valid."); }

  const subEmail = text(form, "subEmail").toLowerCase();
  const rating = Number(text(form, "rating"));
  const feedback = text(form, "feedback");
  const drink = text(form, "drink");
  const requestId = text(form, "requestId");
  const stepText = text(form, "expectedStep");
  const expectedStep = Number(stepText);

  if (text(form, "website")) return fail("Pengajuan tidak valid.");
  if (!emailPattern.test(subEmail) || subEmail.length > 254) return fail("Email klaim tidak valid.");
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("Rating harus antara 1 dan 5.");
  if (feedback.length < 5 || feedback.length > MAX_FEEDBACK_LENGTH) return fail("Feedback harus berisi 5–1000 karakter.");
  if (!isReward(drink) || !/^\d{1,12}$/.test(stepText) || !Number.isSafeInteger(expectedStep) || expectedStep % 5 !== 0 || text(form, "consent") !== "true" || !requestPattern.test(requestId)) return fail("Data pengajuan tidak lengkap.");

  let photo: { mime: string; base64: string } | null = null;
  const upload = form.get("photo");
  if (upload !== null) {
    if (typeof upload === "string" || upload.size === 0 || upload.size > MAX_PHOTO_BYTES) return fail("Foto tidak valid atau melebihi 2 MB.", 413);
    const bytes = new Uint8Array(await upload.arrayBuffer());
    const mime = imageType(bytes);
    if (!mime || mime !== upload.type) return fail("Foto harus berupa JPG, PNG atau WebP asli.", 415);
    photo = { mime, base64: Buffer.from(bytes).toString("base64") };
  }

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "claim", secret, email, subEmail, rating, feedback, drink, requestId, loyaltyVersion: 2, expectedStep, consent: true, photo }),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
      redirect: "follow",
    });
    if (!upstream.ok) return fail("Layanan promo sedang tidak tersedia. Coba lagi.", 503);
    const result = await upstream.json();
    if (result.ok === true) {
      const voucher = result.voucher as Partial<PromoVoucher>;
      if (!voucher || typeof voucher.code !== "string" || !isReward(voucher.drink) || typeof voucher.expiresAt !== "string" || !Number.isFinite(Date.parse(voucher.expiresAt))) {
        return fail("Respons promo tidak valid. Hubungi penjual.", 502);
      }
      return NextResponse.json({ ok: true, voucher: { code: voucher.code, drink: voucher.drink, expiresAt: voucher.expiresAt } }, { headers: { "Cache-Control": "no-store" } });
    }

    const known: Record<string, { error: string; status: number }> = {
      LOGIN_USED_AS_SUB: { error: "Email login ini sudah digunakan untuk voucher oleh akun lain pada periode promo ini.", status: 403 },
      LOYALTY_CHANGED: { error: "Status hadiah berubah. Muat ulang halaman untuk melihat hadiah terbaru.", status: 409 },
      DUPLICATE: { error: "Email klaim sudah memiliki voucher pada periode ini atau terhubung ke akun Google lain. Pengajuan yang ditolak hanya bisa diulang dari akun Google pengaju semula.", status: 409 },
      REQUEST_CONFLICT: { error: "Pengajuan ini sudah tercatat. Muat ulang halaman untuk membuat pengajuan baru atau periksa dashboard.", status: 409 },
      INVALID: { error: "Data pengajuan tidak valid. Periksa kembali formulir.", status: 400 },
      CLOSED: { error: "Promo sedang tidak aktif.", status: 409 },
      LIMIT: { error: "Kuota promo telah habis.", status: 409 },
      BUSY: { error: "Layanan sedang sibuk. Coba lagi sebentar.", status: 503 },
    };
    const mapped = known[result.code];
    return mapped ? fail(mapped.error, mapped.status) : fail("Pengajuan belum dapat diproses. Silakan coba lagi.", 503);
  } catch {
    // Never expose upstream payload, credentials, or spreadsheet contents.
    return fail("Koneksi ke layanan promo bermasalah. Silakan coba lagi tanpa menutup halaman.", 503);
  }
}
