import { createContext, useContext, useId, useRef, useState, type ReactNode } from 'react';
import Link from '@docusaurus/Link';
import { useCurrentSidebarSiblings, useDocsVersion } from '@docusaurus/plugin-content-docs/client';
import SelectPicker from '@site/src/components/forms/SelectPicker';
import { getSearchExpression } from '@site/src/utils/searchExpression';
import { ReleaseDate, ReleaseImage, type ReleaseDetails } from './ReleaseStory';
import styles from './releases.module.css';

const releasesPerPage = 8;
const sortChoices = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

type Post = {
  label: string;
  href: string;
  description: string;
  details: ReleaseDetails;
};

function highlightMatch(text: string, expression?: RegExp) {
  if (!expression) return text;

  return text.split(expression).map((part, index) => (
    index % 2 === 0 ? part : <mark key={index} className={styles.searchMatch}>{part}</mark>
  ));
}

function ReleaseCard({ post, featured = false, match }: { post: Post; featured?: boolean; match?: RegExp }) {
  const { label, href, description, details } = post;
  const Heading = featured ? 'h2' : 'h3';

  return (
    <Link to={href} className={featured ? `${styles.cardLink} ${styles.latestCard}` : styles.cardLink}>
      {featured && <span className={styles.latestLabel}>Latest release</span>}
      {!featured && <ReleaseImage details={details} decorative />}
      <div className={styles.cardBody}>
        <div className={styles.cardCopy}>
          <div className={styles.byline}>
            <span>{highlightMatch(label, match)}</span>
            <ReleaseDate date={details.date} />
          </div>
          <Heading className={styles.cardTitle}>{highlightMatch(details.headline ?? label, match)}</Heading>
          <p>{highlightMatch(description, match)}</p>
        </div>
        {featured ? (
          <span className={styles.releaseAction}>Read the release <span className={styles.chevron} aria-hidden="true" /></span>
        ) : (
          <span className={styles.rowChevron} aria-hidden="true" />
        )}
      </div>
      {featured && <ReleaseImage details={details} eager decorative />}
    </Link>
  );
}

function useArchiveModel() {
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [oldestFirst, setOldestFirst] = useState(false);
  const [page, setPage] = useState(1);
  const sidebarItems = useCurrentSidebarSiblings();
  const { docs } = useDocsVersion();
  const posts = sidebarItems.flatMap((item): Post[] => {
    if (item.type !== 'link' || !item.docId || item.unlisted) {
      return [];
    }

    return [{
      label: item.label,
      href: item.href,
      description: docs[item.docId].description,
      details: item.customProps ?? {},
    }];
  });
  const years = [...new Set(posts.flatMap(({ details }) => details.date ? [details.date.slice(0, 4)] : []))];
  const query = search.trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  const matches = posts.filter(({ label, description, details }) =>
    (!year || details.date?.startsWith(year)) &&
    terms.every((term) => [label, details.headline, description].some((text) => text?.toLowerCase().includes(term))),
  );
  const results = oldestFirst ? matches.reverse() : matches;
  const showLatest = !query && !year && !oldestFirst;

  return { search, setSearch, year, setYear, years, oldestFirst, setOldestFirst, page, setPage, results, showLatest, query };
}

const ArchiveContext = createContext<ReturnType<typeof useArchiveModel> | null>(null);

export function ReleaseArchiveProvider({ children }: { children: ReactNode }) {
  return <ArchiveContext.Provider value={useArchiveModel()}>{children}</ArchiveContext.Provider>;
}

function useReleaseArchive() {
  const archive = useContext(ArchiveContext);
  if (!archive) {
    throw new Error('The release archive requires ReleaseArchiveProvider.');
  }
  return archive;
}

