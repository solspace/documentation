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

export function UpgradeReassurance({ children }: { children: ReactNode }) {
  return (
    <strong className={styles.reassurance}>
      <span className={styles.transitionMarker} aria-hidden="true" />
      <span>{children}</span>
    </strong>
  );
}

export function UpgradeChangeLegend() {
  return (
    <ul className={styles.transitionLegend} aria-label="Key Changes legend" role="list">
      <li><span className={styles.transitionMarker} data-change="automatic" aria-hidden="true" /> No action needed</li>
      <li><span className={styles.transitionMarker} aria-hidden="true" /> Standard review</li>
      <li><span className={styles.transitionMarker} data-change="partial" aria-hidden="true" /> Extra setup or testing</li>
    </ul>
  );
}
