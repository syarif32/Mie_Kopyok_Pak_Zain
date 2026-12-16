import { AccountShell } from "@/components/account/account-shell";
import { AccountLoading } from "@/components/account/account-loading";

export default function Loading() {
  return (
    <AccountShell area="admin" title="Moderasi promo" description="Tinjau pengajuan pelanggan dan kelola voucher.">
      <AccountLoading title="Menyiapkan halaman" />
    </AccountShell>
  );
}
