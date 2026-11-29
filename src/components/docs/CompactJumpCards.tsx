import React from 'react';
import Link from '@docusaurus/Link';
import styles from './CompactJumpCards.module.css';

type JumpCard = {
  label: string;
  to: string;
  icon: string;
  highlighted?: boolean;
  monochrome?: boolean;
  preserveIconColor?: boolean;
};

type Props = {
  label: string;
  items: readonly JumpCard[];
  compactLabels?: boolean;
  themeIcons?: boolean;
};

export default function CompactJumpCards({ label, items, compactLabels, themeIcons }: Props) {
  return (
    <nav className={styles.nav} aria-label={label}>
      <ul className={compactLabels ? `${styles.grid} ${styles.compactLabels}` : styles.grid}>
        {items.map(({ label, to, icon, highlighted, monochrome, preserveIconColor }) => (
          <li key={to}>
            <Link to={to} className={highlighted ? `${styles.card} ${styles.highlighted}` : styles.card}>
              {monochrome && themeIcons && !preserveIconColor ? (
                <span
                  aria-hidden="true"
                  className={styles.tintedIcon}
                  style={{ maskImage: `url("${icon}")` }}
                />
              ) : (
                <img
                  src={icon}
                  alt=""
                  width={24}
                  height={24}
                  className={monochrome ? styles.monochromeIcon : themeIcons && !preserveIconColor ? 'docs-card-icon' : undefined}
                />
              )}
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
