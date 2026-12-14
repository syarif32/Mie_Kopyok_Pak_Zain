"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { MAX_PHOTO_BYTES } from "@/lib/promo";

export function PhotoUpload({ file, onChange }: { file: File | null; onChange: (file: File | null) => void }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function select(next: File | undefined) {
    setError("");
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > MAX_PHOTO_BYTES || next.size === 0) {
      setError("Gunakan foto JPG, PNG atau WebP dengan ukuran maksimal 2 MB.");
      if (inputRef.current) inputRef.current.value = "";
      onChange(null);
      return;
    }
    onChange(next);
  }

  return (
    <div className="rounded-xl focus-within:ring-2 focus-within:ring-primary-dark focus-within:ring-offset-2">
      <label htmlFor="promo-photo" className="mb-2 block text-sm font-medium">Foto pengalaman <span className="font-normal text-gray">(opsional)</span></label>
      {file && preview ? (
        <div className="relative flex items-center gap-3 rounded-nk-sm border border-dark/10 bg-cream p-3">
          {/* File preview is local only, never a remote user-controlled URL. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Pratinjau foto feedback" className="h-20 w-20 rounded-xl object-cover" />
          <span className="min-w-0 flex-1 truncate text-sm">{file.name}</span>
          <button type="button" aria-label="Hapus foto" onClick={() => { onChange(null); setError(""); if (inputRef.current) inputRef.current.value = ""; }} className="visible-focus rounded-full p-2 hover:bg-dark/5"><X size={18} /></button>
        </div>
      ) : (
        <label htmlFor="promo-photo" className="flex cursor-pointer flex-col items-center gap-2 rounded-nk-sm border border-dashed border-primary/60 bg-cream p-5 text-center hover:bg-primary/5">
          <ImagePlus size={26} className="text-primary-dark" />
          <span className="text-sm font-medium">Pilih foto makanan atau kunjungan</span>
          <span className="text-xs text-gray">JPG, PNG, WebP · Maks. 2 MB</span>
        </label>
      )}
      <input ref={inputRef} id="promo-photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => select(event.target.files?.[0])} />
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
