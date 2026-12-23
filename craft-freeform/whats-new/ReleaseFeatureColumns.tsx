import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './releases.module.css';

type ReleaseFeature = {
  title: string;
  description: string;
  href: string;
  icon: string;
  iconTone?: 'muted' | 'orange';
};

function FeatureColumn({ title, description, href, icon, iconTone }: ReleaseFeature) {
  const iconUrl = useBaseUrl(icon);

  return (
    <div>
      <h3 className={styles.featureColumnTitle}>
        {iconTone ? (
          <span className={styles.featureColumnIcon} aria-hidden="true" data-tone={iconTone} style={{ maskImage: `url("${iconUrl}")` }} />
        ) : (
          <img src={iconUrl} alt="" width={24} height={24} loading="lazy" />
        )}
        <Link to={href}>{title}</Link>
      </h3>
      <p>{description}</p>
    </div>
  );
}

export default function ReleaseFeatureColumns({ items }: { items: ReleaseFeature[] }) {
  return (
    <div className={styles.featureColumns}>
      <div className={styles.featureColumnGrid}>
        {items.map((item) => <FeatureColumn key={item.href} {...item} />)}
      </div>
    </div>
  );
}
