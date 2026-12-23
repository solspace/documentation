import React from 'react';
import Link from '@docusaurus/Link';
import styles from './VersionRequirements.module.css';

type VersionTrack = {
  craft: 'Craft 4' | 'Craft 5';
  php: string;
  ranges: { minors: number; requirement: string | null; cutoff?: string }[];
};

const freeformTracks: VersionTrack[] = [
  {
    craft: 'Craft 5',
    php: 'PHP 8.2+',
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
    ranges: [
      { minors: 14, requirement: '4.0+' },
      { minors: 5, requirement: '4.17+', cutoff: 'Ends at 5.18.x' },
      { minors: 1, requirement: null },
    ],
  },
];

export default function VersionRequirements({
  plugin = 'Freeform',
  major = 5,
  tracks = freeformTracks,
}: {
  plugin?: string;
  major?: number;
  tracks?: VersionTrack[];
}) {
  const minorCount = tracks[0].ranges.reduce((total, range) => total + range.minors, 0);

  return (
    <div className={styles.panel}>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label={`${plugin} compatibility timeline`}>
        <table
          className={styles.timeline}
          aria-label={`Craft versions allowed by Composer for each ${plugin} minor release`}
          style={{ minWidth: `${6.25 + minorCount * 2.55}rem` }}
        >
          <colgroup>
            <col className={styles.trackLabel} />
            <col span={minorCount} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">{plugin}</th>
              {Array.from({ length: minorCount }, (_, minor) => (
                <th key={minor} scope="col">{major}.{minor}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tracks.map(({ craft, php, ranges }) => (
              <tr key={craft} className={craft === 'Craft 5' ? styles.craft5 : styles.craft4}>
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
