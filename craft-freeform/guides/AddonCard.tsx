import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './addons.module.css';

export default function AddonCard({ icon, frameIcon, developer, compatibility, status, links, children }: {
  icon: string;
  frameIcon?: boolean;
  developer: string;
  compatibility: string;
  status?: string;
  links: { label: string; to: string }[];
  children: ReactNode;
}) {
  const logo = useBaseUrl(`/icons/plugins/${icon}`);

  return (
    <section className={styles.card}>
      <img className={styles.logo} data-framed={frameIcon || undefined} src={logo} width="48" height="48" alt="" />
      <div className={styles.copy}>
        {children}
      </div>
      <p className={styles.meta}>
        <span>{developer} <span className={styles.separator} aria-hidden="true">·</span> {compatibility}</span>
        {status && <span className={styles.status}>{status}</span>}
      </p>
      <div className={styles.links}>
        {links.map(({ label, to }) => (
          <Link key={to} to={to}>{label} <span aria-hidden="true">↗</span></Link>
        ))}
      </div>
    </section>
  );
}
