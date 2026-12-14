import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { auth, signIn, signOut } from "@/auth";
import { isAdminEmail } from "@/lib/admin-auth";
import { AdminContent } from "@/components/admin/admin-content";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Moderasi Promo | Mie Kopyok Pak Zain" },
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await auth();
  const email = session?.user?.email;
  return (
    <main className="min-h-screen bg-cream text-dark">
      <header className="bg-dark text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Link href="/admin" className="visible-focus flex items-center gap-3">
            <Image src="/favicon.svg" alt="" width={40} height={40} className="rounded-full bg-cream"/>
            <span className="font-semibold">Admin Mie Kopyok</span>
          </Link>
          {email && <div className="flex flex-wrap items-center gap-3">
            <p className="max-w-full break-all text-xs text-white/70">{email}</p>
            <form action={async () => { "use server"; await signOut({ redirectTo: "/admin" }); }}>
              <button type="submit" className="visible-focus rounded-full border border-white/30 px-4 py-2 text-xs">Ganti akun</button>
            </form>
          </div>}
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-5 sm:px-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Moderasi promo</h1>
          <p className="mt-2 text-sm text-white/70">Voucher langsung aktif. Tinjau feedback dan tolak hanya pengajuan yang melanggar aturan.</p>
        </div>
      </header>
      <section className="relative mx-auto -mt-8 max-w-6xl px-4 pb-16 sm:px-8">
        {!email ? (
          <div className="space-y-4 rounded-nk bg-white p-6 text-center shadow-nk-card">
            <h2 className="text-xl font-semibold">Masuk sebagai admin</h2>
            <form action={async () => { "use server"; await signIn("google", { redirectTo: "/admin" }); }}>
              <Button type="submit">Masuk dengan Google</Button>
            </form>
          </div>
        ) : !isAdminEmail(email) ? (
          <div className="space-y-4 rounded-nk bg-white p-6 text-center shadow-nk-card">
            <h2 className="text-xl font-semibold">Akses ditolak</h2>
            <p className="text-sm text-gray">Akun ini tidak terdaftar sebagai admin.</p>
            <form action={async () => { "use server"; await signOut({ redirectTo: "/admin" }); }}>
              <Button type="submit">Ganti akun</Button>
            </form>
          </div>
        ) : <AdminContent />}
      </section>
    </main>
  );
}
