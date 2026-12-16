import { signIn } from "@/auth";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";

export function PromoLogin() {
  return (
    <div className="rounded-nk border border-primary/20 bg-white p-6 shadow-nk-soft sm:p-10">
      <div className="flex flex-col items-center text-center">
        <div className="mb-5 rounded-full bg-primary/10 p-4">
          <ShieldCheck size={32} className="text-primary-dark" />
        </div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary-dark">Selamat datang di warung kami</p>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Masuk untuk mengikuti promo</h2>
        <p className="mt-3 text-sm leading-relaxed text-gray">Gunakan akun Google untuk menyimpan voucher dan mengisi feedback.</p>
        <form className="mt-6 w-full" action={async () => { "use server"; await signIn("google", { redirectTo: "/promo" }); }}>
          <Button type="submit" variant="secondary" size="lg" className="w-full">Masuk dengan Google</Button>
        </form>
        <p className="mt-4 text-xs text-gray">Setiap email klaim dapat mengikuti promo satu kali dalam setiap periode.</p>
      </div>
    </div>
  );
}
