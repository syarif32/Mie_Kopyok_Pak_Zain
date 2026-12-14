export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const MAX_FEEDBACK_LENGTH = 1000;

export const drinks = [
  { value: "es_teh", label: "Es teh", description: "Dingin dan segar" },
  { value: "teh_panas", label: "Teh panas", description: "Hangat dan nyaman" },
] as const;

export type Drink = (typeof drinks)[number]["value"];

export function isDrink(value: unknown): value is Drink {
  return drinks.some((drink) => drink.value === value);
}

export type Reward = Drink | "mie_kopyok";
export function isReward(value: unknown): value is Reward {
  return isDrink(value) || value === "mie_kopyok";
}
export function rewardLabel(value: Reward): string {
  return value === "mie_kopyok" ? "Mie Kopyok" : value === "es_teh" ? "Es Teh" : "Teh Panas";
}

export type Loyalty = {
  campaign: string;
  target: number;
  redeemedDrinks: number;
  mealVouchersIssued: number;
  availableMeals: number;
  progress: number;
};

export function parseLoyalty(value: unknown): Loyalty {
  if (!value || typeof value !== "object") throw Error("Invalid loyalty");
  const d = value as Record<string, unknown>;
  const keys = ["target", "redeemedDrinks", "mealVouchersIssued", "availableMeals", "progress"] as const;
  if (typeof d.campaign !== "string" || !/^[A-Z0-9_-]{1,40}$/.test(d.campaign) ||
      keys.some(k => typeof d[k] !== "number" || !Number.isSafeInteger(d[k]) || Number(d[k]) < 0)) throw Error("Invalid loyalty");
  const target = Number(d.target), redeemedDrinks = Number(d.redeemedDrinks), mealVouchersIssued = Number(d.mealVouchersIssued);
  const availableMeals = Number(d.availableMeals), progress = Number(d.progress);
  if (target !== 9 || availableMeals !== Math.max(0, Math.floor(redeemedDrinks / target) - mealVouchersIssued) ||
      progress !== (availableMeals > 0 ? target : redeemedDrinks % target)) throw Error("Invalid loyalty");
  return { campaign: d.campaign, target, redeemedDrinks, mealVouchersIssued, availableMeals, progress };
}

export type PromoVoucher = {
  code: string;
  drink: Reward;
  expiresAt: string;
};

export type PromoResponse =
  | { ok: true; voucher: PromoVoucher }
  | { ok: false; error: string };

export const googleMapsUrl = "https://maps.app.goo.gl/p4JRFFu8T9vofXqE7";