export function ReleaseFilters({ showHeading = true }: { showHeading?: boolean }) {
  const { search, setSearch, year, setYear, years, oldestFirst, setOldestFirst, setPage, results } = useReleaseArchive();
  const yearId = useId();
  const sortId = useId();

  return (
    <section className={styles.filters} aria-label="Filter releases">
      {showHeading && <h2>Filter releases</h2>}
      <label className={styles.field}>
        Search
        <input type="search" value={search} placeholder="Feature or version" onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }} />
      </label>
      <div className={styles.field}>
        <label htmlFor={yearId}>Release year</label>
        <SelectPicker
          id={yearId}
          label="Release year"
          choices={[{ value: '', label: 'All years' }, ...years.map((value) => ({ value, label: value }))]}
          value={year}
          onChange={(value) => {
            setYear(value);
            setPage(1);
          }}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor={sortId}>Sort by</label>
        <SelectPicker
          id={sortId}
          label="Sort by"
          choices={sortChoices}
          value={oldestFirst ? 'oldest' : 'newest'}
          onChange={(value) => {
            setOldestFirst(value === 'oldest');
            setPage(1);
          }}
        />
      </div>
      <div className={styles.filterFooter}>
        <p className={styles.count} role="status">{results.length} {results.length === 1 ? 'release' : 'releases'}</p>
        <Link to="../setup/changelog/" className={styles.changelogLink}>
          View full changelog <span className={styles.chevron} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export default function ReleaseArchive({
  introduction = 'See what shipped in the latest Freeform release for Craft CMS. Browse the release archive for demos, code examples, and links to setup guides. Search by feature or version, or filter by year.',
}: { introduction?: string }) {
  const { results, showLatest, query, page, setPage } = useReleaseArchive();
  const releaseHeading = useRef<HTMLHeadingElement>(null);
  const latest = showLatest ? results[0] : undefined;
  const releases = latest ? results.slice(1) : results;
  const pageCount = Math.ceil(releases.length / releasesPerPage);
  const pageStart = (page - 1) * releasesPerPage;
  const pageReleases = releases.slice(pageStart, pageStart + releasesPerPage);
  const match = query ? getSearchExpression(query) : undefined;

  function changePage(nextPage: number) {
    if (nextPage === page) return;

    setPage(nextPage);
    requestAnimationFrame(() => releaseHeading.current?.focus());
  }

  return (
    <div className={styles.archive}>
      <header className={styles.archiveHeader}>
        <h1>What’s New</h1>
        <p>{introduction}</p>
      </header>
      <details className={styles.mobileFilters}>
        <summary>
          Filter releases <span className={styles.chevron} aria-hidden="true" />
        </summary>
        <ReleaseFilters showHeading={false} />
      </details>
      {latest && page === 1 && <ReleaseCard post={latest} featured />}
      {(releases.length > 0 || !latest) && (
        <section className={styles.feedRegion} aria-labelledby="release-archive-heading">
          <h2 id="release-archive-heading" tabIndex={-1} ref={releaseHeading}>{latest ? 'Earlier releases' : 'Release archive'}</h2>
          {pageReleases.length > 0 ? (
            <ol className={styles.feed}>
              {pageReleases.map((post) => (
                <li key={post.href} className={styles.card}><ReleaseCard post={post} match={match} /></li>
              ))}
            </ol>
          ) : (
            <p className={styles.empty}>No releases match. Try another search or year.</p>
          )}
          {pageCount > 1 && (
            <nav className={styles.releasePagination} aria-label="Release pages">
              <button className={styles.paginationDirection} type="button" aria-label="Previous page" disabled={page === 1} onClick={() => changePage(page - 1)}>
                <span className={styles.chevron} aria-hidden="true" />
                <span>Previous</span>
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  type="button"
                  aria-label={`Page ${number}`}
                  aria-current={page === number ? 'page' : undefined}
                  onClick={() => changePage(number)}
                >
                  {number}
                </button>
              ))}
              <button className={styles.paginationDirection} type="button" aria-label="Next page" disabled={page === pageCount} onClick={() => changePage(page + 1)}>
                <span>Next</span>
                <span className={styles.chevron} aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
      )}
    </div>
  );
}
