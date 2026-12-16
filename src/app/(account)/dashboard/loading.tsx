import { AccountShell } from "@/components/account/account-shell";
import { AccountLoading } from "@/components/account/account-loading";

export default function Loading() {
  return (
    <AccountShell area="dashboard" title="Voucher saya" description="Voucher, hadiah, dan cerita kamu, dalam satu tempat.">
      <AccountLoading title="Menyiapkan halaman" />
    </AccountShell>
  );
}
