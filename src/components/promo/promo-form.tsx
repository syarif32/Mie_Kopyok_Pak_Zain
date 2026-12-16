"use client";

import { useRef, useState, type FormEvent } from "react";
import { Coffee, CupSoda, LoaderCircle, Gift, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { drinks, specialRewards, rewardLabel, MAX_FEEDBACK_LENGTH, type Reward, type Loyalty, type PromoResponse, type PromoVoucher } from "@/lib/promo";
import { StarRating } from "./star-rating";
import { PhotoUpload } from "./photo-upload";
import { PromoSuccess } from "./promo-success";
import { PromoSubmitLoading } from "./promo-submit-loading";

const fieldClass = "visible-focus w-full rounded-xl border border-dark/15 bg-cream px-4 py-3 text-sm text-dark placeholder:text-gray focus:border-primary-dark";

export function PromoForm({ email, loyalty }: { email: string; loyalty: Loyalty }) {
  const options = [...drinks, ...specialRewards.filter(item => item.value === loyalty.specialReward)];
  const [subEmail, setSubEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [drink, setDrink] = useState<Reward>("es_teh");
  const [photo, setPhoto] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [voucher, setVoucher] = useState<PromoVoucher | null>(null);
  const submitting = useRef(false);
  const requestId = useRef("");
  const honeypot = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (rating < 1 || !consent || feedback.trim().length < 5) {
      setError("Pilih rating, isi minimal 5 karakter feedback, dan setujui ketentuan.");
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      if (!requestId.current) requestId.current = crypto.randomUUID();
      const form = new FormData();
      form.set("subEmail", subEmail.trim());
      form.set("rating", String(rating));
      form.set("feedback", feedback);
      form.set("drink", drink);
      form.set("expectedStep", String(loyalty.availableStep));
      form.set("consent", "true");
      form.set("requestId", requestId.current);
      form.set("website", honeypot.current?.value ?? "");
      if (photo) form.set("photo", photo);
      const response = await fetch("/api/promo", { method: "POST", body: form });
      const result = (await response.json()) as PromoResponse;
      if (!result.ok) { setError(result.error || "Pengajuan belum dapat diproses."); return; }
      setVoucher(result.voucher);
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi tanpa menutup halaman.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  if (voucher) return <PromoSuccess voucher={voucher} />;

  return (
    <form onSubmit={submit} className="rounded-nk border border-primary/20 bg-white p-5 shadow-nk-soft sm:p-8">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary-dark">Cerita dari meja kamu</p>
      <h2 className="text-2xl font-semibold">Form feedback</h2>
      <p className="mb-6 mt-2 text-sm text-gray">Bagikan pengalaman nyata Anda bersama kami.</p>
      <fieldset disabled={busy} className="min-w-0 space-y-6 disabled:opacity-75">
        <div>
          <label htmlFor="promo-sub-email" className="mb-2 block text-sm font-medium">Email Ulasan google maps  <span className="text-primary-dark">*</span></label>
          <input id="promo-sub-email" name="subEmail" type="email" autoComplete="off" value={subEmail} onChange={(event) => { setSubEmail(event.target.value); requestId.current = ""; setError(""); }} required maxLength={254} placeholder="emailklaim@gmail.com" className={fieldClass} />
          <button type="button" onClick={() => { setSubEmail(email); requestId.current = ""; setError(""); }} className="visible-focus mt-2 text-xs font-medium text-primary-dark underline underline-offset-2">Gunakan email login</button>
          <p className="mt-2 text-xs text-gray">Satu voucher per email klaim dalam satu periode. Jika pengajuan sebelumnya ditolak, gunakan email klaim yang sama dari akun Google ini untuk mencoba lagi.</p>
        </div>
        <StarRating value={rating} onChange={setRating} />
        <div>
          <label htmlFor="promo-feedback" className="mb-2 block text-sm font-medium">Kritik dan saran <span className="text-primary-dark">*</span></label>
          <textarea id="promo-feedback" name="feedback" required minLength={5} maxLength={MAX_FEEDBACK_LENGTH} value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Bagaimana rasa, pelayanan, harga atau kebersihannya?" rows={4} className={fieldClass + " resize-y"} />
          <p className="mt-1 text-right text-xs text-gray">{feedback.length}/{MAX_FEEDBACK_LENGTH}</p>
        </div>
        <PhotoUpload file={photo} onChange={setPhoto} />
        {loyalty.specialReward && (
          <div className="rounded-nk-sm border border-green/30 bg-green/10 p-4">
            <div className="flex items-center gap-2 text-green"><Gift size={22}/><p className="font-semibold">Hadiah ke-{loyalty.availableStep} terbuka!</p></div>
            <p className="mt-2 text-sm text-gray">Kamu dapat memilih {rewardLabel(loyalty.specialReward)} atau tetap memilih teh biasa. Pilihan ini menggunakan satu kesempatan loyalitas.</p>
          </div>
        )}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Pilih hadiah gratis <span className="text-primary-dark">*</span></legend>
          <div className="grid grid-cols-2 gap-3">
            {options.map((item) => {
              const Icon = item.value === "mie_kopyok" ? Utensils : item.value === "teh_panas" ? Coffee : CupSoda;
              return (
                <label key={item.value} className="relative cursor-pointer">
                  <input className="peer sr-only" type="radio" name="drink" value={item.value} checked={drink === item.value} onChange={() => { setDrink(item.value); requestId.current = ""; }} />
                  <span className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-nk-sm border border-dark/15 p-3 text-center peer-checked:border-primary-dark peer-checked:bg-primary/10 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-dark">
                    <Icon size={25} className="text-primary-dark" />
                    <span className="text-sm font-medium">{item.label}</span>
                    <span className="text-xs text-gray">{item.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-dark/10 p-3 text-sm leading-relaxed text-gray">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required className="mt-1 h-5 w-5 shrink-0 accent-primary-dark" />
          <span>Saya menyetujui penyimpanan email login, email klaim, feedback, dan foto (bila diunggah) untuk pengelolaan promo dan evaluasi internal. Email klaim adalah email saya atau milik pelanggan yang telah memberi izin; saya tidak menyertakan data pihak lain tanpa izin.</span>
        </label>
        <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
          <label>Website<input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {busy && <PromoSubmitLoading />}
        <Button type="submit" size="lg" disabled={busy} className="w-full">
          {busy ? <><LoaderCircle size={18} className="animate-spin" /> Mengirim feedback...</> : "Klaim " + rewardLabel(drink) + " gratis"}
        </Button>
        <p className="text-center text-xs leading-relaxed text-gray">Rating rendah maupun tinggi berhak mendapat hadiah yang sama. Voucher baru berlaku 60 hari dan ditukarkan setelah verifikasi penjual.</p>
      </fieldset>
    </form>
  );
}
