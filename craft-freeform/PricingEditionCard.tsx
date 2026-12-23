import EditionLabel from './EditionLabel';
import EditionPurchaseLink from './EditionPurchaseLink';
import styles from './intro.module.css';

type PricingEditionCardProps = {
  name: 'Express' | 'Lite' | 'Pro';
  description: string;
  price: string;
  term: string;
  renewal: string;
  includes: string;
  features: readonly string[];
  badge?: string;
  purchaseUrl?: string;
  action?: string;
};

export default function PricingEditionCard({
  name, description, price, term, renewal, includes, features, badge, purchaseUrl, action,
}: PricingEditionCardProps) {
  const id = `edition-${name.toLowerCase()}`;

  return (
    <section className={styles.edition} data-edition={name} aria-labelledby={id}>
      <div className={styles.editionHeading}>
        <h3 id={id}><EditionLabel edition={name} watermark /></h3>
        {badge && <span className={styles.editionBadge}>{badge}</span>}
      </div>
      <p className={styles.editionDescription}>{description}</p>
      <p className={styles.editionPrice}><strong>{price}</strong> <span>{term}</span></p>
      <p className={styles.editionRenewal}>{renewal}</p>
      <EditionPurchaseLink edition={name} to={purchaseUrl} label={action} className={styles.editionAction} />
      <div className={styles.editionFeatures}>
        <p>{includes}</p>
        <ul>
          {features.map(feature => (
            <li key={feature}><span aria-hidden="true" className={styles.checkmark}>✓</span><span>{feature}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
