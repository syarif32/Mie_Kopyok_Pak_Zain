"use client";

import { AccountLoading } from "@/components/account/account-loading";


import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Copy, Coffee, CupSoda, Gift, MessageSquare, RefreshCw, Search, Star, Ticket, Utensils } from "lucide-react";
import { rewardLabel } from "@/lib/promo";
import { VoucherQr } from "@/components/promo/voucher-qr";
import { Button, buttonVariants } from "@/components/ui/button";
import type { DashboardData, DashboardResponse, DashboardHistoryItem, VoucherStatus } from "@/lib/dashboard";

const statusMeta: Record<VoucherStatus, { label: string; classes: string }> = {
  PENDING: { label: "Aktif – siap ditukar", classes: "bg-amber-100 text-amber-900" },
  REDEEMED: { label: "Sudah ditukar", classes: "bg-green/15 text-green" },
  REJECTED: { label: "Ditolak", classes: "bg-red-100 text-red-800" },
  EXPIRED: { label: "Kedaluwarsa", classes: "bg-dark/10 text-gray" },
};

const filters = [
  { value: "ALL", label: "Semua" },
  { value: "PENDING", label: "Aktif" },
  { value: "REDEEMED", label: "Ditukar" },
  { value: "EXPIRED", label: "Kedaluwarsa" },
  { value: "REJECTED", label: "Ditolak" },
] as const;

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});
const localDate = (date: string) => dateFormat.format(new Date(date)) + " WIB";

function VoucherCard({ item }: { item: DashboardHistoryItem }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const meta = statusMeta[item.status];
  const DrinkIcon = item.drink === "mie_kopyok" ? Utensils : item.drink === "teh_panas" ? Coffee : CupSoda;
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-[#e7e1d7] bg-white shadow-[0_4px_20px_-12px_#8b6b4d33]">
      <div className="flex flex-wrap items-center justify-between gap-2 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary-dark"><DrinkIcon size={24}/></span>
        <span className={"rounded-full px-3 py-1 text-xs font-medium " + meta.classes}>{meta.label}</span>
      </div>
      <div className="px-5">
        <h3 className="text-xl font-semibold">{item.drink === "mie_kopyok" ? "Gratis satu porsi Mie Kopyok" : "Gratis " + rewardLabel(item.drink)}</h3>
        <p className="mt-1 text-xs text-gray">Email klaim</p>
        <p className="break-all text-sm font-medium">{item.subEmail}</p>
        {item.attemptNumber > 1 && <p className="mt-2 text-xs font-medium text-primary-dark">Pengajuan ulang ke-{item.attemptNumber-1}</p>}
      </div>
      <div className="relative mx-5 my-5 rounded-2xl border border-dashed border-primary/40 bg-[#fcf8f1] p-4">
        <p className="text-xs text-gray">Kode voucher</p>
        <p className="mt-2 break-all text-lg font-semibold tracking-wide">{item.code}</p>
        {item.status === "PENDING" && (
          <Button type="button" variant="secondary" size="sm" className="mt-3 w-full" onClick={async () => {
            try { await navigator.clipboard.writeText(item.code); setCopyState("copied"); }
            catch { setCopyState("error"); }
          }}><Copy size={15} /> {copyState === "copied" ? "Disalin" : "Salin kode"}</Button>
        )}
        {item.status === "PENDING" && <VoucherQr code={item.code} collapsible/>}
        {copyState === "error" && <p role="alert" className="mt-2 text-xs text-red-800">Tidak dapat menyalin. Salin kode secara manual.</p>}
        {item.status === "REJECTED" && (
          <div className="mt-3 space-y-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">
            <p className="font-semibold">Alasan penolakan</p>
            <p className="whitespace-pre-wrap break-words">{item.rejectionReason || "Voucher ditolak oleh pengelola."}</p>
            {item.rejectedAt && <p className="text-xs">Ditolak {localDate(item.rejectedAt)}</p>}
            {item.canRetry && <p className="text-xs leading-relaxed">Perbaiki pengajuan dan gunakan email klaim yang sama. Riwayat ini tetap tercatat.</p>}
          </div>
        )}
        {item.status !== "REJECTED" && <p className="mt-2 text-xs text-gray">Berlaku hingga {localDate(item.expiresAt)}</p>}
        {item.canRetry && <Link href="/promo#form-promo" className={buttonVariants({size:"sm",className:"mt-3 w-full"})}>Ajukan ulang</Link>}
        {item.redeemedAt && <p className="mt-1 text-xs text-green">Ditukar {localDate(item.redeemedAt)}</p>}
      </div>
      <details className="mt-auto border-t border-dark/10 px-5 py-3">
        <summary className="flex cursor-pointer items-center justify-between text-xs font-medium text-soft-brown">Lihat cerita &amp; detail pengajuan<span aria-hidden="true">+</span></summary>
        <div className="pb-2 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-sm font-medium text-primary-dark"><Star size={16} fill="currentColor"/> {item.rating}/5</span>
          <span className="text-xs text-gray">{item.campaign}</span>
        </div>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed">{item.feedback}</p>
        <p className="mt-3 text-xs text-gray">{localDate(item.createdAt)}</p>
      </div>
      </details>
    </article>
  );
}

