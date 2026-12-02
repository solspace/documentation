import React from 'react';
import Link from '@docusaurus/Link';
import styles from './VersionRequirements.module.css';

const tracks = [
  {
    craft: 'Craft 5',
    php: 'PHP 8.2+',
    style: styles.craft5,
    ranges: [
      { minors: 1, requirement: null },
      { minors: 13, requirement: '5.0+' },
      { minors: 5, requirement: '5.9+' },
      { minors: 1, requirement: '5.12+' },
    ],
  },
  {
    craft: 'Craft 4',
    php: 'PHP 8.0.2+',
    style: styles.craft4,
    ranges: [
      { minors: 14, requirement: '4.0+' },
      { minors: 5, requirement: '4.17+', cutoff: 'Ends at 5.18.x' },
      { minors: 1, requirement: null },
    ],
  },
];

const minorCount = tracks[0].ranges.reduce((total, range) => total + range.minors, 0);

export default function VersionRequirements() {
  return (
    <div className={styles.panel}>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Freeform compatibility timeline">
        <table
          className={styles.timeline}
          aria-label="Craft versions allowed by Composer for each Freeform minor release"
          style={{ minWidth: `${6.25 + minorCount * 2.55}rem` }}
        >
          <colgroup>
            <col className={styles.trackLabel} />
            <col span={minorCount} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Freeform</th>
              {Array.from({ length: minorCount }, (_, minor) => (
                <th key={minor} scope="col">5.{minor}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tracks.map(({ craft, php, style, ranges }) => (
              <tr key={craft} className={style}>
                <th scope="row">{craft}<span>{php}</span></th>
                {ranges.map(({ minors, requirement, cutoff }) => (
                  <td key={requirement ?? 'unavailable'} colSpan={minors}>
                    {requirement ? (
                      <span className={cutoff ? `${styles.range} ${styles.cutoff}` : styles.range}>
                        {requirement}
                        {cutoff && <small>{cutoff}</small>}
                      </span>
                    ) : (
                      <span className={styles.unavailable} aria-label="Not allowed">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={styles.note}>
        Craft 4 has reached end of life.{' '}
        <Link to="#craft-4-composer-security-advisories">Composer security advisories</Link>
        {' '}may block installs or updates.
      </p>
    </div>
  );
}
