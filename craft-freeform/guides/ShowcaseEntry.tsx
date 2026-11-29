import { useRef, useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './showcase.module.css';

type Screenshot = { file: string; alt: string };

export default function ShowcaseEntry({
  children,
  screenshots,
  site,
  linkLabel = 'Visit site',
  featured = false,
}: {
  children: ReactNode;
  screenshots: Screenshot[];
  site?: string;
  linkLabel?: string;
  featured?: boolean;
}) {
  const images = useBaseUrl('/img/craft/freeform/v5/guides/showcase/');
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : screenshots[activeIndex];
  const paired = screenshots.length > 1;

  function navigate(direction: number) {
    setActiveIndex(index => index === null ? index : (index + direction + screenshots.length) % screenshots.length);
  }

  return (
    <section className={styles.entry} data-featured={featured || undefined}>
      <div className={styles.copy}>
        {children}
        {site && (
          <Link className={styles.siteLink} to={site}>
            {linkLabel} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
      <div className={styles.gallery} data-paired={paired || undefined}>
        {screenshots.map((screenshot, index) => (
          <button
            key={screenshot.file}
            type="button"
            className={styles.screenshot}
            aria-label={`Enlarge screenshot: ${screenshot.alt}`}
            aria-haspopup="dialog"
            onClick={() => {
              setActiveIndex(index);
              dialog.current?.showModal();
            }}
          >
            <img src={images + screenshot.file} alt="" loading="lazy" decoding="async" />
            <span className={styles.enlarge} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6" />
              </svg>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={active?.alt ?? 'Screenshot preview'}
        onClose={() => setActiveIndex(null)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={event => {
          if (!paired || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
          event.preventDefault();
          navigate(event.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <div className={styles.viewer}>
          <div className={styles.viewerHeader}>
            <span aria-live="polite">{active?.alt}</span>
            <div className={styles.viewerControls}>
              {paired && (
                <>
                  <button type="button" className={styles.viewerButton} onClick={() => navigate(-1)} aria-label="Previous screenshot" aria-keyshortcuts="ArrowLeft">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M19 12H5m6-6-6 6 6 6" />
                    </svg>
                  </button>
                  <button type="button" className={styles.viewerButton} onClick={() => navigate(1)} aria-label="Next screenshot" aria-keyshortcuts="ArrowRight">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                  </button>
                </>
              )}
              <button type="button" className={styles.viewerButton} onClick={() => dialog.current?.close()} aria-label="Close screenshot" autoFocus>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>
          {active && <img src={images + active.file} alt={active.alt} />}
        </div>
      </dialog>
    </section>
  );
}
