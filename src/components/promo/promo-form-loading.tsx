import { LoaderCircle } from "lucide-react";

export function PromoFormLoading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="min-h-80 rounded-nk border border-dark/10 bg-white p-6 shadow-nk-card sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-dark">Promo pelanggan</p>
      <h2 className="mt-3 text-2xl font-semibold">Sebentar, ya.</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray">Kami sedang menyiapkan formulir promo. Sambil menunggu, kamu bisa membaca panduan klaim.</p>
      <div className="promo-loading-indicator mt-6 flex items-center gap-2 text-sm text-soft-brown">
        <LoaderCircle aria-hidden="true" size={18} className="motion-safe:animate-spin" />
        Menyiapkan promo…
      </div>
      <div aria-hidden="true" className="mt-6 space-y-3">
        <div className="h-3 w-24 rounded-full bg-dark/5" />
        <div className="h-12 rounded-xl bg-cream" />
        <div className="h-12 rounded-xl bg-cream" />
      </div>
    </div>
  );
}
