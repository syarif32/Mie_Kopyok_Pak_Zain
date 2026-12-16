"use client";
import { AccountLoading } from "@/components/account/account-loading";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ScanLine, CheckCircle2, AlertCircle, Coffee, CupSoda, Utensils, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { voucherCodePattern, type CashierResponse, type CashierVoucher } from "@/lib/cashier";
import { rewardLabel } from "@/lib/promo";

export function CashierVoucherPanel({ initialCode }: { initialCode: string }) {
  const [code,setCode] = useState(initialCode);
  const [current,setCurrent] = useState<CashierVoucher | null>(null);
  const [busy,setBusy] = useState(Boolean(initialCode));
  const [error,setError] = useState("");
  const [done,setDone] = useState(false);
  const working = useRef(false);

  async function lookup(value: string, signal?: AbortSignal) {
    const clean = value.trim().toUpperCase();
    setCurrent(null); setDone(false); setError("");
    if (!voucherCodePattern.test(clean)) { setError("Kode voucher belum benar."); setBusy(false); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/kasir?code=" + encodeURIComponent(clean), {cache:"no-store",signal});
      const result = await r.json() as CashierResponse;
      if (signal?.aborted) return;
      if (!r.ok || !result.ok) { setError(!result.ok ? result.error : "Voucher belum dapat diperiksa."); return; }
      setCurrent(result.voucher);
    } catch { if (!signal?.aborted) setError("Tidak dapat memeriksa voucher. Coba lagi."); }
    finally { if (!signal?.aborted) setBusy(false); }
  }

  useEffect(() => {
    if (!initialCode) return;
    const controller = new AbortController();
    void lookup(initialCode,controller.signal);
    return () => controller.abort();
  }, [initialCode]);

  async function redeem() {
    if (!current || current.status !== "PENDING" || working.current) return;
    working.current=true; setBusy(true); setError(""); setDone(false);
    try {
      const r = await fetch("/api/kasir",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:current.code})});
      const result = await r.json() as CashierResponse;
      if (!r.ok || !result.ok) {
        setError(!result.ok ? result.error : "Status belum pasti. Periksa kembali voucher.");
        setCurrent(null); return;
      }
      setCurrent(result.voucher); setDone(true);
    } catch {
      setError("Status belum pasti. Periksa kembali voucher sebelum memberi hadiah.");
      setCurrent(null);
    } finally {working.current=false;setBusy(false);}
  }

  return (
    <div className="space-y-5">
      {!current && (
        <div className="relative overflow-hidden rounded-3xl bg-[#22251f] p-7 text-center text-white sm:p-10">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/5 text-[#f4bd84]"><ScanLine size={42}/></span>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f4bd84]">Langkah 1 &middot; Periksa kode pelanggan</p>
          <h2 className="mt-3 text-3xl font-semibold">Siap melayani?</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/70">Buka kamera HP, arahkan ke QR pelanggan, lalu buka tautannya.</p>
        </div>
      )}
      {busy && <AccountLoading compact title={current ? "Menyimpan penukaran" : "Memeriksa voucher pelanggan"} />}
      {error && <div role="alert" className="flex gap-3 rounded-nk-sm border border-red-200 bg-red-50 p-5 text-red-800"><AlertCircle className="shrink-0"/><p>{error}</p></div>}
      {current && (
        <div className="space-y-5 rounded-nk border border-dark/10 bg-white p-6 text-center shadow-nk-card">
          {current.status === "PENDING" ? <CheckCircle2 size={54} className="mx-auto text-green"/> : done ? <CheckCircle2 size={54} className="mx-auto text-green"/> : <AlertCircle size={54} className="mx-auto text-primary-dark"/>}
          <h2 className="text-3xl font-semibold">{done ? "Berhasil ditukar!" : current.status === "PENDING" ? "Voucher valid!" : current.status === "REDEEMED" ? "Sudah ditukar" : current.status === "EXPIRED" ? "Kedaluwarsa" : "Voucher ditolak"}</h2>
          {current.status === "PENDING" || done ? (
            <>
              <div className="rounded-nk-sm bg-cream p-5">
                {current.drink === "mie_kopyok" ? <Utensils size={48} className="mx-auto text-primary-dark"/> : current.drink !== "teh_panas" ? <CupSoda size={48} className="mx-auto text-primary-dark"/> : <Coffee size={48} className="mx-auto text-primary-dark"/>}
                <p className="mt-3 text-2xl font-semibold">1 {current.drink === "mie_kopyok" ? "porsi " : ""}{rewardLabel(current.drink)} gratis</p>
              </div>
              {current.status === "PENDING" ? (
                <button type="button" disabled={busy} onClick={redeem} className="visible-focus min-h-16 w-full rounded-nk-sm bg-green px-5 py-4 text-lg font-semibold text-white disabled:opacity-70">
                  {busy ? "Memproses..." : "Konfirmasi penukaran"}
                </button>
              ) : (
                <p className="rounded-nk-sm bg-green/10 p-4 font-medium text-green">Status sudah tersimpan. Berikan hadiah satu kali.</p>
              )}
            </>
          ) : <p className="text-lg text-gray">Jangan berikan hadiah untuk voucher ini.</p>}
          <p className="break-all text-xs text-gray">{current.code}</p>
          {!busy && <Link href="/kasir" onClick={()=>{setCurrent(null);setCode("");setError("");setDone(false);}} className={buttonVariants({variant:"secondary",className:"w-full"})}>Voucher berikutnya</Link>}
        </div>
      )}
      {!current && (
        <section className="rounded-3xl border border-[#e7e1d7] bg-white p-6">
          <h2 className="text-lg font-semibold">Masukkan kode voucher</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray">Jika QR tidak terbaca, ketik kode yang ditunjukkan pelanggan.</p>
          <form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault(); if(!busy) void lookup(code);}}>
            <input aria-label="Kode voucher" value={code} onChange={e=>setCode(e.target.value)} placeholder="MKZ-XXXXXXXXXXXX" autoCapitalize="characters" className="visible-focus w-full rounded-xl border border-dark/15 px-4 py-3 text-lg uppercase" required/>
            <Button type="submit" size="lg" disabled={busy} className="w-full"><Search size={18}/> Periksa voucher</Button>
          </form>
        </section>
      )}
    </div>
  );
}
