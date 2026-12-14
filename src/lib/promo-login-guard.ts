import { parseLoyalty, type Loyalty } from "@/lib/promo";
// Hanya digunakan pada server (auth.ts dan Server Component).
export type PromoLoginStatus = "allowed" | "used" | "unavailable";

export type PromoLoginInfo = { status: PromoLoginStatus; loyalty: Loyalty | null };

export async function getPromoLoginInfo(email: string): Promise<PromoLoginInfo> {
  const unavailable: PromoLoginInfo = { status: "unavailable", loyalty: null };
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    return unavailable;
  }

  const endpoint = process.env.PROMO_APPS_SCRIPT_URL?.trim();
  const secret = process.env.PROMO_API_SECRET?.trim();
  if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    return unavailable;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check_login", email: normalizedEmail, secret }),
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return unavailable;
    const result = await response.json();
    if (result?.ok === true && result.allowed === true && result.reason === null) return { status: "allowed", loyalty: parseLoyalty(result.loyalty) };
    if (result?.ok === true && result.allowed === false && result.reason === "SUB_USED_BY_OTHER") return { status: "used", loyalty: null };
    return unavailable;
  } catch {
    // Jangan izinkan login saat pemeriksaan status tidak bisa dilakukan.
    // Jangan bocorkan email, secret, atau respons Apps Script.
    return unavailable;
  }
}

export async function getPromoLoginStatus(email: string): Promise<PromoLoginStatus> {
  return (await getPromoLoginInfo(email)).status;
}
