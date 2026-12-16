"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PhotoDialog({ code, onClose }: { code: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status,setStatus] = useState<"loading"|"ready"|"error">("loading");
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    const element=dialog.current;
    if (element && !element.open) element.showModal();
    return ()=>{if(element?.open)element.close();};
  },[]);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="admin-photo-title"
      onCancel={(event)=>{event.preventDefault();onClose();}}
      onClick={(event)=>{if(event.target===event.currentTarget)onClose();}}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-[60rem] overflow-y-auto rounded-2xl border border-dark/10 bg-white p-0 text-dark shadow-2xl backdrop:bg-black/70"
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-dark/10 pb-4">
          <div>
            <h2 id="admin-photo-title" className="text-xl font-semibold">Foto feedback</h2>
            <p className="mt-1 text-xs text-gray">{code}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup foto" className="visible-focus flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-dark"><X size={22}/></button>
        </div>
        <div className="relative mt-4 flex min-h-48 items-center justify-center overflow-hidden rounded-xl bg-cream">
          {status==="loading"&&<div role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-gray"><LoaderCircle size={22} className="animate-spin"/> Memuat foto privat...</div>}
          {status==="error"?(
            <div role="alert" className="space-y-3 p-8 text-center">
              <AlertCircle size={26} className="mx-auto text-primary-dark"/>
              <p className="text-sm text-gray">Foto tidak tersedia atau belum dapat dimuat.</p>
              <Button type="button" size="sm" variant="secondary" onClick={()=>{setStatus("loading");setAttempt(v=>v+1);}}>Coba lagi</Button>
            </div>
          ):(
            <Image key={attempt} unoptimized src={"/api/admin/photo?code="+encodeURIComponent(code)+"&attempt="+attempt}
              alt="Foto bukti feedback pelanggan" width={1200} height={900}
              className={"h-auto max-h-[65dvh] w-full object-contain "+(status==="loading"?"opacity-0":"opacity-100")}
              onLoad={()=>setStatus("ready")} onError={()=>setStatus("error")}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
