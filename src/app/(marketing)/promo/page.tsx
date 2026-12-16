import { Suspense } from "react";
import styles from "./promo.module.css";
import { PromoFormLoading } from "@/components/promo/promo-form-loading";

import Image from "next/image";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { PromoLogin } from "@/components/promo/promo-login";
import {
  ArrowDown,
  Coffee,
  Gift,
  MessageCircle,
  AlertCircle,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import { getPromoLoginInfo } from "@/lib/promo-login-guard";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PromoForm } from "@/components/promo/promo-form";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Mie+Kopyok+Pak+Zain+Semarang";

type PromoPageProps = {
  searchParams: Promise<{ authError?: string | string[] }>;
};

export default function PromoPage({ searchParams }: PromoPageProps) {

  return (
    <main className="min-h-screen overflow-x-hidden bg-cream pb-28 text-dark xl:pb-0">
      <Navbar />

      {/* Hero section */}
      <section className="relative isolate overflow-hidden bg-dark px-5 pb-14 pt-28 text-white sm:px-8 sm:pb-24 sm:pt-36 xl:pt-44">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-36 h-[34rem] w-[34rem] rounded-full bg-primary/20 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div className={styles.intro}>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-white/90">
              <Gift size={17} />
              Promo Mie Kopyok Pak Zain
            </div>

            <h1 className="max-w-2xl text-5xl font-bold uppercase leading-[1.05] tracking-tighter sm:text-6xl lg:text-7xl">
              Cerita kamu,<br />
              <span className="emphasis lowercase text-[#f4bd84]">teh gratis.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm font-light leading-relaxed text-white/75 sm:text-base">
              Sudah menikmati Mie Kopyok Pak Zain? Bagikan pengalamanmu
              secara jujur dan pilih minuman gratis. Voucher ke-5, ke-15,
              dan seterusnya bisa memilih Es Jeruk Spesial; voucher ke-10,
              ke-20, dan seterusnya bisa memilih Mie Kopyok. Voucher yang
              ditukar atau kedaluwarsa dihitung menuju hadiah; voucher
              ditolak tidak dihitung.
            </p>

            <a
              href="#form-promo"
              className="visible-focus mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-primary-dark"
            >
              Isi feedback
              <ArrowDown size={17} />
            </a>
          </div>

          {/* Promo minuman */}
          <div className={`${styles.card} relative mx-auto w-full max-w-sm overflow-hidden rounded-nk-lg border border-white/15 bg-[#f0e4d5] p-6 text-dark shadow-nk-soft sm:p-8`}>
            <p className="text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-soft-brown">Teman menikmati Mie Kopyok</p>
            <div className="relative h-52 w-full sm:h-64">
              <Image
                src="/images/product/teh.png"
                alt="Minuman teh Mie Kopyok Pak Zain"
                fill
                sizes="(max-width: 768px) 90vw, 384px"
                className="object-contain"
                priority
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white p-3">
                <Coffee size={24} className="text-primary-dark" />
              </span>

              <div>
                <p className="font-semibold">1 minuman gratis</p>
                <p className="text-sm text-soft-brown">
                  Es teh atau teh panas
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section form promo */}
      <section
        id="form-promo"
        className="scroll-mt-24 px-4 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">

          {/* Informasi dan panduan promo */}
          <aside className={`${styles.guide} space-y-6 lg:sticky lg:top-32`}>
            <div>
              <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-primary-dark">Dari pelanggan, untuk warung kami</p>
              <h2 className="text-3xl font-bold uppercase leading-[1.1] tracking-tighter sm:text-4xl">
                Setiap cerita<br /><span className="emphasis lowercase text-primary-dark">berarti.</span>
              </h2>

              <p className="mt-3 leading-relaxed text-gray">
                Bantu kami memperbaiki rasa dan pelayanan. Feedback bersifat internal dan semua rating dan jumlah bintang tetap mendapatkan hadiah yang sama; Semua feedback akan
                diperlakukan sama.
              </p>
            </div>

            {/* Panduan klaim voucher */}
            <div className="grid gap-3">
              {[
                [
                  "1",
                  "Isi pengalamanmu",
                  "Berikan rating dan kritik atau saran di Google Maps.",
                ],
                [
                  "2",
                  "Screenshot ulasan pada google maps",
                  "Screenshot harus menampilkan nama akun Google, jumlah bintang, dan isi ulasan.",
                ],
                [
                  "3",
                  "Isi formulir pengajuan voucher dengan screenshot ulasan",
                  "Pastikan email klaim sama dengan akun Google yang digunakan untuk menulis ulasan.",
                ],
                [
                  "4",
                  "Dapatkan kode voucher",
                  "Satu voucher per email klaim. Pengajuan ditolak boleh diperbaiki.",
                ],
                [
                  "5",
                  "Scan kode voucher di kasir",
                  "Voucher ditukarkan setelah pengecekan.",
                ],
              ].map(([number, title, description]) => (
                <div
                  key={number}
                  className="flex gap-4 rounded-nk-sm border border-dark/10 bg-white p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 font-semibold text-primary-dark">
                    {number}
                  </span>

                  <div>
                    <p className="font-medium">{title}</p>

                    <p className="mt-1 text-sm text-gray">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Note lama tetap dipertahankan */}
            <div className="flex items-start gap-3 rounded-nk-sm bg-green/10 p-4 text-sm leading-relaxed text-dark">
              <MessageCircle
                size={20}
                className="mt-0.5 shrink-0 text-green"
              />

              <p>
                Jumlah bintang di ulasan Google Maps sepenuhnya sukarela
                dan tidak menjadi syarat voucher.
              </p>
            </div>

            {/* Navigasi Google Maps terpisah */}
            <div
              className="group flex items-center gap-4 rounded-nk-sm border border-dark/10 bg-white p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-dark">
                <MapPin size={22} />
              </span>

              {/* Ulasan Google Maps di luar proses klaim voucher */}
<div className="min-w-0 space-y-4">
  <div>
    <h3 className="text-lg font-semibold tracking-tight">
      Ingin berbagi pengalaman di Google Maps?
    </h3>

    <p className="mt-2 text-sm leading-relaxed text-gray">
      Ulasan ini bersifat opsional dan terpisah dari proses
      klaim voucher.
    </p>
  </div>

  <a
    href={GOOGLE_MAPS_URL}
    target="_blank"
    rel="noopener noreferrer"
    className="visible-focus inline-flex items-center justify-center gap-2 rounded-full bg-dark px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary hover:text-dark"
  >
    <MapPin size={17} />
    Tulis ulasan di Google Maps
    <ArrowUpRight size={16} />
  </a>
</div>

              <ArrowUpRight
                size={19}
                className="shrink-0 text-gray transition-colors group-hover:text-primary-dark"
              />
            </div>
          </aside>

          <Suspense fallback={<PromoFormLoading />} >
            <PromoAccount searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
      <Footer />
    </main>
  );
}

async function PromoAccount({ searchParams }: PromoPageProps) {
  const session = await auth();
  const { authError } = await searchParams;

  const loginInfo = session?.user?.email
    ? await getPromoLoginInfo(session.user.email)
    : null;

  const loginNotice =
    authError === "email_used"
      ? "Email ini sudah digunakan untuk voucher oleh akun lain pada periode promo ini."
      : authError === "unavailable"
        ? "Status email belum dapat diperiksa. Silakan coba masuk kembali beberapa saat lagi."
        : null;

  return (
          <div className={`${styles.account} space-y-4`}>

            {/* Notifikasi login */}
            {loginNotice && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-nk-sm border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"
              >
                <AlertCircle
                  size={20}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p className="font-semibold">
                    Login tidak dapat dilanjutkan
                  </p>

                  <p className="mt-1">{loginNotice}</p>
                </div>
              </div>
            )}

            {session?.user?.email ? (
              <div className="space-y-4">

                {/* Informasi akun Google */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-nk-sm border border-dark/10 bg-white p-4">
                  <div className="min-w-0">
                    <p className="text-xs text-gray">
                      Anda login sebagai
                    </p>

                    <p className="break-all text-sm font-semibold">
                      {session.user.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <Link
                      href="/dashboard"
                      className="visible-focus text-sm font-medium text-primary-dark"
                    >
                      Dashboard
                    </Link>

                    <form
                      action={async () => {
                        "use server";

                        await signOut({
                          redirectTo: "/promo",
                        });
                      }}
                    >
                      <button
                        type="submit"
                        className="visible-focus text-sm text-gray"
                      >
                        Ganti akun
                      </button>
                    </form>
                  </div>
                </div>

                {/* Form pengajuan voucher */}
                {loginInfo?.status === "allowed" &&
                loginInfo.loyalty ? (
                  <PromoForm
                    key={session.user.email}
                    email={session.user.email}
                    loyalty={loginInfo.loyalty}
                  />
                ) : (
                  <div
                    role="alert"
                    className="space-y-3 rounded-nk border border-red-200 bg-white p-6 shadow-nk-card"
                  >
                    <AlertCircle
                      size={28}
                      className="text-red-700"
                    />

                    <h2 className="text-xl font-semibold">
                      Klaim tidak dapat dilanjutkan
                    </h2>

                    <p className="text-sm leading-relaxed text-gray">
                      {loginInfo?.status === "used"
                        ? "Email login ini sudah digunakan untuk voucher oleh akun lain pada periode promo ini."
                        : "Status email belum dapat diperiksa. Muat ulang halaman dan coba lagi."}
                    </p>

                    {loginInfo?.status === "used" && (
                      <form
                        action={async () => {
                          "use server";

                          await signOut({
                            redirectTo:
                              "/promo?authError=email_used#form-promo",
                          });
                        }}
                      >
                        <button
                          type="submit"
                          className="visible-focus rounded-full bg-dark px-5 py-3 text-sm font-medium text-white"
                        >
                          Gunakan akun Google lain
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <PromoLogin />
            )}
          </div>
  );
}