export function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("ALL");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setData(null);
    setUnauthenticated(false);
    async function load() {
      try {
        const response = await fetch("/api/dashboard", { cache: "no-store", signal: controller.signal });
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          setUnauthenticated(true);
          setError("Sesi telah berakhir. Silakan masuk kembali.");
          return;
        }
        const result = (await response.json()) as DashboardResponse;
        if (controller.signal.aborted) return;
        if (!response.ok || !result.ok) {
          setError(!result.ok ? result.error : "Dashboard belum dapat dimuat.");
          return;
        }
        setData(result.dashboard);
      } catch {
        if (!controller.signal.aborted) setError("Dashboard belum dapat dimuat. Coba lagi.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);

  if (loading) return <AccountLoading title="Menyiapkan voucher kamu" />;
  if (error || !data) return (
    <div role="alert" className="space-y-4 rounded-nk border border-dark/10 bg-white p-6 text-center shadow-nk-card">
      <h2 className="text-xl font-semibold">Dashboard belum tersedia</h2>
      <p className="text-sm text-gray">{error || "Coba lagi."}</p>
      {unauthenticated ? <Link href="/promo" className={buttonVariants()}>Masuk kembali</Link> : <Button type="button" onClick={() => setRefresh((v) => v + 1)}><RefreshCw size={16}/> Coba lagi</Button>}
    </div>
  );

  const search = query.trim().toLowerCase();
  const visible = data.history.filter((item) => (filter === "ALL" || item.status === filter) &&
    (!search || item.subEmail.toLowerCase().includes(search) || item.code.toLowerCase().includes(search) || item.campaign.toLowerCase().includes(search)));
  const summaries = [
    { label: "Voucher aktif", value: data.stats.activeVouchers, Icon: Ticket },
    { label: "Sudah ditukar", value: data.stats.redeemedVouchers, Icon: CheckCircle2 },
    { label: "Total pengajuan", value: data.stats.totalFeedback, Icon: MessageSquare },
  ];
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {summaries.map(({ label, value, Icon }) => (
          <div key={label} className="min-w-0 rounded-2xl border border-[#e7e1d7] bg-white p-3 first:border-primary-dark first:bg-primary-dark first:text-white sm:p-5">
            <Icon className="mb-3 opacity-70" size={23}/>
            <p className="text-2xl font-semibold tabular-nums sm:text-4xl">{value}</p>
            <p className="mt-1 text-[10px] opacity-75 sm:text-sm">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">Voucher saya</h2>
          <p className="mt-1 text-sm text-gray">Kelola voucher dan riwayat email klaim dari akun Google ini.</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button type="button" size="sm" variant="secondary" onClick={() => setRefresh((v) => v+1)}><RefreshCw size={15}/> Muat ulang</Button>
          <Link href="/promo#form-promo" className={buttonVariants({size:"sm"})}><Gift size={15}/> Klaim voucher</Link>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e7e1d7] bg-white p-4 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between">
        <div className="flex max-w-full gap-2 overflow-x-auto pb-1 xl:flex-wrap" aria-label="Filter status voucher">
          {filters.map(({value,label}) => (
            <button key={value} type="button" aria-pressed={filter===value} onClick={() => setFilter(value)} className={"visible-focus min-h-11 shrink-0 rounded-xl px-4 py-2 text-xs font-medium transition-colors " + (filter===value?"bg-dark text-white":"border border-dark/10 bg-white text-gray hover:text-dark")}>{label}</button>
          ))}
        </div>
        <label className="relative order-first block xl:order-last xl:w-72">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray"/>
          <span className="sr-only">Cari email klaim atau kode voucher</span>
          <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Cari email atau kode..." className="visible-focus w-full rounded-full border border-dark/15 bg-white py-3 pl-10 pr-4 text-sm"/>
        </label>
      </div>
      {data.hasMore && <p className="text-xs text-gray">Menampilkan 100 riwayat terbaru. Statistik mencakup semua riwayat.</p>}
      {visible.length ? (
        <div className="grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((item)=><VoucherCard key={item.code} item={item}/>)}
        </div>
      ) : (
        <div className="rounded-nk border border-dashed border-dark/20 bg-white p-8 text-center">
          <Ticket className="mx-auto text-primary-dark" size={38}/>
          <h3 className="mt-3 text-xl font-semibold">{data.history.length ? "Tidak ada hasil pencarian" : "Belum ada voucher"}</h3>
          <p className="mt-2 text-sm text-gray">{data.history.length ? "Coba filter atau kata kunci lain." : "Isi feedback dan dapatkan voucher minuman gratis."}</p>
          {!data.history.length && <Link href="/promo#form-promo" className={buttonVariants({className:"mt-4"})}>Ikuti promo</Link>}
        </div>
      )}
      <section className="rounded-nk border border-dark/10 bg-white p-5 shadow-nk-card sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary-dark"><Gift size={26}/></span>
          <div>
            <h2 className="text-xl font-semibold">Hadiah loyalitas</h2>
            <p className="text-sm text-gray">Voucher yang ditukar atau kedaluwarsa membuka Es Jeruk Spesial pada kelipatan 5 dan Mie Kopyok pada kelipatan 10.</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-10" aria-label="Progres loyalitas siklus 10 voucher">
          {Array.from({length:10},(_,index)=>{
            const step = Math.floor(data.loyalty.completedVouchers/10)*10 + index + 1;
            const special = step % 5 === 0;
            const completed = step <= data.loyalty.completedVouchers;
            return <div key={step} className={"flex min-h-12 flex-col items-center justify-center rounded-lg text-xs font-semibold " + (completed?"bg-green text-white":special?"border border-primary bg-primary/10 text-primary-dark":"bg-cream text-gray")}>
              {special?<Gift size={17}/>:completed?<CheckCircle2 size={17}/>:null}
              {step}
            </div>;
          })}
        </div>
        <p className="mt-3 font-semibold">{data.loyalty.specialReward ? "Hadiah ke-" + data.loyalty.availableStep + " siap: " + rewardLabel(data.loyalty.specialReward) : data.loyalty.completedVouchers + " voucher terhitung"}</p>
        <p className="mt-1 text-xs text-gray">{data.loyalty.redeemedVouchers} ditukar · {data.loyalty.expiredVouchers} kedaluwarsa. Voucher ditolak dan voucher aktif belum dihitung. Periode {data.loyalty.campaign}.</p>
      </section>

    </div>
  );
}
