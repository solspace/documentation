import { Children, Fragment, isValidElement, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import SelectPicker from '@site/src/components/forms/SelectPicker';
import { getSearchExpression } from '@site/src/utils/searchExpression';
import fieldStyles from './FieldCards.module.css';
import styles from './ReleaseNotes/ReleaseNotesSearch.module.css';
import { highlight, textContent } from './searchableText';

type Release = {
  version: string;
  nodes: ReactNode[];
  date?: string;
  badge?: string;
  critical: boolean;
  security: boolean;
};

const releaseVersion = /^v?\d+\.\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/;
const commonSearchWords = new Set(['and', '&', 'the', 'a', 'an']);

function indexChangelog(children: ReactNode) {
  const intro: ReactNode[] = [];
  const releases: Release[] = [];
  let current: Release | undefined;
  let inSecuritySection = false;

  for (const node of Children.toArray(children)) {
    if (isValidElement<{ id?: string; children?: ReactNode }>(node) && node.props.id) {
      const heading = textContent(node).trim();
      if (releaseVersion.test(heading)) {
        const elements = Children.toArray(node.props.children);
        const date = elements.find((child) => isValidElement<{ date?: string }>(child) && child.props.date);
        const badge = elements.find((child) => isValidElement<{ type?: string }>(child) &&
          (child.props.type === 'critical' || child.props.type === 'security'));
        const badgeType = isValidElement<{ type?: string }>(badge) ? badge.props.type : undefined;
        current = {
          version: node.props.id,
          nodes: [],
          date: isValidElement<{ date?: string }>(date) ? date.props.date : undefined,
          badge: isValidElement<{ text?: string }>(badge) ? badge.props.text : undefined,
          critical: badgeType === 'critical',
          security: badgeType === 'security' || badgeType === 'critical',
        };
        releases.push(current);
      }
      inSecuritySection = heading.toLowerCase() === 'security';
    } else if (current && inSecuritySection && textContent(node).trim()) {
      current.security = true;
    }

    (current?.nodes ?? intro).push(node);
  }

  return {
    intro,
    releases: releases.map((release) => ({
      ...release,
      text: [release.date, release.badge, ...release.nodes.map(textContent)].join(' ').toLowerCase(),
    })),
  };
}

export default function ChangelogSearch({ children }: { children: ReactNode }) {
  const { intro, releases } = useMemo(() => indexChangelog(children), [children]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const filterId = useId();
  const query = search.trim();
  const words = query ? query.toLowerCase().split(/\s+/) : [];
  const keywords = words.filter((word) => !commonSearchWords.has(word));
  const terms = keywords.length ? keywords : words;
  const expression = terms.length ? getSearchExpression(terms.join(' ')) : undefined;
  const active = Boolean(query || filter);
  const results = releases.filter((release) => {
    if (filter === 'security' && !release.security) return false;
    if (filter === 'critical-security' && !release.critical) return false;
    return terms.every((term) => release.text.includes(term));
  });
  const count = results.length;

  return (
    <>
      {intro}
      <section className={`${styles.filters} ${styles.results} docs-catalog-search`} data-filtered={active || undefined} aria-label="Filter changelog">
        <div className={styles.fields}>
          <label className={styles.field}>
            Search changelog
            <span className={`${fieldStyles.search} ${styles.search}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8" strokeWidth="1.4" />
                <path d="m21 21-4.3-4.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <input
                ref={searchInput}
                type="search"
                placeholder="For example, Twig or 5.19.13"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </span>
          </label>
          <div className={styles.field}>
            <label htmlFor={filterId}>Release type</label>
            <SelectPicker
              id={filterId}
              label="Release type"
              value={filter}
              onChange={setFilter}
              choices={[
                { value: '', label: 'All releases' },
                { value: 'security', label: 'Security fixes' },
                { value: 'critical-security', label: 'Critical security fixes' },
              ]}
            />
          </div>
        </div>
        <div className={styles.footer}>
          <span role="status">
            {count === 0 ? 'No releases match.' : `${count}${active ? ' matching' : ''} ${count === 1 ? 'release' : 'releases'}`}
          </span>
          {active && <button type="button" onClick={() => {
            setSearch('');
            setFilter('');
            searchInput.current?.focus();
          }}>Clear filters</button>}
        </div>
      </section>
      {results.map(({ version, nodes }) => (
        <Fragment key={version}>
          {expression ? highlight(nodes, expression) : nodes}
        </Fragment>
      ))}
    </>
  );
}
