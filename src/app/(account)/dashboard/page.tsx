import { AccountShell } from "@/components/account/account-shell";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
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
    <AccountShell area="dashboard" title={`Halo, ${name}!`} description="Voucher, hadiah, dan cerita kamu, dalam satu tempat." email={user.email} actions={<form action={async () => { "use server"; await signOut({ redirectTo: "/promo" }); }}>
              <Button type="submit" variant="outlineLight" size="sm"><LogOut size={16} /> Keluar</Button>
            </form>}>
      <DashboardContent key={user.email} />
    </AccountShell>
  );
}
