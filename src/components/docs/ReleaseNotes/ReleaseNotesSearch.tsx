import { Children, cloneElement, isValidElement, useId, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import Admonition from '@theme/Admonition';
import Heading from '@theme/Heading';
import fieldStyles from '@site/src/components/docs/FieldCards.module.css';
import SelectPicker from '@site/src/components/forms/SelectPicker';
import { getSearchExpression } from '@site/src/utils/searchExpression';
import UpgradeChangeTable, { UpgradeChangeLegend } from './UpgradeChangeTable';
import styles from './ReleaseNotesSearch.module.css';
import tableStyles from './UpgradeChangeTable.module.css';

type ContentElement = ReactElement<{ children?: ReactNode; id?: string; tabIndex?: number }>;
type NotesTable = ReactElement<{ children: ContentElement; headingId: string }, typeof ReleaseNotesTable>;

export function ReleaseNotesTable({ children, headingId }: NotesTable['props']) {
  return (
    <div className={`${tableStyles.reference} ${tableStyles.releaseNotes}`}>
      <UpgradeChangeTable headingId={headingId}>{children}</UpgradeChangeTable>
    </div>
  );
}

export function ReleaseNotesChecklist({
  children,
  headingId,
  title = 'Before deploying',
  type = 'warning',
}: {
  children: ReactNode;
  headingId?: string;
  title?: string;
  type?: 'warning' | 'danger';
}) {
  const fallbackId = useId();

  return (
    <aside className={styles.checklist} aria-labelledby={headingId ?? fallbackId}>
      <Admonition type={type}>
        {headingId
          ? <Heading as="h4" id={headingId}>{title}</Heading>
          : <h4 id={fallbackId}>{title}</h4>}
        {children}
      </Admonition>
    </aside>
  );
}

function textContent(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (isValidElement<{ children?: ReactNode }>(node)) return textContent(node.props.children);

  return Children.toArray(node).map((child) => isValidElement(child) || typeof child === 'string' || typeof child === 'number'
    ? textContent(child)
    : '').join('');
}

function highlight(node: ReactNode, expression: RegExp): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === 'string') {
      return child.split(expression).map((part, index) =>
        index % 2 ? <mark key={index} className={fieldStyles.searchMatch}>{part}</mark> : part,
      );
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children != null) {
      return cloneElement(child, {}, highlight(child.props.children, expression));
    }
    return child;
  });
}

function contentElements(node: ReactNode): ContentElement[] {
  return Children.toArray(node).filter(isValidElement<ContentElement['props']>);
}

type ReleaseVersion = {
  heading: ContentElement;
  alias?: ContentElement;
  checklist?: ContentElement;
  table: NotesTable;
  rows: { element: ContentElement; text: string }[];
};

type ReleaseSeries = {
  id: string;
  heading: ContentElement;
  checklist?: ContentElement;
  versions: ReleaseVersion[];
};

function indexSections(children: ReactNode): ReleaseSeries[] {
  const sections: ReleaseSeries[] = [];
  let series: ReleaseSeries | undefined;
  let heading: ContentElement | undefined;
  let alias: ContentElement | undefined;
  let checklist: ContentElement | undefined;

  for (const child of contentElements(children)) {
    const { id } = child.props;
    if (id && /^v\d+-\d+$/.test(id)) {
      series = { id, heading: child, versions: [] };
      sections.push(series);
      heading = undefined;
      alias = undefined;
      checklist = undefined;
    } else if (id && /^v\d+-\d+-\d+$/.test(id)) {
      heading = child;
      checklist = undefined;
    } else if (id === 'next-release') {
      alias = child;
    } else if (child.type === ReleaseNotesChecklist) {
      if (heading) checklist = child;
      else if (series) series.checklist = child;
    } else if (child.type === ReleaseNotesTable && series && heading) {
      // Keep the Markdown table header intact and filter the body rows.
      const table = child as NotesTable;
      const [, body] = contentElements(table.props.children.props.children);
      const context = [series.heading, heading].map(textContent).join(' ');
      const rows = contentElements(body.props.children).map((element) => ({
        element,
        text: `${context} ${contentElements(element.props.children).map(textContent).join(' ')}`.toLowerCase(),
      }));
      series.versions.push({ heading, alias, checklist, table, rows });
      alias = undefined;
    }
  }
  return sections;
}

