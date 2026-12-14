import { isReward, type Reward } from "@/lib/promo";
import type { VoucherStatus } from "@/lib/dashboard";

export const adminStatuses = ["ALL","PENDING","REDEEMED","REJECTED","EXPIRED"] as const;
export type AdminFilter = (typeof adminStatuses)[number];
export type AdminItem = {
  code: string; campaign: string; loginEmail: string; subEmail: string;
  rating: number; feedback: string; photoUrl: string | null; drink: Reward;
  status: VoucherStatus; createdAt: string; expiresAt: string;
  rejectedAt: string | null; rejectedBy: string | null; rejectionReason: string | null;
};
export type AdminData = {
  stats: { total: number; active: number; redeemed: number; rejected: number; expired: number };
  totalFiltered: number; page: number; items: AdminItem[];
};
export type AdminResponse = { ok: true; data: AdminData } | { ok: false; error: string };
export type RejectResponse = { ok: true; code: string; status: "REJECTED" } | { ok: false; error: string };

function object(value: unknown): Record<string,unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid record");
  return value as Record<string,unknown>;
}
function count(value: unknown) {
  if(typeof value!=="number" || !Number.isSafeInteger(value) || value<0) throw Error("Invalid count");
  return value;
}
function text(value: unknown, max: number) {
  if(typeof value!=="string" || value.length>max) throw Error("Invalid text");
  return value;
}
function date(value: unknown) {
  const raw=text(value,40);
  const parsed=Date.parse(raw);
  if(!Number.isFinite(parsed)) throw Error("Invalid date");
  return new Date(parsed).toISOString();
}
function driveUrl(value: unknown) {
  if(value===null) return null;
  try {
    const url=new URL(text(value,2048));
    return url.protocol==="https:" && url.hostname==="drive.google.com" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export function parseAdminData(value: unknown): AdminData {
  const data=object(value), raw=object(data.stats);
  const stats={total:count(raw.total),active:count(raw.active),redeemed:count(raw.redeemed),rejected:count(raw.rejected),expired:count(raw.expired)};
  const totalFiltered=count(data.totalFiltered), page=count(data.page);
  if(stats.active+stats.redeemed+stats.rejected+stats.expired!==stats.total || totalFiltered>stats.total ||
    page<1 || page>Math.max(1,Math.ceil(totalFiltered/25)) || !Array.isArray(data.items) ||
    data.items.length!==Math.min(25,Math.max(0,totalFiltered-(page-1)*25))) throw Error("Invalid page");
  const items:AdminItem[]=data.items.map((rawItem)=>{
    const item=object(rawItem);
    const code=text(item.code,16), campaign=text(item.campaign,40), status=item.status;
    const loginEmail=text(item.loginEmail,254),subEmail=text(item.subEmail,254),rating=item.rating,drink=item.drink;
    if(!/^MKZ-[A-F0-9]{12}$/.test(code)||!(/^[A-Z0-9_-]{1,40}$/.test(campaign))||
      (status!=="PENDING"&&status!=="REDEEMED"&&status!=="REJECTED"&&status!=="EXPIRED")||
      typeof rating!=="number"||!Number.isInteger(rating)||rating<1||rating>5||!isReward(drink)) throw Error("Invalid voucher");
    return {
      code,campaign,loginEmail,subEmail,rating,drink,status,
      feedback:text(item.feedback,1001),photoUrl:driveUrl(item.photoUrl),
      createdAt:date(item.createdAt),expiresAt:date(item.expiresAt),
      rejectedAt:item.rejectedAt===null?null:date(item.rejectedAt),
      rejectedBy:item.rejectedBy===null?null:text(item.rejectedBy,255),
      rejectionReason:item.rejectionReason===null?null:text(item.rejectionReason,201),
    };
  });
  return { stats,totalFiltered,page,items };
}
