import Image from "next/image";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { PromoLogin } from "@/components/promo/promo-login";
import { ArrowDown, Coffee, Gift, MessageCircle, AlertCircle } from "lucide-react";
import { getPromoLoginInfo } from "@/lib/promo-login-guard";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PromoForm } from "@/components/promo/promo-form";

type PromoPageProps = {
  searchParams: Promise<{ authError?: string | string[] }>;
};

export default async function PromoPage({ searchParams }: PromoPageProps) {
  const session = await auth();
  const { authError } = await searchParams;
  const loginInfo = session?.user?.email
    ? await getPromoLoginInfo(session.user.email)
    : null;
  const loginNotice = authError === "email_used"
    ? "Email ini sudah digunakan untuk voucher oleh akun lain pada periode promo ini."
    : authError === "unavailable"
    ? "Status email belum dapat diperiksa. Silakan coba masuk kembali beberapa saat lagi."
    : null;
  return (
    <main className="min-h-screen overflow-x-hidden bg-cream pb-28 text-dark xl:pb-0">
      <Navbar />
      <section className="relative isolate overflow-hidden bg-dark px-5 pb-14 pt-28 text-white sm:px-8 sm:pb-20 sm:pt-36 xl:pt-40">
        <div aria-hidden className="pointer-events-none absolute -right-32 -top-36 h-[34rem] w-[34rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm text-white/90">
              <Gift size={17} /> Promo pelanggan
            </div>
            <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Cerita kamu, <span className="text-[#f4bd84]">teh gratis.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
              Sudah menikmati Mie Kopyok Pak Zain? Bagikan pengalamanmu secara jujur dan pilih minuman gratis. Setelah 9 minuman benar-benar ditukar, klaim berikutnya gratis satu porsi Mie Kopyok.
            </p>
            <a href="#form-promo" className="visible-focus mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-dark hover:bg-[#e9a96e]">
              Isi feedback <ArrowDown size={17} />
            </a>
          </div>
          <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-nk border border-white/15 bg-[#f0e4d5] p-6 text-dark sm:p-8">
            <div className="relative h-52 w-full sm:h-64">
              <Image src="/images/product/teh.png" alt="Minuman teh Mie Kopyok Pak Zain" fill sizes="(max-width: 768px) 90vw, 384px" className="object-contain" priority />
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white p-3"><Coffee size={24} className="text-primary-dark" /></span>
              <div>
                <p className="font-semibold">1 minuman gratis</p>
                <p className="text-sm text-soft-brown">Es teh atau teh panas</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="form-promo" className="scroll-mt-24 px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <aside className="space-y-6 lg:sticky lg:top-32">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Kami ingin mendengar kamu.</h2>
              <p className="mt-3 leading-relaxed text-gray">Bantu kami memperbaiki rasa, pelayanan, dan kenyamanan warung. Feedback bersifat internal dan semua rating diperlakukan sama.</p>
            </div>
            <div className="grid gap-3">
              {[
                ["1", "Isi pengalamanmu", "Berikan rating dan kritik atau saran."],
                ["2", "Dapatkan kode voucher", "Satu klaim per email sub selama promo."],
                ["3", "Tunjukkan kepada penjual", "Voucher ditukarkan setelah pengecekan."],
              ].map(([number, title, description]) => (
                <div key={number} className="flex gap-4 rounded-nk-sm border border-dark/10 bg-white p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary-dark">{number}</span>
                  <div><p className="font-medium">{title}</p><p className="mt-1 text-sm text-gray">{description}</p></div>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-3 rounded-nk-sm bg-green/10 p-4 text-sm leading-relaxed text-dark">
              <MessageCircle size={20} className="mt-0.5 shrink-0 text-green" />
              <p>Ulasan publik di Google Maps sepenuhnya sukarela dan tidak menjadi syarat voucher.</p>
            </div>
          </aside>
          <div className="space-y-4">
            {loginNotice && (
              <div role="alert" className="flex items-start gap-3 rounded-nk-sm border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800">
                <AlertCircle size={20} className="mt-0.5 shrink-0"/>
                <div><p className="font-semibold">Login tidak dapat dilanjutkan</p><p className="mt-1">{loginNotice}</p></div>
              </div>
            )}
          {session?.user?.email ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-nk-sm border border-dark/10 bg-white p-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{session.user.name || "Akun Google"}</p>
                  <p className="break-all text-xs text-gray">{session.user.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Link href="/dashboard" className="visible-focus text-sm font-medium text-primary-dark">Dashboard</Link>
                  <form action={async () => { "use server"; await signOut({ redirectTo: "/promo" }); }}>
                    <button type="submit" className="visible-focus text-sm text-gray">Ganti akun</button>
                  </form>
                </div>
              </div>
              {loginInfo?.status === "allowed" ? (
                <PromoForm key={session.user.email} email={session.user.email} mealEligible={(loginInfo.loyalty?.availableMeals ?? 0) > 0} />
              ) : (
                <div role="alert" className="space-y-3 rounded-nk border border-red-200 bg-white p-6 shadow-nk-card">
                  <AlertCircle size={28} className="text-red-700"/>
                  <h2 className="text-xl font-semibold">Klaim tidak dapat dilanjutkan</h2>
                  <p className="text-sm leading-relaxed text-gray">{loginInfo?.status === "used"
                    ? "Email login ini sudah digunakan untuk voucher oleh akun lain pada periode promo ini."
                    : "Status email belum dapat diperiksa. Muat ulang halaman dan coba lagi."}</p>
                  {loginInfo?.status === "used" && (
                    <form action={async () => { "use server"; await signOut({ redirectTo: "/promo?authError=email_used#form-promo" }); }}>
                      <button type="submit" className="visible-focus rounded-full bg-dark px-5 py-3 text-sm font-medium text-white">Gunakan akun Google lain</button>
                    </form>
                  )}
                </div>
              )}
            </div>
          ) : (
            <PromoLogin />
          )}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
