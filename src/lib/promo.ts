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

export const specialRewards = [
  { value: "es_jeruk_spesial", label: "Es Jeruk Spesial", description: "Hadiah kelipatan 5" },
  { value: "mie_kopyok", label: "Mie Kopyok", description: "Hadiah kelipatan 10" },
] as const;

export type SpecialReward = (typeof specialRewards)[number]["value"];
export type Reward = Drink | SpecialReward;
export function isReward(value: unknown): value is Reward {
  return isDrink(value) || specialRewards.some(item => item.value === value);
}
export function rewardLabel(value: Reward): string {
  return ({ es_teh: "Es Teh", teh_panas: "Teh Panas", es_jeruk_spesial: "Es Jeruk Spesial", mie_kopyok: "Mie Kopyok" } as const)[value];
}

export type Loyalty = {
  version: 2;
  campaign: string;
  redeemedVouchers: number;
  expiredVouchers: number;
  completedVouchers: number;
  availableStep: number;
  specialReward: SpecialReward | null;
};

export function parseLoyalty(value: unknown): Loyalty {
  if (!value || typeof value !== "object") throw Error("Invalid loyalty");
  const d = value as Record<string, unknown>;
  if (d.version !== 2 || typeof d.campaign !== "string" || !/^[A-Z0-9_-]{1,40}$/.test(d.campaign) ||
      typeof d.redeemedVouchers !== "number" || !Number.isSafeInteger(d.redeemedVouchers) || d.redeemedVouchers < 0 ||
      typeof d.availableStep !== "number" || !Number.isSafeInteger(d.availableStep) || d.availableStep < 0 ||
      d.availableStep % 5 !== 0) throw Error("Invalid loyalty");
  // Backend v2 lama hanya mengirim jumlah voucher ditukar; tetap dapat dibaca saat rollout.
  const legacy = d.expiredVouchers === undefined && d.completedVouchers === undefined;
  const expiredVouchers = legacy ? 0 : d.expiredVouchers;
  const completedVouchers = legacy ? d.redeemedVouchers : d.completedVouchers;
  if (typeof expiredVouchers !== "number" || !Number.isSafeInteger(expiredVouchers) || expiredVouchers < 0 ||
      typeof completedVouchers !== "number" || !Number.isSafeInteger(completedVouchers) ||
      completedVouchers !== d.redeemedVouchers + expiredVouchers ||
      d.availableStep > completedVouchers + 1) throw Error("Invalid loyalty progress");
  const reward = d.availableStep === 0 ? null : d.availableStep % 10 === 0 ? "mie_kopyok" : "es_jeruk_spesial";
  if (d.specialReward !== reward) throw Error("Invalid reward");
  return { version: 2, campaign: d.campaign, redeemedVouchers: d.redeemedVouchers, expiredVouchers, completedVouchers, availableStep: d.availableStep, specialReward: reward };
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
