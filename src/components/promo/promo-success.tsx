"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle, Copy, ExternalLink } from "lucide-react";
import { VoucherQr } from "./voucher-qr";
import { Button, buttonVariants } from "@/components/ui/button";
import { rewardLabel, googleMapsUrl, type PromoVoucher } from "@/lib/promo";

export function PromoSuccess({ voucher }: { voucher: PromoVoucher }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const expiration = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta",
  }).format(new Date(voucher.expiresAt));

  async function copy() {
    try { await navigator.clipboard.writeText(voucher.code); setCopied(true); setCopyError(false); }
    catch { setCopyError(true); }
  }

  return (
    <div className="space-y-6 rounded-nk border border-dark/10 bg-white p-5 text-center shadow-nk-card sm:p-8">
      <CheckCircle size={48} className="mx-auto text-green" />
      <div>
        <h2 className="text-2xl font-semibold">Terima kasih atas feedback Anda!</h2>
        <p className="mt-2 text-sm leading-relaxed text-gray">Tunjukkan QR berikut kepada kasir untuk menukarkan voucher.</p>
      </div>
      <div className="rounded-nk-sm border border-dashed border-primary bg-cream p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-soft-brown">Kode voucher</p>
        <p className="mt-2 break-all text-2xl font-semibold tracking-widest text-dark sm:text-3xl">{voucher.code}</p>
        <p className="mt-2 text-sm font-medium">{voucher.drink === "mie_kopyok" ? "Gratis satu porsi Mie Kopyok" : "Gratis " + rewardLabel(voucher.drink)}</p>
        <p className="mt-1 text-xs text-gray">Berlaku sampai {expiration} WIB</p>
      </div>
      <VoucherQr code={voucher.code}/>
      <Button type="button" variant="secondary" className="w-full" onClick={copy}><Copy size={17} /> {copied ? "Kode disalin" : "Salin kode voucher"}</Button>
      {copyError && <p role="alert" className="text-sm text-red-700">Tidak dapat menyalin otomatis. Silakan simpan kode secara manual.</p>}
      <Link href="/dashboard" className={buttonVariants({ variant: "secondary", className: "w-full" })} >Lihat voucher di dashboard</Link>
      <p className="text-sm text-gray">Voucher menunggu pengecekan penjual dan hanya bisa digunakan satu kali. Kode juga tersedia di dashboard akunmu.</p>
      <div className="border-t border-dark/10 pt-5">
        <p className="mb-3 text-sm text-gray">Opsional: bagikan pengalaman publik Anda tanpa imbalan tambahan dan tanpa memengaruhi voucher.</p>
        <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="visible-focus inline-flex items-center gap-2 font-medium text-primary-dark underline underline-offset-4">Buka Google Maps <ExternalLink size={15} /></a>
      </div>
    </div>
  );
}
