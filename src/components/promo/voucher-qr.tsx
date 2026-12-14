"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VoucherQr({ code, collapsible = false }: { code: string; collapsible?: boolean }) {
  const [origin, setOrigin] = useState("");
  const [open,setOpen] = useState(!collapsible);
  useEffect(()=>setOrigin(window.location.origin),[]);
  if (!open) return <Button type="button" variant="secondary" size="sm" className="mt-3 w-full" onClick={()=>setOpen(true)}><ScanLine size={16}/> Tampilkan QR voucher</Button>;
  return (
    <div className="mt-3 space-y-2 rounded-xl bg-white p-3 text-center">
      {origin ? <QRCodeSVG value={origin + "/kasir?code=" + encodeURIComponent(code)} size={176} level="M" marginSize={4} title="QR voucher untuk kasir" className="mx-auto max-w-full"/> : <p className="text-sm text-gray">Menyiapkan QR...</p>}
      <p className="text-xs text-gray">Tunjukkan QR ini kepada kasir.</p>
      {collapsible && <button type="button" onClick={()=>setOpen(false)} className="visible-focus text-xs text-primary-dark">Tutup QR</button>}
    </div>
  );
}
