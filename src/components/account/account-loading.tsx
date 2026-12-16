import { Coffee, LoaderCircle } from "lucide-react";
import styles from "./account.module.css";

export function AccountLoading({ title = "Menyiapkan ruang kamu", compact = false }: { title?: string; compact?: boolean }) {
  return (
    <div className={styles.loading} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.loadingHeading}>
        <span className={styles.loadingCup}><Coffee size={25} aria-hidden="true" /></span>
        <div><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-gray">Sebentar, ya. Data sedang disiapkan.</p></div>
        <LoaderCircle size={19} className="ml-auto shrink-0 text-primary-dark motion-safe:animate-spin" aria-hidden="true" />
      </div>
      {!compact && <div aria-hidden="true" className={styles.skeletonGrid}>
        {[0, 1, 2].map(item => <div key={item} className={styles.skeletonCard}><div /><div /><div /></div>)}
      </div>}
      <p className={styles.slowHint}>Masih memuat. Kamu bisa tetap memakai navigasi di halaman ini.</p>
    </div>
  );
}
