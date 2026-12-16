"use client";
import { AccountLoading } from "@/components/account/account-loading";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Camera, CheckCircle2, Clock, RefreshCw, Search, Star, Ticket, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { rewardLabel } from "@/lib/promo";
import { PhotoDialog } from "./photo-dialog";
import type { AdminData, AdminFilter, AdminItem, AdminResponse, RejectResponse } from "@/lib/admin";

const filters: {value:AdminFilter;label:string}[] = [
  {value:"ALL",label:"Semua"},{value:"PENDING",label:"Aktif"},{value:"REDEEMED",label:"Ditukar"},{value:"REJECTED",label:"Ditolak"},{value:"EXPIRED",label:"Kedaluwarsa"}
];
const badge:Record<AdminItem["status"],{label:string;style:string}>={
  PENDING:{label:"Aktif",style:"bg-green/15 text-green"},
  REDEEMED:{label:"Sudah ditukar",style:"bg-blue-100 text-blue-900"},
  REJECTED:{label:"Ditolak",style:"bg-red-100 text-red-800"},
  EXPIRED:{label:"Kedaluwarsa",style:"bg-dark/10 text-gray"},
};
const time=(value:string)=>new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Jakarta"}).format(new Date(value))+" WIB";

export function AdminContent(){
  const [data,setData]=useState<AdminData|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [actionMessage,setActionMessage]=useState("");
  const [filter,setFilter]=useState<AdminFilter>("ALL");
  const [input,setInput]=useState("");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [refresh,setRefresh]=useState(0);
  const [selected,setSelected]=useState<string|null>(null);
  const [reason,setReason]=useState("");
  const [saving,setSaving]=useState(false);
  const [photoCode,setPhotoCode]=useState<string|null>(null);
  const submitting=useRef(false);

  useEffect(()=>{
    const controller=new AbortController();
    setLoading(true); setError("");
    async function load(){
      try{
        const params=new URLSearchParams({page:String(page),status:filter,query});
        const response=await fetch("/api/admin?"+params,{cache:"no-store",signal:controller.signal});
        const result=await response.json() as AdminResponse;
        if(controller.signal.aborted)return;
        if(!response.ok||!result.ok){if(response.status===401||response.status===403){setData(null);setPhotoCode(null);}setError(!result.ok?result.error:"Data belum dapat dimuat.");return;}
        setData(result.data);
      }catch{if(!controller.signal.aborted)setError("Data belum dapat dimuat.");}
      finally{if(!controller.signal.aborted)setLoading(false);}
    }
    void load();
    return ()=>controller.abort();
  },[page,query,filter,refresh]);

  async function reject(item:AdminItem){
    if(submitting.current||loading||error||item.status!=="PENDING"||reason.trim().length<5)return;
    submitting.current=true;setSaving(true);setActionMessage("");
    try{
      const response=await fetch("/api/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code:item.code,reason:reason.trim()})});
      const result=await response.json() as RejectResponse;
      if(!response.ok||!result.ok)setActionMessage(!result.ok?result.error:"Penolakan belum dapat dipastikan.");
      else setActionMessage("Voucher berhasil ditolak. Pelanggan dapat melihat alasannya.");
      setSelected(null);setReason("");setRefresh(v=>v+1);
    }catch{
      setActionMessage("Status penolakan belum dapat dipastikan. Muat ulang untuk memeriksa.");
      setSelected(null);setRefresh(v=>v+1);
    }finally{submitting.current=false;setSaving(false);}
  }

  return (
    <div className="space-y-5">
      {data && <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {[
          {value:data.stats.total,label:"Total voucher",Icon:Ticket},
          {value:data.stats.active,label:"Aktif",Icon:CheckCircle2},
          {value:data.stats.redeemed,label:"Ditukar",Icon:CheckCircle2},
          {value:data.stats.rejected,label:"Ditolak",Icon:XCircle},
          {value:data.stats.expired,label:"Kedaluwarsa",Icon:Clock},
        ].map(({value,label,Icon})=><div key={label} className="rounded-2xl border border-[#e7e1d7] bg-white p-4 first:col-span-2 first:bg-dark first:text-white md:first:col-span-1">
          <Icon className="text-primary-dark" size={22}/><p className="mt-2 text-3xl font-semibold">{value}</p><p className="text-xs opacity-75">{label}</p>
        </div>)}
      </div>}
      <div className="rounded-3xl border border-[#e7e1d7] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Feedback pelanggan</h2>
            <p className="text-xs text-gray">Rating rendah bukan alasan penolakan. Moderasi konten yang melanggar aturan.</p>
          </div>
          <Button type="button" size="sm" variant="secondary" onClick={()=>{setSelected(null);setRefresh(v=>v+1);}} disabled={loading||saving}><RefreshCw size={15}/> Muat ulang</Button>
        </div>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();setPage(1);setQuery(input.trim());setSelected(null);}}>
          <input aria-label="Cari kode voucher, email, atau feedback" value={input} maxLength={100} onChange={e=>setInput(e.target.value)} placeholder="Cari kode, email, feedback..." className="visible-focus min-w-44 flex-1 rounded-full border border-dark/15 px-4 py-2.5 text-sm"/>
          <Button type="submit" size="sm" disabled={saving}><Search size={16}/> Cari</Button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.map(f=><button key={f.value} type="button" disabled={saving} aria-pressed={filter===f.value} onClick={()=>{setFilter(f.value);setPage(1);setSelected(null);}} className={"visible-focus min-h-11 rounded-xl border px-4 py-2 text-xs font-medium "+(filter===f.value?"border-dark bg-dark text-white":"border-dark/15 bg-cream text-gray")}>{f.label}</button>)}
        </div>
      </div>
      {actionMessage&&<div role="status" className="rounded-nk-sm border border-primary/30 bg-white p-4 text-sm">{actionMessage}</div>}
      {error&&<div role="alert" className="flex gap-2 rounded-nk-sm bg-red-50 p-4 text-red-800"><AlertCircle size={20} className="shrink-0"/>{error}</div>}
      {loading && <AccountLoading compact={!!data} title={data ? "Memperbarui daftar pengajuan" : "Menyiapkan pengajuan pelanggan"} />}
      {data&&(
        <>
          <p className="px-1 text-xs text-gray">{data.totalFiltered} hasil · halaman {data.page} dari {Math.max(1,Math.ceil(data.totalFiltered/25))}</p>
          {data.items.length===0?<div className="rounded-nk-sm border border-dark/10 bg-white p-8 text-center text-gray">Tidak ada voucher yang sesuai.</div>:
            <div className="grid items-start gap-5 xl:grid-cols-2">
              {data.items.map(item=><article key={item.code} className="min-w-0 space-y-5 rounded-3xl border border-[#e7e1d7] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h3 className="text-lg font-semibold">{rewardLabel(item.drink)} gratis</h3><p className="break-all text-xs text-gray">{item.code} · {item.campaign}</p></div>
                  <span className={"rounded-full px-3 py-1 text-xs font-medium "+badge[item.status].style}>{badge[item.status].label}</span>
                </div>
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <div className="min-w-0"><p className="text-xs text-gray">Akun Google</p><p className="break-all">{item.loginEmail}</p></div>
                  <div className="min-w-0"><p className="text-xs text-gray">Email klaim</p><p className="break-all">{item.subEmail}</p></div>
                </div>
                <div className="rounded-xl bg-cream p-4">
                  <div className="flex items-center gap-1 text-sm font-medium text-primary-dark"><Star size={16} fill="currentColor"/>{item.rating}/5</div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">{item.feedback}</p>
                  {item.photoUrl&&<button type="button" disabled={loading||!!error} onClick={()=>setPhotoCode(item.code)} className="visible-focus mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary-dark underline disabled:opacity-50"><Camera size={16}/> Lihat foto</button>}
                </div>
                <p className="text-xs leading-relaxed text-gray">Dibuat {time(item.createdAt)} · Berlaku hingga {time(item.expiresAt)}</p>
                {item.status==="REJECTED"&&<div className="space-y-1 rounded-xl bg-red-50 p-4 text-sm text-red-900"><p className="font-semibold">Alasan penolakan</p><p className="whitespace-pre-wrap break-words">{item.rejectionReason||"Belum ada catatan alasan dari sistem lama."}</p>{item.rejectedAt&&<p className="text-xs">{time(item.rejectedAt)}{item.rejectedBy?" · "+item.rejectedBy:""}</p>}</div>}
                {item.status==="PENDING"&&(selected===item.code?(
                  <div className="space-y-3 rounded-xl border border-red-200 p-4">
                    <label htmlFor={"reason-"+item.code} className="block text-sm font-medium">Alasan penolakan (wajib)</label>
                    <textarea id={"reason-"+item.code} value={reason} maxLength={200} disabled={saving} onChange={e=>setReason(e.target.value)} rows={3} placeholder="Jelaskan pelanggaran secara sopan." className="visible-focus w-full rounded-xl border border-dark/15 bg-cream p-3 text-sm"/>
                    <p className="text-xs text-gray">Alasan ditampilkan ke pelanggan. Voucher yang ditolak tidak bisa ditukar lagi.</p>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="secondary" disabled={saving} onClick={()=>{setSelected(null);setReason("");}}>Batal</Button>
                      <button type="button" disabled={loading||!!error||saving||reason.trim().length<5} onClick={()=>void reject(item)} className="visible-focus rounded-full bg-red-700 px-5 py-3 text-sm font-medium text-white disabled:opacity-50">{saving?"Memproses...":"Konfirmasi tolak"}</button>
                    </div>
                  </div>
                ):<button type="button" disabled={loading||!!error||saving} onClick={()=>{setSelected(item.code);setReason("");}} className="visible-focus rounded-full border border-red-300 px-4 py-2 text-sm font-medium text-red-800 disabled:opacity-50">Tolak voucher</button>)}
              </article>)}
            </div>}
          <div className="flex flex-wrap justify-center gap-3 rounded-2xl border border-[#e7e1d7] bg-white p-4">
            <Button type="button" variant="secondary" size="sm" disabled={loading||!!error||saving||data.page<=1} onClick={()=>{setPage(data.page-1);setSelected(null);}}><ArrowLeft size={16}/> Sebelumnya</Button>
            <Button type="button" variant="secondary" size="sm" disabled={loading||!!error||saving||data.page*25>=data.totalFiltered} onClick={()=>{setPage(data.page+1);setSelected(null);}}>Berikutnya <ArrowRight size={16}/></Button>
          </div>
        </>
      )}
      {photoCode&&<PhotoDialog key={photoCode} code={photoCode} onClose={()=>setPhotoCode(null)}/>}
    </div>
  );
}
