import Link from '@docusaurus/Link';
import clsx from 'clsx';
import { editionPricing, editionPurchaseUrl } from './editionPricing';
import styles from './EditionPurchaseLink.module.css';

export default function EditionPurchaseLink({ edition, className, to = editionPurchaseUrl, label }: {
  edition: keyof typeof editionPricing;
  className?: string;
  to?: string;
  label?: string;
}) {
  return (
    <Link to={to} className={clsx(styles.link, className)} data-edition={edition}>
      {label ?? editionPricing[edition].action}
    </Link>
  );
}
