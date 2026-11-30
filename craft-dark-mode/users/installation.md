---
sidebar_position: 2
title: Installation & Updates
description: Requirements and instructions for installing, updating, disabling, and removing darkMode for Craft CMS 5.
slug: /setup/installation
---

import CompactJumpCards from '@site/src/components/docs/CompactJumpCards';
import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import { Badge } from '@site/src/components/utils';
import { VerticalStepWrapper, StepMarkdown } from '@site/src/components/docs';
import Icons from '@site/static/icons/cards';
import { CraftPluginActions, CraftUpdates, PluginStoreSearch, PluginStoreInstall } from '@site/craft-freeform/setup/PluginStoreIllustrations';
import styles from '@site/craft-freeform/setup/installing-updating.module.css';

export const darkMode = { name: 'darkMode', icon: '/logos/icons/dark-mode.svg' };

export const RecommendedMethod = ({ children }) => (
  <span className={styles.recommendedTab}>
    {children} <Badge type="recommended" text="Recommended" />
  </span>
);

<div className={styles.setupCards}>
  <CompactJumpCards
    label="Install and update"
    themeIcons
    items={[
      { label: 'Install', to: '#installation', icon: `/icons/cards/${Icons.BoxIcon}.svg`, highlighted: true },
      { label: 'Update', to: '#updating', icon: `/icons/cards/${Icons.UpdateArrowsIcon}.svg`, highlighted: true },
    ]}
  />
  <p className={styles.setupCardsLabel}>More setup topics</p>
  <CompactJumpCards
    label="More setup topics"
    themeIcons
    items={[
      { label: 'Requirements', to: '#requirements', icon: `/icons/cards/${Icons.ClipboardIcon}.svg` },
      { label: 'Disable', to: '#disabling', icon: `/icons/cards/${Icons.StopIcon}.svg` },
      { label: 'Uninstall', to: '#uninstalling', icon: `/icons/cards/${Icons.ExportIcon}.svg` },
    ]}
  />
</div>

## Requirements

- **Craft CMS 5.9 or later within 5.x**
- **PHP 8.2 or later within PHP 8.x**

See [Craft 5’s system requirements](https://craftcms.com/docs/5.x/requirements.html) for database and browser support. darkMode is free and open source.

## Installation

<Tabs>
  <TabItem value="install-cli" label={<RecommendedMethod>Composer</RecommendedMethod>} default>
    Use Composer to add darkMode to your Craft project.

    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open your Craft project">
        ```bash
        cd /path/to/project
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Get darkMode">
        ```bash
        composer require solspace/craft-dark-mode -w
        ```

        <details className="doc-compact-disclosure">
          <summary>Get a specific version</summary>

          Add the version to the package name.

          ```bash
          composer require solspace/craft-dark-mode:1.0.3 -w
          ```
        </details>
      </StepMarkdown>
      <StepMarkdown stepTitle="Install darkMode">
        ```bash
        php craft plugin/install darkmode
        ```
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
  <TabItem value="install-cp" label="Control Panel">
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Find darkMode">
        Open the **Plugin Store** in your Craft control panel and search for **darkMode** by Solspace.

        <PluginStoreSearch plugin={darkMode} />
      </StepMarkdown>
      <StepMarkdown stepTitle="Install darkMode">
        Open darkMode’s listing and click **Install**.

        <PluginStoreInstall plugin={darkMode} />
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
</Tabs>

Once installed, click the appearance icon beside your account avatar to [choose Auto, Light, or Dark](index.md#choose-your-appearance).

## Updating

Use Craft’s updater, Composer, or the control panel. darkMode has no content tables or database migrations.

<Tabs>
  <TabItem value="update-cli" label={<RecommendedMethod>Craft Update</RecommendedMethod>} default>
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open your Craft project">
        ```bash
        cd /path/to/project
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Check for updates">
        ```bash
        php craft update
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Update darkMode">
        ```bash
        php craft update darkmode
        ```

        <details className="doc-compact-disclosure">
          <summary>Update to a specific version</summary>

          Add the desired version after the plugin handle.

          ```bash
          php craft update darkmode:1.0.3
          ```
        </details>
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
  <TabItem value="update-composer" label="Composer">
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open your Craft project">
        ```bash
        cd /path/to/project
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Update the darkMode package">
        ```bash
        composer update solspace/craft-dark-mode --with-dependencies
        ```

        <details className="doc-compact-disclosure">
          <summary>Change which versions Composer can install</summary>

          In `composer.json`, set the `solspace/craft-dark-mode` constraint to `^1.0.0` to allow updates within 1.x, or enter an exact version to pin it.
        </details>
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
  <TabItem value="update-cp" label="Control Panel">
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Check for updates">
        Open **Utilities → Updates** and review the release notes for darkMode.

        <CraftUpdates plugin={darkMode} dark />
      </StepMarkdown>
      <StepMarkdown stepTitle="Run the update">
        Click **Update** for darkMode and follow Craft’s prompts.
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
</Tabs>

Check your team’s main screens after updating darkMode or another plugin. See [Plugin Compatibility](compatibility.md) for the versions reviewed.

## Disable darkMode {#disabling}

Disable darkMode to temporarily turn it off for everyone. To change only your own appearance, [choose Light](index.md#choose-your-appearance).

<Tabs>
  <TabItem value="disable-cli" label={<RecommendedMethod>Command Line</RecommendedMethod>} default>
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open your Craft project">
        ```bash
        cd /path/to/project
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Disable darkMode">
        ```bash
        php craft plugin/disable darkmode
        ```
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
  <TabItem value="disable-cp" label="Control Panel">
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open the Plugins settings">
        Go to **Settings → Plugins**.
      </StepMarkdown>
      <StepMarkdown stepTitle="Disable darkMode">
        Open the gear menu next to **darkMode** and choose **Disable**.

        <CraftPluginActions plugin={darkMode} action="Disable" dark />
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
</Tabs>

To turn it back on, choose **Enable** from the same menu or run `php craft plugin/enable darkmode`.

## Uninstall darkMode {#uninstalling}

Uninstalling darkMode returns Craft to its default appearance and preserves your site’s content.

<Tabs>
  <TabItem value="uninstall-cli" label={<RecommendedMethod>Command Line</RecommendedMethod>} default>
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Open your Craft project">
        ```bash
        cd /path/to/project
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Uninstall darkMode">
        ```bash
        php craft plugin/uninstall darkmode
        ```
      </StepMarkdown>
      <StepMarkdown stepTitle="Remove the package">
        ```bash
        composer remove solspace/craft-dark-mode
        ```
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
  <TabItem value="uninstall-cp" label="Control Panel">
    <VerticalStepWrapper>
      <StepMarkdown stepTitle="Uninstall darkMode">
        Go to **Settings → Plugins**, open the gear menu next to **darkMode**, and choose **Uninstall**.

        <CraftPluginActions plugin={darkMode} action="Uninstall" dark />
      </StepMarkdown>
      <StepMarkdown stepTitle="Remove the package">
        From your Craft project directory, run:

        ```bash
        composer remove solspace/craft-dark-mode
        ```
      </StepMarkdown>
    </VerticalStepWrapper>
  </TabItem>
</Tabs>

To reinstall, follow the [installation steps](#installation). For help, contact [Solspace Support](https://docs.solspace.com/support/).
