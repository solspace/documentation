import React, { type ReactNode } from 'react';
import styles from './updating-freeform-4.module.css';

export default function UpgradeChangeTable({ headingId, children }: { headingId: string; children: ReactNode }) {
  return (
    <div className={styles.changeTable}>
      <p className={styles.tableSwipeHint}>
        <span aria-hidden="true">↔</span>
        <span>Swipe to see <strong>What to do</strong></span>
      </p>
      <div className={styles.tableScroll} role="region" aria-labelledby={headingId} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}
