import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './PluginStoreIllustrations.module.css';

const tiles = ['lilac', 'mint', 'coral', 'gold', 'aqua'] as const;

type Plugin = { name: string; icon: string };
type PluginScreen = { plugin?: Plugin; dark?: boolean };

const freeform = { name: 'Freeform', icon: '/icons/plugins/solspace-craft-freeform.svg' };

function PluginStoreBrowse({ plugin, category }: { plugin: Plugin; category?: string }) {
  const craftIcon = useBaseUrl('/icons/plugins/craftcms-cms.svg');
  const pluginIcon = useBaseUrl(plugin.icon);
  const title = category ?? `Search results for “${plugin.name}”`;

  return (
    <figure className={styles.store} role="img" aria-label={`Illustration of the Craft Plugin Store with the ${plugin.name} listing highlighted under ${title}.`}>
      <div className={styles.header} aria-hidden="true">
        <img src={craftIcon} alt="" />
        <span>Craft CMS</span>
      </div>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.sidebar}>
          <span>Plugin Store</span>
          <strong>{category ?? 'Search'}</strong>
          <i />
          <i />
        </div>
        <div className={styles.category}>
          <div className={styles.title}>{title}</div>
          <div className={styles.tiles} data-search={!category || undefined}>
            <div className={styles.featuredPlugin}>
              <img src={pluginIcon} alt="" />
              <div><strong>{plugin.name}</strong><span>Solspace</span></div>
            </div>
            {category && tiles.map(color => (
              <div key={color} className={styles.placeholder}>
                <span className={styles[color]} />
                <div><i /><i /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

export function PluginStoreForms() {
  return <PluginStoreBrowse plugin={freeform} category="Forms" />;
}

export function PluginStoreSearch({ plugin }: { plugin: Plugin }) {
  return <PluginStoreBrowse plugin={plugin} />;
}

export function PluginStoreInstall({ plugin }: { plugin: Plugin }) {
  const pluginIcon = useBaseUrl(plugin.icon);

  return (
    <figure className={styles.store} role="img" aria-label={`Illustration of ${plugin.name}’s Craft Plugin Store listing with the Install button.`}>
      <div className={styles.header} aria-hidden="true">
        <img src={pluginIcon} alt="" />
        <span>{plugin.name}</span>
        <span className={styles.activeTab}>Overview</span>
      </div>
      <div className={styles.category} aria-hidden="true">
        <div className={styles.updateCard}>
          <div className={styles.updateHeader}>
            <img src={pluginIcon} alt="" />
            <div><strong>{plugin.name}</strong><div className={styles.developer}>Solspace</div></div>
            <span className={`${styles.updateButton} ${styles.storeInstallButton}`}>Install</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

const editions = [
  { name: 'Express', rows: 3, trial: false },
  { name: 'Lite', rows: 4, trial: true },
  { name: 'Pro', rows: 5, trial: true },
];

export function PluginStoreEditions({ expressInstalled = false }: { expressInstalled?: boolean }) {
  const freeformIcon = useBaseUrl('/icons/plugins/solspace-craft-freeform.svg');
  const description = expressInstalled
    ? 'Illustration of Freeform’s Editions tab in the Plugin Store. Express is installed, and Lite and Pro have Try buttons.'
    : 'Illustration of Freeform’s Editions tab with Install for Express and Try for Lite and Pro.';

  return (
    <figure className={styles.store} role="img" aria-label={description}>
      <div className={styles.header} aria-hidden="true">
        <img src={freeformIcon} alt="" />
        <span>Freeform</span>
        <span className={styles.activeTab}>Editions</span>
      </div>
      <div className={styles.editions} aria-hidden="true">
        {editions.map(({ name, rows, trial }) => (
          <div className={styles.edition} key={name}>
            <strong>{name}</strong>
            <div className={styles.featureRows}>
              {Array.from({ length: rows }, (_, index) => <i key={index} />)}
            </div>
            <div className={styles.editionActions}>
              {trial && <span className={styles.priceButton}><i /></span>}
              {trial ? <span className={styles.trialButton}>Try</span> : (
                <span className={expressInstalled ? styles.installedStatus : styles.installButton}>
                  {expressInstalled ? 'Installed' : 'Install'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function CraftEditionBadge() {
  const craftIcon = useBaseUrl('/icons/plugins/craftcms-cms.svg');
  const freeformIcon = useBaseUrl('/icons/plugins/solspace-craft-freeform.svg');

  return (
    <figure className={styles.store} role="img" aria-label="Illustration of Craft’s Settings → Plugins screen with Freeform’s Express edition badge highlighted.">
      <div className={styles.header} aria-hidden="true">
        <img src={craftIcon} alt="" />
        <span>Craft CMS</span>
      </div>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.sidebar}>
          <span>Settings</span>
          <strong>Plugins</strong>
          <i />
          <i />
        </div>
        <div className={styles.category}>
          <div className={styles.title}>Plugins</div>
          <div className={styles.updateCard}>
            <div className={styles.updateHeader}>
              <img src={freeformIcon} alt="" />
              <strong>Freeform</strong>
              <span className={styles.editionBadge}>Express</span>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

export function CraftUpdates({ plugin = freeform, dark }: PluginScreen) {
  const craftIcon = useBaseUrl('/icons/plugins/craftcms-cms.svg');
  const pluginIcon = useBaseUrl(plugin.icon);

  return (
    <figure className={styles.store} data-appearance={dark ? 'dark' : undefined} role="img" aria-label={`Illustration of Craft’s Utilities → Updates screen with the ${plugin.name} changelog and the Update button.`}>
      <div className={styles.header} aria-hidden="true">
        <img src={craftIcon} alt="" />
        <span>Craft CMS</span>
      </div>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.sidebar}>
          <span>Utilities</span>
          <strong>Updates</strong>
          <i />
          <i />
        </div>
        <div className={styles.category}>
          <div className={styles.title}>Updates</div>
          <div className={styles.updateCard}>
            <div className={styles.updateHeader}>
              <img src={pluginIcon} alt="" />
              <strong>{plugin.name}</strong>
              <span className={styles.updateButton}>Update</span>
            </div>
            <div className={styles.release}>
              <div className={styles.releaseHeading}>
                <span className={styles.releaseChevron} />
                <strong>Release notes</strong>
              </div>
              <div className={styles.featureRows}><i /><i /><i /></div>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

const pluginActions = ['Disable', 'Uninstall'] as const;

export function CraftPluginActions({ action, plugin = freeform, dark }: PluginScreen & { action: typeof pluginActions[number] }) {
  const craftIcon = useBaseUrl('/icons/plugins/craftcms-cms.svg');
  const pluginIcon = useBaseUrl(plugin.icon);
  const gearIcon = useBaseUrl('/icons/cards/cog-wheel.svg');

  return (
    <figure className={styles.store} data-appearance={dark ? 'dark' : undefined} role="img" aria-label={`Illustration of Craft’s Settings → Plugins screen with ${action} highlighted in ${plugin.name}’s gear menu.`}>
      <div className={styles.header} aria-hidden="true">
        <img src={craftIcon} alt="" />
        <span>Craft CMS</span>
      </div>
      <div className={styles.content} aria-hidden="true">
        <div className={styles.sidebar}>
          <span>Settings</span>
          <strong>Plugins</strong>
          <i />
          <i />
        </div>
        <div className={styles.category}>
          <div className={styles.title}>Plugins</div>
          <div className={styles.updateCard}>
            <div className={styles.updateHeader}>
              <img src={pluginIcon} alt="" />
              <strong>{plugin.name}</strong>
              <span className={styles.gear}><img src={gearIcon} alt="" /></span>
            </div>
            <div className={styles.pluginMenu}>
              {pluginActions.map(item => (
                <span key={item} className={item === action ? styles.activeAction : undefined}
                  data-danger={item === 'Uninstall' ? '' : undefined}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}
