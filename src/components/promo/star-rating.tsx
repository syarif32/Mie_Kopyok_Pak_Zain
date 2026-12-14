"use client";

import { Star } from "lucide-react";

const labels = ["Sangat kurang", "Kurang", "Cukup", "Baik", "Sangat baik"];

export function StarRating({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Bagaimana pengalaman Anda? <span className="text-primary-dark">*</span></legend>
      <div className="flex flex-wrap items-center gap-2">
        {labels.map((label, index) => {
          const number = index + 1;
          return (
            <label key={number} className="relative cursor-pointer">
              <input className="peer sr-only" type="radio" name="rating" value={number} checked={value === number} onChange={() => onChange(number)} required />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-dark/10 bg-cream transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary-dark peer-focus-visible:ring-offset-2 hover:border-primary">
                <Star size={25} className={value >= number ? "fill-primary text-primary-dark" : "text-gray"} aria-hidden />
                <span className="sr-only">{number} bintang – {label}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-gray">{value ? labels[value - 1] : "Pilih 1–5 bintang"}</p>
    </fieldset>
  );
}
