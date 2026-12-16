import { parseLoyalty, isReward, type Loyalty, type Reward } from "@/lib/promo";

export const voucherStatuses = ["PENDING", "REDEEMED", "REJECTED", "EXPIRED"] as const;
export type VoucherStatus = (typeof voucherStatuses)[number];

export type DashboardHistoryItem = {
  campaign: string;
  subEmail: string;
  code: string;
  drink: Reward;
  rating: number;
  feedback: string;
  createdAt: string;
  expiresAt: string;
  status: VoucherStatus;
  redeemedAt: string | null;
  rejectionReason: string | null;
  rejectedAt: string | null;
  attemptNumber: number;
  canRetry: boolean;
};

export type DashboardData = {
  loyalty: Loyalty;
  stats: {
    totalFeedback: number;
    activeVouchers: number;
    redeemedVouchers: number;
  };
  history: DashboardHistoryItem[];
  hasMore: boolean;
};

export type DashboardResponse =
  | { ok: true; dashboard: DashboardData }
  | { ok: false; error: string };

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid dashboard record");
  return value as Record<string, unknown>;
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw Error("Invalid count");
  return value;
}

function string(value: unknown, maxLength: number): string {
  if (typeof value !== "string" || value.length > maxLength) throw Error("Invalid string");
  return value;
}

function date(value: unknown): string {
  const raw = string(value, 40);
  const timestamp = Date.parse(raw);
  if (!Number.isFinite(timestamp)) throw Error("Invalid date");
  return new Date(timestamp).toISOString();
}

// Validate upstream data and whitelist every field before returning it to the browser.
export function parseDashboardData(value: unknown): DashboardData {
  const data = record(value);
  const stats = record(data.stats);
  const totalFeedback = count(stats.totalFeedback);
  const activeVouchers = count(stats.activeVouchers);
  const redeemedVouchers = count(stats.redeemedVouchers);
  const hasMore = data.hasMore;

  if (
    activeVouchers + redeemedVouchers > totalFeedback ||
    typeof hasMore !== "boolean" ||
    !Array.isArray(data.history) ||
    data.history.length !== Math.min(totalFeedback, 100) ||
    hasMore !== (totalFeedback > 100)
  ) throw Error("Invalid dashboard summary");

  const history: DashboardHistoryItem[] = data.history.map((value) => {
    const item = record(value);
    const campaign = string(item.campaign, 40);
    const code = string(item.code, 16);
    const subEmail = string(item.subEmail, 254);
    const drink = item.drink;
    const rating = item.rating;
    const status = item.status;
    if (
      !/^[A-Z0-9_-]{1,40}$/.test(campaign) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subEmail) ||
      !/^MKZ-[A-F0-9]{12}$/.test(code) ||
      !isReward(drink) ||
      typeof rating !== "number" ||
      !Number.isInteger(rating) || rating < 1 || rating > 5 ||
      typeof status !== "string" ||
      !voucherStatuses.includes(status as VoucherStatus)
    ) throw Error("Invalid voucher");

    const attemptNumber = item.attemptNumber == null ? 1 : count(item.attemptNumber);
    const canRetry = item.canRetry == null ? false : item.canRetry;
    if (attemptNumber < 1 || typeof canRetry !== "boolean" || (canRetry && status !== "REJECTED")) throw Error("Invalid attempt");
    return {
      campaign, subEmail, code, drink, rating, attemptNumber, canRetry,
      rejectedAt: status === "REJECTED" && item.rejectedAt != null ? date(item.rejectedAt) : null,
      feedback: string(item.feedback, 1001),
      createdAt: date(item.createdAt),
      expiresAt: date(item.expiresAt),
      status: status as VoucherStatus,
      rejectionReason: status === "REJECTED" ? (item.rejectionReason == null ? "Voucher ditolak oleh pengelola." : string(item.rejectionReason, 201)) : null,
      redeemedAt: item.redeemedAt === null ? null : date(item.redeemedAt),
    };
  });
  if (new Set(history.map((item) => item.code)).size !== history.length) throw Error("Duplicate voucher");
  const activeInHistory = history.filter((item) => item.status === "PENDING").length;
  const redeemedInHistory = history.filter((item) => item.status === "REDEEMED").length;
  if (activeInHistory > activeVouchers || redeemedInHistory > redeemedVouchers ||
      (!hasMore && (activeInHistory !== activeVouchers || redeemedInHistory !== redeemedVouchers))) {
    throw Error("Inconsistent voucher counts");
  }

  return { loyalty: parseLoyalty(data.loyalty), stats: { totalFeedback, activeVouchers, redeemedVouchers }, history, hasMore };
}
