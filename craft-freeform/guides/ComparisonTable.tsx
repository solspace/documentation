import { Children, isValidElement, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ComponentType, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import EditionLabel from '../EditionLabel';
import { editionPricing, editionPurchaseUrl } from '../editionPricing';
import ComparisonRowsMdx from './_comparison-rows.mdx';
import styles from './compare-editions.module.css';

const editions = ['Express', 'Lite', 'Pro'] as const;
const migrationColumns = { 'Express Forms': 1, 'Formie 3.x': 2 } as const;
type MigrationSource = keyof typeof migrationColumns;

type RowProps = ComponentPropsWithoutRef<'tr'>;
const ComparisonRows = ComparisonRowsMdx as ComponentType<{
  components: { tr: (props: RowProps) => ReactNode };
}>;

// The shared Markdown table keeps the migration source columns before the Freeform editions.
function comparisonRow({ children, ...props }: RowProps, source?: MigrationSource) {
  const cells = Children.toArray(children);
  const firstCell = cells[0];
  const label = isValidElement<{ children?: ReactNode }>(firstCell) ? firstCell.props.children : null;
  if (isValidElement<{ 'data-migration-only'?: boolean; 'data-editions-only'?: boolean }>(label)) {
    if (label.props['data-migration-only'] && !source) return null;
    if (label.props['data-editions-only'] && source) return null;
  }
  const sourceColumn = source ? migrationColumns[source] : undefined;
  return <tr {...props}>{cells.filter((_, index) => index === 0 || index === sourceColumn || index > 2)}</tr>;
}

const editionComponents = { tr: (props: RowProps) => comparisonRow(props) };
const migrationComponents = {
  'Express Forms': { tr: (props: RowProps) => comparisonRow(props, 'Express Forms') },
  'Formie 3.x': { tr: (props: RowProps) => comparisonRow(props, 'Formie 3.x') },
};

export default function ComparisonTable({ migrationFrom }: { migrationFrom?: MigrationSource }) {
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
    <div className={migrationFrom ? styles.withMigrationSource : undefined}>
      {!migrationFrom && <div className={styles.pricingArea}>
        <aside className={styles.pricingAside} aria-label="Free trial and compatibility">
          <div>
            <h2 className={styles.trialHeading}>Explore Freeform</h2>
            <Link className={styles.trialLink} to={editionPurchaseUrl}>
              <span>Start a free, unlimited trial</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <p className={styles.compatibility}>
            All editions support Craft 5 and Craft Cloud. <Link to="/craft/freeform/v5/setup/installing-updating/#requirements">Freeform 5.18.x</Link> is the last release series to support Craft 4.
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
            {editions.map(name => {
              const { description, price, term, renewal } = editionPricing[name];
              return (
                <div key={name} className={styles.pricingCard} data-edition={name}>
                  <h2 className={styles.pricingName}><EditionLabel edition={name} watermark /></h2>
                  <p className={styles.pricingDescription}>{description}</p>
                  <p className={styles.price}><strong>{price}</strong> <span>{term}</span></p>
                  <p className={styles.renewal}>{renewal ?? 'No renewal'}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>}
      {migrationFrom && <p className={styles.scrollHint}>Scroll sideways to see all editions.</p>}
      <div ref={labels} className={styles.editionHeader} data-pinned={isHeaderPinned} aria-hidden="true">
        <div className={styles.editionLabels}>
          <span>Feature</span>
          {migrationFrom && <span>{migrationFrom}</span>}
          {editions.map(name => <div key={name}><EditionLabel edition={name} /></div>)}
        </div>
      </div>
      <div
        ref={scroller}
        className={styles.table}
        role="region"
        aria-label={migrationFrom ? `${migrationFrom} and Freeform edition comparison` : 'Freeform edition comparison'}
        tabIndex={0}
        onScroll={event => syncScroll(event.currentTarget.scrollLeft)}
      >
        <ComparisonRows components={migrationFrom ? migrationComponents[migrationFrom] : editionComponents} />
      </div>
    </div>
  );
}
