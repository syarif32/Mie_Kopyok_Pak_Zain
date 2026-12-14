import { isReward, type Reward } from "@/lib/promo";

export const voucherCodePattern = /^MKZ-[A-F0-9]{12}$/;
export type CashierVoucher = {
  code: string;
  drink: Reward;
  status: "PENDING" | "REDEEMED" | "REJECTED" | "EXPIRED";
  expiresAt: string;
};
export type CashierResponse = { ok: true; voucher: CashierVoucher } | { ok: false; error: string };

export function parseCashierVoucher(value: unknown): CashierVoucher {
  if (!value || typeof value !== "object") throw Error("Invalid voucher");
  const v = value as Record<string, unknown>;
  if (typeof v.code !== "string" || !voucherCodePattern.test(v.code) || !isReward(v.drink) ||
      (v.status !== "PENDING" && v.status !== "REDEEMED" && v.status !== "REJECTED" && v.status !== "EXPIRED") ||
      typeof v.expiresAt !== "string" || !Number.isFinite(Date.parse(v.expiresAt))) throw Error("Invalid voucher");
  return { code: v.code, drink: v.drink, status: v.status, expiresAt: v.expiresAt };
}
