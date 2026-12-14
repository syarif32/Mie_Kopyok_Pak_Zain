import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { auth, signIn, signOut } from "@/auth";
import { isCashierEmail } from "@/lib/cashier-auth";
import { voucherCodePattern } from "@/lib/cashier";
import { CashierVoucherPanel } from "@/components/kasir/cashier-panel";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Kasir | Mie Kopyok Pak Zain" },
  robots: { index: false, follow: false },
};

export default async function CashierPage({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  const query = await searchParams;
  const candidate = typeof query.code === "string" ? query.code.trim().toUpperCase() : "";
  const code = voucherCodePattern.test(candidate) ? candidate : "";
  const returnTo = code ? "/kasir?code=" + encodeURIComponent(code) : "/kasir";
  const session = await auth();
  const email = session?.user?.email;
  return (
    <main className="min-h-screen bg-cream text-dark">
      <header className="bg-dark text-white">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-5 py-5">
          <Link href="/kasir" className="visible-focus flex items-center gap-2">
            <Image src="/favicon.svg" alt="" width={38} height={38} className="rounded-full bg-cream"/>
            <span className="font-semibold">Kasir Mie Kopyok</span>
          </Link>
          {email && (
            <form action={async () => { "use server"; await signOut({ redirectTo: returnTo }); }}>
              <button className="visible-focus rounded-full border border-white/30 px-4 py-2 text-xs" type="submit">Ganti akun</button>
            </form>
          )}
        </div>
      </header>
      <section className="mx-auto max-w-xl px-4 py-8">
        {!email ? (
          <div className="space-y-5 rounded-nk bg-white p-6 text-center shadow-nk-card">
            <h1 className="text-2xl font-semibold">Masuk sebagai kasir</h1>
            <p className="text-gray">Gunakan akun Google ibu yang sudah didaftarkan.</p>
            <form action={async () => { "use server"; await signIn("google", { redirectTo: returnTo }); }}>
              <Button type="submit" size="lg" className="w-full">Masuk dengan Google</Button>
            </form>
          </div>
        ) : !isCashierEmail(email) ? (
          <div className="space-y-4 rounded-nk bg-white p-6 text-center shadow-nk-card">
            <h1 className="text-2xl font-semibold">Akun ini bukan kasir</h1>
            <p className="text-gray">Gunakan akun Google petugas yang telah didaftarkan.</p>
            <form action={async () => { "use server"; await signOut({ redirectTo: returnTo }); }}>
              <Button type="submit" size="lg" className="w-full">Ganti akun Google</Button>
            </form>
          </div>
        ) : <CashierVoucherPanel key={code} initialCode={code}/>}
      </section>
    </main>
  );
}
