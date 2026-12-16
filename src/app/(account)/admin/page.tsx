import { AccountShell } from "@/components/account/account-shell";
import type { Metadata } from "next";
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
    <AccountShell area="admin" title="Moderasi promo" description="Tinjau pengajuan pelanggan dan kelola voucher dengan lebih mudah." email={email} actions={<form action={async () => { "use server"; await signOut({ redirectTo: "/admin" }); }}>
              <button type="submit" className="visible-focus rounded-full border border-white/30 px-4 py-2 text-xs">Ganti akun</button>
            </form>}>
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
    </AccountShell>
  );
}
