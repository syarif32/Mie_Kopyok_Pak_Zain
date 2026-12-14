import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ArrowLeft, LogOut, UserRound } from "lucide-react";
import { auth, signOut } from "@/auth";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: { absolute: "Dashboard | Mie Kopyok Pak Zain" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/promo");
  const user = session.user;
  const name = user.name?.trim() || "Pelanggan";

  return (
    <main className="min-h-screen bg-cream text-dark">
      <header className="bg-dark text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/" className="visible-focus inline-flex items-center gap-2" aria-label="Beranda Mie Kopyok Pak Zain">
            <Image src="/favicon.svg" alt="" width={42} height={42} className="rounded-full bg-cream" />
            <span className="text-lg font-semibold">Mie Kopyok Pak Zain</span>
          </Link>
          <Link href="/promo" className="visible-focus flex items-center gap-2 text-sm text-white/90 hover:text-white"><ArrowLeft size={16} /> Kembali ke promo</Link>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-7 sm:px-8 sm:pb-20">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/20 text-[#F4BD84]"><UserRound size={28} /></span>
              <div className="min-w-0">
                <p className="text-sm text-white/70">Akun pelanggan</p>
                <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">Halo, {name}</h1>
                <p className="mt-1 break-all text-sm text-white/80">{user.email}</p>
              </div>
            </div>
            <form action={async () => { "use server"; await signOut({ redirectTo: "/promo" }); }}>
              <Button type="submit" variant="outlineLight" size="sm"><LogOut size={16} /> Keluar</Button>
            </form>
          </div>
        </div>
      </header>
      <section className="relative mx-auto -mt-10 max-w-6xl px-4 pb-16 sm:px-8">
        <DashboardContent key={user.email} />
      </section>
    </main>
  );
}
