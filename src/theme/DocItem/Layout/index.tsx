import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { useWindowSize } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import DocItemPaginator from '@theme/DocItem/Paginator';
import DocVersionBadge from '@theme/DocVersionBadge';
import DocItemFooter from '@theme/DocItem/Footer';
import DocItemTOCMobile from '@theme/DocItem/TOC/Mobile';
import DocItemTOCDesktop from '@theme/DocItem/TOC/Desktop';
import DocItemContent from '@theme/DocItem/Content';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import ContentVisibility from '@theme/ContentVisibility';
import type { Props } from '@theme/DocItem/Layout';
import { DeveloperSupport } from '@site/src/components/layout/Footer';
import { ReleaseArchiveProvider, ReleaseFilters } from '@site/craft-freeform/whats-new/ReleaseArchive';
import styles from './styles.module.css';

export default function DocItemLayout(props: Props): ReactNode {
  const { frontMatter } = useDoc();

  if ('release_archive' in frontMatter && frontMatter.release_archive === true) {
    return (
      <ReleaseArchiveProvider>
        <DocPage {...props} showReleaseFilters />
      </ReleaseArchiveProvider>
    );
  }

  return <DocPage {...props} />;
}

function DocPage({ children, showReleaseFilters = false }: Props & { showReleaseFilters?: boolean }): ReactNode {
  const { frontMatter, metadata, toc } = useDoc();
  const windowSize = useWindowSize();
  const showDocResources = !showReleaseFilters && !frontMatter.hide_table_of_contents;
  const useRightColumn = showReleaseFilters || showDocResources;
  const showTOC = showDocResources && toc.length > 0;
  const hideDeveloperSupport = 'hide_developer_support' in frontMatter && frontMatter.hide_developer_support === true;
  const showDeveloperSupport = showDocResources && !hideDeveloperSupport;
  const showDesktopRail = windowSize !== 'mobile' && (showReleaseFilters || showTOC || showDeveloperSupport);

  return (
    <div className="row">
      <div className={clsx('col', useRightColumn && styles.docItemCol)}>
        <ContentVisibility metadata={metadata} />
        <div className={styles.docItemContainer}>
          <article>
            <DocBreadcrumbs />
            <DocVersionBadge />
            {showTOC && <DocItemTOCMobile />}
            <DocItemContent>{children}</DocItemContent>
            <DocItemFooter />
          </article>
          <DocItemPaginator />
        </div>
      </div>
      {showDesktopRail && (
        <aside className="col col--3" aria-label={showReleaseFilters ? 'Release filters' : 'Page resources'}>
          <div className={clsx(styles.rightRail, showReleaseFilters && styles.releaseRail, 'thin-scrollbar')}>
            {showReleaseFilters && <ReleaseFilters />}
            {showTOC && <DocItemTOCDesktop />}
            {showDeveloperSupport && <DeveloperSupport />}
          </div>
        </aside>
      )}
    </div>
  );
}
