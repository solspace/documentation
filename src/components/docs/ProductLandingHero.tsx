import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import SearchBar from '@theme/SearchBar';
import styles from '@site/craft-freeform/intro.module.css';

type ProductLandingHeroProps = {
  product: 'Freeform' | 'Calendar';
  version: string;
  logo: string;
  title: string;
  accentTitle: string;
  summary: string;
  pricingAnchor: string;
  releaseLink: { to: string; description: string };
  children: ReactNode;
};

export default function ProductLandingHero({
  product, version, logo, title, accentTitle, summary, pricingAnchor, releaseLink, children,
}: ProductLandingHeroProps) {
  return (
    <section className={styles.hero} data-product={product} aria-labelledby="overview">
      <div className={`container ${styles.heroInner}`}>
        <div className={styles.heroGrid}>
          <div>
            <div className={styles.wordmark}>
              <img src={logo} alt="" width="56" height="56" />
              <span>{product} <span className={styles.wordmarkVersion}>{version}</span><small>for Craft CMS</small></span>
            </div>
            <h1 id="overview" className={styles.title}>{title} <span>{accentTitle}</span></h1>
            <p className={styles.summary}>{summary}</p>
            <div className={styles.actions}>
              <Link to="./setup/installing-updating/" className={styles.primaryAction}>
                <span>Explore the docs</span> <span aria-hidden="true">→</span>
              </Link>
              <div className={styles.search}><SearchBar /></div>
              <Link to={pricingAnchor} className={styles.secondaryAction}>
                <span>Pricing</span>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3v10m-4-4 4 4 4-4" />
                </svg>
              </Link>
            </div>
            <Link to={`https://plugins.craftcms.com/${product.toLowerCase()}`} className={styles.trial}>
              <span>Try {product} for free</span> <span aria-hidden="true">↗</span>
            </Link>
          </div>
          {children}
        </div>
        <Link to={releaseLink.to} className={styles.releaseLink}>
          <span className={styles.releaseLabel}>What’s New:</span>
          <span className={styles.releaseTeaser}>
            <span>{releaseLink.description}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10m-4-4 4 4-4 4" />
            </svg>
          </span>
        </Link>
      </div>
    </section>
  );
}
