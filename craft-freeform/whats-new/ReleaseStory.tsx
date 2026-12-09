import Link from '@docusaurus/Link';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import type { ReactNode } from 'react';
import styles from './releases.module.css';

export type ReleaseDetails = {
  headline?: string;
  date?: string;
  cover?: string;
  coverAlt?: string;
};

type ReleaseHighlight = {
  label: string;
  description: string;
  href: string;
  icon: string;
};

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

export function ReleaseDate({ date }: { date?: string }) {
  return date ? <time dateTime={date}>{dateFormat.format(new Date(date))}</time> : null;
}

export function ReleaseImage({
  details,
  eager = false,
  decorative = false,
}: {
  details: ReleaseDetails;
  eager?: boolean;
  decorative?: boolean;
}) {
  if (!details.cover) {
    return null;
  }

  return (
    <div className={styles.media}>
      <img
        src={details.cover}
        alt={decorative ? '' : details.coverAlt ?? ''}
        loading={eager ? 'eager' : 'lazy'}
      />
    </div>
  );
}

export default function ReleaseStory({
  children,
  highlights = [],
  featureMedia,
}: {
  children?: ReactNode;
  highlights?: ReleaseHighlight[];
  featureMedia?: ReactNode;
}) {
  const { metadata, frontMatter } = useDoc();
  const details: ReleaseDetails = frontMatter.sidebar_custom_props ?? {};

  return (
    <header className={styles.story}>
      <Link to="/craft/freeform/v5/whats-new/" className={styles.backLink}>
        <span aria-hidden="true">←</span>
        <span>All Releases</span>
      </Link>
      <div className={styles.byline}>
        <span>{metadata.title}</span>
        <ReleaseDate date={details.date} />
      </div>
      <h1>{details.headline ?? metadata.title}</h1>
      <p className={styles.lede}>{metadata.description}</p>
      {(children || featureMedia || details.cover || highlights.length > 0) && (
        <div className={`${styles.storyFeature} release-feature-band`}>
          <div className={styles.storyFeatureBackground} aria-hidden="true" />
          {children && <div className={styles.featureIntro}>{children}</div>}
          {(featureMedia || details.cover) && (
            <figure className={styles.releaseFigure}>
              {featureMedia ?? <ReleaseImage details={details} eager />}
            </figure>
          )}
          {highlights.length > 0 && (
            <nav className={styles.storyHighlights} aria-label="Also in this release">
              <span>Also in this release</span>
              <ul>
                {highlights.map(({ label, description, href, icon }) => (
                  <li key={href}>
                    <Link to={href} className={styles.highlightLink}>
                      <span className={styles.highlightIcon} aria-hidden="true">
                        <span className={styles.highlightGlyph} style={{ maskImage: `url("${icon}")` }} />
                      </span>
                      <span>{label}</span>
                      <span className={styles.highlightChevron} aria-hidden="true">↓</span>
                      <span className={styles.highlightDescription}>{description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      )}
    </header>
  );
}
