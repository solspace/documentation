import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import SearchBar from '@theme/SearchBar';
import clsx from 'clsx';
import { calendarLogo } from './calendarBrand';
import styles from './DocsOverviewHero.module.css';

const products = {
  freeform: {
    name: 'Freeform',
    logo: '/icons/cards/freeform-blue.svg',
    summary: 'Set up Freeform, build forms, and troubleshoot issues with guides for your version.',
  },
  calendar: {
    name: 'Calendar',
    logo: calendarLogo,
    summary: 'Set up calendars, manage recurring events, and display them on your site.',
  },
};

const platforms = {
  craft: { name: 'Craft', logo: '/logos/icons/craft-mark.svg' },
  expressionengine: { name: 'ExpressionEngine', logo: '/icons/support/expressionengine-mark.svg' },
};

export default function DocsOverviewHero({
  product,
  version,
  summary = products[product].summary,
  platform = 'craft',
  docsPath = './guides/getting-started/',
  featureAnchor = '#key-features',
  secondaryLinks = [
    { to: featureAnchor, label: 'Feature tour' },
    { to: '#compare', label: 'Compare editions' },
  ],
}: {
  product: keyof typeof products;
  version: string;
  summary?: string;
  platform?: keyof typeof platforms;
  docsPath?: string;
  featureAnchor?: string;
  secondaryLinks?: { to: string; label: string }[];
}) {
  const { name, logo } = products[product];
  const platformBrand = platforms[platform];
  const productLogo = useBaseUrl(logo);
  const platformLogo = useBaseUrl(platformBrand.logo);

  return (
    <section className={clsx(styles.hero, product === 'calendar' && styles.calendar)} aria-labelledby="overview">
      <div className={styles.brand} data-platform={platform}>
        <img className={styles.productLogo} src={productLogo} alt="" width="64" height="64" />
        <span className={styles.platform}>
          <img src={platformLogo} alt="" width="32" height="32" />
          {platformBrand.name}
        </span>
      </div>
      <h1 id="overview" className={styles.title}>{name} <span>{version}</span></h1>
      <p className={styles.summary}>{summary}</p>
      <div className={styles.actions}>
        <Link className={styles.primary} to={docsPath}>
          Explore docs <span aria-hidden="true">→</span>
        </Link>
        <div className={styles.search}><SearchBar /></div>
        {secondaryLinks.map(({ to, label }) => (
          <Link key={to} className={styles.secondary} to={to}>{label}</Link>
        ))}
      </div>
    </section>
  );
}
