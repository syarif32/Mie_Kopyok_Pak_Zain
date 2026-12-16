"use client";

import { useEffect, useState } from "react";
import styles from "./promo-submit-loading.module.css";

const messages = [
  "Ulasanmu sedang dikirim…",
  "Masih diproses, terima kasih sudah menunggu.",
  "Sedikit lebih lama dari biasanya. Kami masih menunggu hasilnya.",
];

export function PromoSubmitLoading() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const waiting = window.setTimeout(() => setStage(1), 8000);
    const longer = window.setTimeout(() => setStage(2), 18000);
    return () => {
      window.clearTimeout(waiting);
      window.clearTimeout(longer);
    };
  }, []);

  return (
    <div className={styles.panel}>
      <div className={styles.illustration} aria-hidden="true">
        <svg viewBox="0 0 100 100" fill="none" className={styles.cup}>
          <ellipse cx="48" cy="85" rx="29" ry="4" fill="currentColor" opacity=".08" />
          <g className={styles.steam} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M35 34c-9-9 9-11 0-21" />
            <path d="M49 31c-9-9 9-11 0-21" />
            <path d="M63 34c-9-9 9-11 0-21" />
          </g>
          <path d="M69 45h7a10 10 0 0 1 0 20h-7" stroke="currentColor" strokeWidth="3" />
          <path d="M24 42h46v22a20 20 0 0 1-20 20h-6a20 20 0 0 1-20-20V42Z" fill="#fffdf9" stroke="currentColor" strokeWidth="3" />
          <path d="M30 49h34" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".35" />
          <path d="M39 63c3 5 13 5 16 0" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>
      <p className={styles.eyebrow}>Sebentar, ya</p>
      <p role="status" aria-live="polite" aria-atomic="true" className={styles.message}>{messages[stage]}</p>
      <div className={styles.dots} aria-hidden="true"><span /><span /><span /></div>
      <p className={styles.hint}>Tetap di halaman ini, ya. Tidak perlu menekan kirim lagi.</p>
    </div>
  );
}
