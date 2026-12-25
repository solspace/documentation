import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import EditionLabel from '../EditionLabel';
import styles from './compare-editions.module.css';

type Edition = {
  name: 'Express' | 'Lite' | 'Pro';
  description: string;
  price: string;
  term: string;
  renewal: string | null;
};

export default function EditionComparisonLayout({
  product, editions, purchaseUrl, compatibility, migrationFrom, children,
}: {
  product: string;
  editions: readonly Edition[];
  purchaseUrl: string;
  compatibility?: ReactNode;
  migrationFrom?: string;
  children: ReactNode;
}) {
  const pricing = useRef<HTMLElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [isHeaderPinned, setIsHeaderPinned] = useState(false);

  function syncScroll(scrollLeft: number) {
    for (const region of [pricing.current, labels.current, scroller.current]) {
      if (region && region.scrollLeft !== scrollLeft) region.scrollLeft = scrollLeft;
    }
  }

  useEffect(() => {
    const chart = scroller.current;
    const header = labels.current;
    if (!chart || !header) return;

    // The header and chart share a top edge until sticky positioning moves the header.
    function updateHeader() {
      setIsHeaderPinned(chart.getBoundingClientRect().top < header.getBoundingClientRect().top - 1);
    }

    syncScroll(chart.scrollLeft);
    updateHeader();
    const resizeObserver = new ResizeObserver(updateHeader);
    if (pricing.current) resizeObserver.observe(pricing.current);
    resizeObserver.observe(chart);
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('resize', updateHeader);
    };
  }, []);

  return (
    <div className={migrationFrom ? styles.withMigrationSource : undefined} data-edition-count={editions.length}>
      {!migrationFrom && <div className={styles.pricingArea}>
        <aside className={styles.pricingAside} aria-label="Free trial and compatibility">
          <div>
            <h2 className={styles.trialHeading}>Explore {product}</h2>
            <Link className={styles.trialLink} to={purchaseUrl}>
              <span>Start a free, unlimited trial</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className={styles.compatibility}>
            {compatibility}
          </p>
        </aside>
        <p className={styles.scrollHint}>Scroll sideways to see all editions.</p>
        <section
          ref={pricing}
          className={styles.pricingScroller}
          aria-label="Edition pricing"
          tabIndex={0}
          onScroll={event => syncScroll(event.currentTarget.scrollLeft)}
        >
          <div className={styles.pricing}>
            <div className={styles.pricingGutter} aria-hidden="true" />
            {editions.map(({ name, description, price, term, renewal }) => (
              <div key={name} className={styles.pricingCard} data-edition={name}>
                <h2 className={styles.pricingName}><EditionLabel edition={name} watermark /></h2>
                <p className={styles.pricingDescription}>{description}</p>
                <p className={styles.price}><strong>{price}</strong> <span>{term}</span></p>
                <p className={styles.renewal}>{renewal ?? 'No renewal'}</p>
              </div>
            ))}
          </div>
        </section>
      </div>}
      {migrationFrom && <p className={styles.scrollHint}>Scroll sideways to see all editions.</p>}
      <div ref={labels} className={styles.editionHeader} data-pinned={isHeaderPinned} aria-hidden="true">
        <div className={styles.editionLabels}>
          <span>Feature</span>
          {migrationFrom && <span>{migrationFrom}</span>}
          {editions.map(({ name }) => <div key={name}><EditionLabel edition={name} /></div>)}
        </div>
      </div>
      <div
        ref={scroller}
        className={styles.table}
        role="region"
        aria-label={migrationFrom ? `${migrationFrom} and ${product} edition comparison` : `${product} edition comparison`}
        tabIndex={0}
        onScroll={event => syncScroll(event.currentTarget.scrollLeft)}
      >
        {children}
      </div>
    </div>
  );
}
