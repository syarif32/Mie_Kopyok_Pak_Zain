import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Gift, Home, LayoutDashboard, ScanLine, ShieldCheck } from "lucide-react";
import styles from "./account.module.css";

type AccountShellProps = {
  area: "dashboard" | "kasir" | "admin";
  title: string;
  description: string;
  email?: string | null;
  actions?: ReactNode;
  children: ReactNode;
};

const areas = {
  dashboard: { label: "Ruang pelanggan", current: "Voucher saya", Icon: LayoutDashboard },
  kasir: { label: "Ruang kasir", current: "Penukaran voucher", Icon: ScanLine },
  admin: { label: "Ruang admin", current: "Moderasi promo", Icon: ShieldCheck },
};

export function AccountShell({ area, title, description, email, actions, children }: AccountShellProps) {
  const { label, current, Icon } = areas[area];
  const customer = area === "dashboard";
  return (
    <div className={styles.shell}>
      <a href="#account-content" className={styles.skip}>Langsung ke konten</a>
      <aside className={styles.sidebar} aria-label="Navigasi akun">
        <Link href="/" className={styles.brand}>
          <Image src="/favicon.svg" alt="" width={44} height={44} />
          <span>Mie Kopyok<small>PAK ZAIN · SEMARANG</small></span>
        </Link>
        <p className={styles.eyebrow}>{label}</p>
        <nav className={styles.sideLinks}>
          <Link href={`/${area}`} aria-current="page"><Icon size={20} />{current}</Link>
          <Link href="/promo"><Gift size={20} />Lihat promo<ArrowUpRight size={15} /></Link>
          <Link href="/"><Home size={20} />Beranda</Link>
        </nav>
        <div className={styles.sideNote}>
          <Image src="/favicon.svg" alt="" width={40} height={40} />
          <p>Rasa yang akrab.<br />Cerita yang selalu baru.</p>
          <small>Mie Kopyok Pak Zain</small>
        </div>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <Link href={customer ? "/promo" : "/"} className={styles.back}>
            <ArrowLeft size={18} /><span>{customer ? "Kembali ke promo" : "Kembali ke beranda"}</span>
          </Link>
          <span className={styles.area}><Icon size={16} />{label}</span>
        </header>
        <main id="account-content" className={`${styles.main} ${area === "kasir" ? styles.cashier : ""}`}>
          <div className={styles.heading}>
            <div className="min-w-0">
              <p className={styles.eyebrow}>MIE KOPYOK PAK ZAIN</p>
              <h1>{title}</h1>
              <p className={styles.description}>{description}</p>
            </div>
            {customer && <Link href="/promo#form-promo" className={styles.primary}><Gift size={18} />Klaim voucher<ArrowUpRight size={17} /></Link>}
          </div>
          {email && <div className={styles.account}>
            <span className={styles.accountDot} aria-hidden="true" />
            <div className="min-w-0 flex-1"><span className={styles.accountLabel}>Akun yang digunakan</span><p className="break-all text-xs sm:text-sm">{email}</p></div>
            {actions}
          </div>}
          {children}
          <footer className={styles.footer}>Mie Kopyok Pak Zain <span>Hangat rasanya, dekat ceritanya.</span></footer>
        </main>
      </div>
      {customer && <nav aria-label="Navigasi pelanggan" className={styles.mobileNav}>
        <Link href="/dashboard" aria-current="page"><LayoutDashboard size={20} />Voucher saya</Link>
        <Link href="/promo#form-promo"><Gift size={20} />Klaim promo</Link>
        <Link href="/"><Home size={20} />Beranda</Link>
      </nav>}
    </div>
  );
}
