import { AccountShell } from "@/components/account/account-shell";
import { AccountLoading } from "@/components/account/account-loading";

export default function Loading() {
  return (
    <AccountShell area="kasir" title="Penukaran voucher" description="Periksa voucher pelanggan sebelum konfirmasi penukaran.">
      <AccountLoading title="Menyiapkan halaman" />
    </AccountShell>
  );
}