export default function ReleaseNotesSearch({
  children,
  searchPlaceholder = 'Search by keyword or version',
}: {
  children: ReactNode;
  searchPlaceholder?: string;
}) {
  const sections = useMemo(() => indexSections(children), [children]);
  const [search, setSearch] = useState('');
  const [series, setSeries] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const seriesId = useId();
  const query = search.trim();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const expression = query ? getSearchExpression(query) : undefined;
  const active = Boolean(query || series);
  const results = sections
    .filter((section) => !series || section.id === series)
    .map((section) => ({
      ...section,
      versions: section.versions.map((version) => ({
        ...version,
        matches: version.rows.filter(({ text }) => terms.every((term) => text.includes(term))),
      })).filter(({ matches }) => matches.length),
    })).filter(({ versions }) => versions.length);
  const count = results
    .flatMap(({ versions }) => versions)
    .reduce((total, { matches }) => total + matches.length, 0);

  function renderTable(entry: ReleaseVersion & { matches: ReleaseVersion['rows'] }) {
    if (!expression) return entry.table;
    const table = entry.table.props.children;
    const [header, body] = contentElements(table.props.children);
    const rows = entry.matches.map(({ element }) => cloneElement(element, {}, highlight(element.props.children, expression)));
    return cloneElement(entry.table, {}, cloneElement(table, {}, header, cloneElement(body, {}, rows)));
  }

  return (
    <>
      <section className={`${styles.filters} docs-catalog-search`} aria-label="Filter release notes">
        <div className={styles.fields}>
          <label className={styles.field}>
            Search release notes
            <span className={`${fieldStyles.search} ${styles.search}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8" strokeWidth="1.4" />
                <path d="m21 21-4.3-4.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <input
                ref={searchInput}
                type="search"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </span>
          </label>
          <div className={styles.field}>
            <label htmlFor={seriesId}>Release series</label>
            <SelectPicker
              id={seriesId}
              label="Release series"
              choices={[
                { value: '', label: 'All releases' },
                ...sections.map(({ id, heading }) => ({ value: id, label: textContent(heading) })),
              ]}
              value={series}
              onChange={setSeries}
            />
          </div>
        </div>
        <div className={styles.footer}>
          <span role="status">{active
            ? `${count} matching ${count === 1 ? 'change' : 'changes'}`
            : `${count} changes`}</span>
          {active && <button type="button" onClick={() => {
            setSearch('');
            setSeries('');
            searchInput.current?.focus();
          }}>Clear filters</button>}
        </div>
      </section>
      {count > 0 && <UpgradeChangeLegend />}
      <div className={styles.results} data-filtered={active || undefined}>
        {!count && <p>No changes match. Try another search or release series.</p>}
        {results.map(({ id, heading, checklist, versions }) => (
          <section key={id} className={styles.releaseSeries} aria-labelledby={id}>
            <header className={styles.seriesHeader}>
              {expression ? highlight(heading, expression) : heading}
              {versions.length > 1 && (
                <details
                  className={styles.patchNav}
                  name={`${seriesId}-patch-jump`}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape' && event.currentTarget.open) {
                      event.preventDefault();
                      event.currentTarget.open = false;
                      event.currentTarget.querySelector('summary')?.focus();
                    }
                  }}
                >
                  <summary aria-label={`Jump to a version in ${textContent(heading)}`}>Jump to version</summary>
                  <nav aria-label={`Patch notes in ${textContent(heading)}`}>
                    <ul>
                      {versions.map(({ heading: patch }) => (
                        <li key={patch.props.id}>
                          <a
                            href={`#${patch.props.id}`}
                            onClick={(event) => {
                              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                                event.currentTarget.closest('details')?.removeAttribute('open');
                              }
                            }}
                          >
                            {textContent(patch)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </details>
              )}
            </header>
            {checklist}
            {versions.map((version) => {
              const patchHeading = cloneElement(version.heading, { tabIndex: -1 });
              return (
                <div key={version.heading.props.id} className={styles.releaseVersion}>
                  {version.alias}
                  {expression ? highlight(patchHeading, expression) : patchHeading}
                  {expression ? highlight(version.checklist, expression) : version.checklist}
                  {renderTable(version)}
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}
