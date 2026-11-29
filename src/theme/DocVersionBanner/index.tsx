import React, { type ComponentType } from 'react';
import clsx from 'clsx';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import Translate from '@docusaurus/Translate';
import {
  useActiveDocContext,
  useActivePluginAndVersion,
  useDocVersionSuggestions,
  type GlobalVersion,
} from '@docusaurus/plugin-content-docs/client';
import { ThemeClassNames } from '@docusaurus/theme-common';
import type { Props } from '@theme/DocVersionBanner';
import type { VersionBanner } from '@docusaurus/plugin-content-docs';
import {
  useDocsPreferredVersion,
} from '@docusaurus/plugin-content-docs/client';
import styles from './styles.module.css';

type BannerLabelComponentProps = {
  siteTitle: string;
  versionLabel: string;
  productName: string;
};

function getCurrentProductName(currentPath: string): string {
  // Extract product name from the URL. For example:
  // - /craft/freeform -> Freeform
  // - /expressionengine/calendar -> Calendar
  const segments = currentPath.split('/').filter(Boolean);
  if (segments.length > 1) {
    return segments[1].charAt(0).toUpperCase() + segments[1].slice(1);
  }

  return 'Product';
}

function UnreleasedVersionLabel({
  siteTitle,
  versionLabel,
  productName,
}: BannerLabelComponentProps) {
  return (
    <Translate
      id="theme.docs.versions.unreleasedVersionLabel"
      description="The label used to tell the user that they're browsing an unreleased doc version"
      values={{
        siteTitle,
        versionLabel: <b>{versionLabel}</b>,
        productName,
      }}
    >
      {
        'This is unreleased documentation for {siteTitle} {versionLabel} version of {productName}.'
      }
    </Translate>
  );
}

function UnmaintainedVersionLabel({
  versionLabel,
  productName,
}: BannerLabelComponentProps) {
  return (
    <Translate
      id="theme.docs.versions.unmaintainedVersionLabel"
      description="The label used to tell the user that they're browsing an unmaintained doc version"
      values={{
        versionLabel: <b className={styles.versionPill}>{versionLabel}</b>,
        productName,
      }}
    >
      {
        'You’re viewing {productName} {versionLabel} docs.'
      }
    </Translate>
  );
}

const BannerLabelComponents: {
  [banner in VersionBanner]: ComponentType<BannerLabelComponentProps>;
} = {
  unreleased: UnreleasedVersionLabel,
  unmaintained: UnmaintainedVersionLabel,
};

function LatestVersionSuggestionLabel({
  versionLabel,
}: {
  versionLabel: string;
}) {
  return (
    <span className={styles.action}>
      <span>
        <Translate
          id="theme.docs.versions.latestVersionSuggestionLabel"
          description="The label used to tell the user to check the latest version"
          values={{ versionLabel: <b className={styles.versionPill}>{versionLabel}</b> }}
        >
          {'Switch to latest {versionLabel}'}
        </Translate>
      </span>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 10h12m-5-5 5 5-5 5" />
      </svg>
    </span>
  );
}

function DocVersionBannerEnabled({
  banner,
  className,
  pluginId,
  versionLabel,
}: Props & {
  banner: VersionBanner;
  pluginId: string;
  versionLabel: string;
}): React.JSX.Element | null {
  const {
    siteConfig: { title: siteTitle },
  } = useDocusaurusContext();
  const { activeDoc } = useActiveDocContext(pluginId);

  const getVersionMainDoc = (version: GlobalVersion) =>
    version.docs.find((doc) => doc.id === version.mainDocId)!;

  const { savePreferredVersionName } = useDocsPreferredVersion(pluginId);

  const { latestDocSuggestion, latestVersionSuggestion } =
    useDocVersionSuggestions(pluginId);

  const latestVersionSuggestedDoc =
    latestDocSuggestion ?? getVersionMainDoc(latestVersionSuggestion);

  const { pathname } = useLocation();
  const productName = getCurrentProductName(pathname);
  const BannerLabel = BannerLabelComponents[banner];

  if (!activeDoc) {
    return null;
  }

  return (
    <Link
      to={latestVersionSuggestedDoc.path}
      onClick={() => savePreferredVersionName(latestVersionSuggestion.name)}
      className={clsx(className, ThemeClassNames.docs.docVersionBanner, styles.banner)}
    >
      <span className={styles.message}>
        <svg className={styles.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>
          <BannerLabel
            siteTitle={siteTitle}
            versionLabel={versionLabel}
            productName={productName}
          />
        </span>
      </span>{' '}
      <LatestVersionSuggestionLabel versionLabel={latestVersionSuggestion.label} />
    </Link>
  );
}

export default function DocVersionBanner({
  className,
}: Props): React.JSX.Element | null {
  const context = useActivePluginAndVersion();
  const version = context?.activeVersion;
  if (!context || !version || version.isLast) {
    return null;
  }

  const { pluginId, pluginData } = context.activePlugin;
  const versionIndex = pluginData.versions.findIndex(({ name }) => name === version.name);
  const latestIndex = pluginData.versions.findIndex(({ isLast }) => isLast);
  const banner = versionIndex < latestIndex ? 'unreleased' : 'unmaintained';

  return (
    <DocVersionBannerEnabled
      banner={banner}
      className={className}
      pluginId={pluginId}
      versionLabel={version.label}
    />
  );
}
