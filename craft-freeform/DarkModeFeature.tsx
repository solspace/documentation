import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import OverviewFeatureIcon from './OverviewFeatureIcon';
import VideoPreview from './VideoPreview';
import styles from './intro.module.css';

export default function DarkModeFeature({ children, previewCaption }: {
  children: ReactNode;
  previewCaption?: string;
}) {
  return (
    <section id="dark-mode" className={styles.darkModeFeature} aria-labelledby="dark-mode-heading">
      <svg className={styles.darkModeSky} viewBox="0 0 1440 560" preserveAspectRatio="xMinYMid slice"
        aria-hidden="true" focusable="false" fill="none">
        <g stroke="currentColor" opacity=".42">
          <ellipse cx="-28" cy="274" rx="192" ry="211" transform="rotate(-24 -28 274)" />
          <ellipse cx="-28" cy="274" rx="225" ry="244" transform="rotate(-24 -28 274)" />
          <ellipse cx="-28" cy="274" rx="259" ry="278" transform="rotate(-24 -28 274)" strokeDasharray="1 9" strokeLinecap="round" />
          <path d="M1113 609C1326 500 1451 265 1474 21M1180 610C1369 493 1467 277 1494 77" />
          <path d="M1039 596C1247 505 1429 272 1447 20" strokeDasharray="1 9" strokeLinecap="round" />
        </g>
        <g fill="currentColor">
          <path d="M132 101l1.2 3.8 3.8 1.2-3.8 1.2-1.2 3.8-1.2-3.8-3.8-1.2 3.8-1.2Z" />
          <path d="M1292 89l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
          <path d="M1363 427l1.3 3.7 3.7 1.3-3.7 1.3-1.3 3.7-1.3-3.7-3.7-1.3 3.7-1.3Z" />
          <circle cx="47" cy="149" r="1.8" />
          <circle cx="72" cy="291" r="1.3" opacity=".7" />
          <circle cx="120" cy="479" r="1.5" />
          <circle cx="240" cy="87" r="1.4" opacity=".75" />
          <circle cx="305" cy="464" r="1.2" opacity=".65" />
          <circle cx="405" cy="109" r="1.3" opacity=".65" />
          <circle cx="466" cy="466" r="1.5" />
          <circle cx="1151" cy="109" r="1.2" opacity=".75" />
          <circle cx="1187" cy="489" r="1.4" />
          <circle cx="1351" cy="158" r="1.8" />
          <circle cx="1398" cy="242" r="1.3" opacity=".75" />
          <circle cx="1407" cy="365" r="1.5" />
        </g>
      </svg>
      <div className={styles.darkModeInner}>
        <div className={`${styles.darkModeCopy} ${styles.storyCopy}`}>
          <OverviewFeatureIcon kind="dark-mode" />
          <h2 id="dark-mode-heading">Works with <span>darkMode</span></h2>
          {children}
          <Link to="/craft/dark-mode/v1/" className={`${styles.textAction} ${styles.outlinedAction}`}><span>Explore darkMode</span><span aria-hidden="true">→</span></Link>
        </div>
        <div className={styles.darkModeVideo}>
          <VideoPreview
            label="Freeform Forms dashboard light-to-dark demo"
            video="/videos/craft/freeform/v5/dashboard-darkmode.mp4"
            poster="/img/craft/freeform/v5/feature/dashboard-darkmode-poster.webp"
            width={2360}
            height={1270}
          />
          {previewCaption && <p className={styles.darkModeCaption}>{previewCaption}</p>}
        </div>
      </div>
    </section>
  );
}
