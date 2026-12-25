import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type {} from 'webpack-dev-server';

import allPlugins from './allPlugins.json';
import tailwind from './plugins/tailwind-config.cjs';
import docusaurusGithubRemoteContent from './plugins/docusaurus-github-remote-content';
import searchDescriptions from './plugins/search-descriptions';

import type { Options as IdealImageOptions } from '@docusaurus/plugin-ideal-image';

import PrismLight from './src/utils/prismLight';
import PrismDark from './src/utils/prismDark';

const config: Config = {
  future: {
    faster: true,
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
    },
  },
  title: 'Solspace',
  tagline: 'Clients need Solspace when websites are complex.',
  favicon: 'img/favicon.ico',
  trailingSlash: true,

  url: 'https://docs.solspace.com/',
  baseUrl: '/',

  staticDirectories: ['static'],

  organizationName: 'solspace',
  projectName: 'solspace-documentation',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'ignore',

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  themes: ['@docusaurus/theme-mermaid'],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarCollapsed: false,
          lastVersion: 'current',
          versions: {
            current: {
              label: '5.x',
              path: 'v5',
              badge: false,
            },
            v4: {
              label: '4.x',
              path: 'v4',
              badge: false,
            },
            v3: {
              label: '3.x',
              path: 'v3',
              badge: false,
            },
            v2: {
              label: '2.x',
              path: 'v2',
              badge: false,
            },
            v1: {
              label: '1.x',
              path: 'v1',
              badge: false,
            },
          },
          routeBasePath: '/craft/freeform',
          path: './craft-freeform',
          sidebarPath: './sidebars.ts',
          async sidebarItemsGenerator(args) {
            const sidebar = await args.defaultSidebarItemsGenerator(args);
            if (args.version.versionName !== 'current') {
              return sidebar;
            }

            const docsById = new Map(args.docs.map((doc) => [doc.id, doc]));
            const collator = new Intl.Collator('en', { sensitivity: 'base' });

            return sidebar.map((item) => {
              if (item.type !== 'category' || item.link?.type !== 'doc' || item.link.id !== 'integrations/index') {
                return item;
              }

              const { items } = item;
              // Keep explicitly positioned docs first, then sort by visible label.
              function getLabel(child: (typeof items)[number]) {
                if (child.type === 'doc') {
                  return child.label ?? docsById.get(child.id)?.title ?? child.id;
                }
                return 'label' in child ? child.label ?? '' : '';
              }

              function getPosition(child: (typeof items)[number]) {
                return child.type === 'doc'
                  ? docsById.get(child.id)?.sidebarPosition ?? Infinity
                  : Infinity;
              }

              return {
                ...item,
                items: [...items].sort((a, b) => {
                  const aPosition = getPosition(a);
                  const bPosition = getPosition(b);
                  return aPosition === bPosition
                    ? collator.compare(getLabel(a), getLabel(b))
                    : aPosition - bPosition;
                }),
              };
            });
          },
          admonitions: {
            keywords: ['youtube', 'guide'],
            extendDefaults: true,
          },
          editUrl: 'https://github.com/solspace/documentation/edit/main',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    searchDescriptions,
    () => ({
      name: 'support-ticket-routes',
      contentLoaded({ actions: { addRoute } }) {
        const component = '@site/src/components/support/SupportPage';
        // Keep the ticket form mounted when switching support levels.
        addRoute({
          path: '/support/',
          component,
          exact: false,
          routes: [
            { path: '/support/', component, exact: true },
            { path: '/support/priority/', component, exact: true },
          ],
        });
      },
    }),
    () => ({
      name: 'support-form-proxy',
      configureWebpack: () => ({
        devServer: {
          proxy: [
            {
              context: [
                '/freeform/tokens',
                '/freeform/api/forms/support',
                '/freeform/api/forms/customDevelopment',
                '/freeform/payments/stripe/payment-intents',
                '/freeform/payments/stripe/callback',
              ],
              target: 'https://support.solspace.com',
              changeOrigin: true,
            },
          ],
        },
      }),
    }),
    [
      docusaurusGithubRemoteContent,
      {
        contents: [
          {
            version: 5,
            saveDir: 'craft-freeform/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-freeform/refs/heads/v5/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Review the Freeform 5.x for Craft CMS changelog, including new features, improvements, bug fixes, and release notes.',
            },
          },
          {
            version: 4,
            saveDir: 'versioned_docs/version-v4/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-freeform/refs/heads/v4/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Review the Freeform 4.x for Craft CMS changelog, including new features, improvements, bug fixes, and release notes.',
            },
          },
          {
            version: 3,
            saveDir: 'versioned_docs/version-v3/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-freeform/v3/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Review the Freeform 3.x for Craft CMS changelog, including new features, improvements, bug fixes, and release notes.',
            },
          },
          {
            version: 2,
            saveDir: 'versioned_docs/version-v2/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-freeform/v2/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Review the Freeform 2.x for Craft CMS changelog, including new features, improvements, bug fixes, and release notes.',
            },
          },
          {
            version: 3,
            saveDir: 'ee-freeform/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/ee-freeform/v3/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Freeform 3.x for ExpressionEngine.',
            },
          },
          {
            version: 2,
            saveDir: 'ee-freeform_versioned_docs/version-v2/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/ee-freeform/v3/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Freeform 2.x for ExpressionEngine.',
            },
          },
          {
            version: 1,
            saveDir: 'ee-freeform_versioned_docs/version-v1/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/ee-freeform/v3/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Freeform 1.x for ExpressionEngine.',
            },
          },
          {
            version: 5,
            saveDir: 'craft-calendar/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-calendar/v5/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 2,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Calendar 5.x for Craft CMS.',
            },
          },
          {
            version: 4,
            saveDir: 'craft-calendar_versioned_docs/version-v4/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-calendar/v4/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 2,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Calendar 4.x for Craft CMS.',
            },
          },
          {
            version: 3,
            saveDir: 'craft-calendar_versioned_docs/version-v3/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-calendar/v3/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 3,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace Calendar 3.x for Craft CMS.',
            },
          },
          {
            version: 1,
            saveDir: 'craft-ai-assistant/setup',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-aiassistant/v1/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 5,
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace AI Assistant 1.x for Craft CMS.',
            },
          },
          {
            version: 1,
            saveDir: 'craft-dark-mode/users',
            file: 'changelog.mdx',
            url: 'https://raw.githubusercontent.com/solspace/craft-dark-mode/v1/CHANGELOG.md',
            meta: {
              title: 'Changelog',
              sidebar_label: 'Changelog',
              sidebar_position: 4,
              slug: '/setup/changelog',
              toc_max_heading_level: 2,
              description: 'Changelog for Solspace darkMode 1.x for Craft CMS.',
            },
          },
        ],
      },
    ],
    tailwind,
    [
      '@docusaurus/plugin-ideal-image',
      {
        quality: 90,
        max: 2040,
        min: 1200,
        steps: 2,
        disableInDev: false,
      } satisfies IdealImageOptions,
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'craft-calendar',
        path: 'craft-calendar',
        routeBasePath: '/craft/calendar',
        editUrl: 'https://github.com/solspace/documentation/edit/main',
        sidebarPath: './sidebars.ts',
        sidebarCollapsed: false,
        lastVersion: 'current',
        versions: {
          current: {
            label: '5.x',
            path: 'v5',
            badge: false,
          },
          v6: {
            label: '6.x',
            path: 'v6',
            banner: 'unreleased',
            badge: false,
          },
          v4: {
            label: '4.x',
            path: 'v4',
            badge: false,
          },
          v3: {
            label: '3.x',
            path: 'v3',
            badge: false,
          },
          v2: {
            label: '2.x',
            path: 'v2',
            badge: false,
          },
          v1: {
            label: '1.x',
            path: 'v1',
            badge: false,
          },
        },
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'craft-ai-assistant',
        path: 'craft-ai-assistant',
        routeBasePath: '/craft/ai-assistant',
        editUrl: 'https://github.com/solspace/documentation/edit/main',
        sidebarPath: './sidebars.ts',
        sidebarCollapsed: false,
        lastVersion: 'current',
        versions: {
          current: {
            label: '1.x',
            path: 'v1',
            badge: false,
          },
        },
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'craft-dark-mode',
        path: 'craft-dark-mode',
        routeBasePath: '/craft/dark-mode',
        editUrl: 'https://github.com/solspace/documentation/edit/main',
        sidebarPath: './sidebars.ts',
        sidebarCollapsed: false,
        lastVersion: 'current',
        versions: {
          current: {
            label: '1.x',
            path: 'v1',
            badge: false,
          },
        },
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ee-freeform',
        path: 'ee-freeform',
        routeBasePath: '/expressionengine/freeform',
        editUrl: 'https://github.com/solspace/documentation/edit/main',
        sidebarPath: './sidebars.ts',
        sidebarCollapsed: false,
        lastVersion: 'current',
        versions: {
          current: {
            label: '3.x',
            path: 'v3',
            badge: false,
          },
          v2: {
            label: '2.x',
            path: 'v2',
            badge: false,
          },
          v1: {
            label: '1.x',
            path: 'v1',
            badge: false,
          },
          classic: {
            label: 'Classic',
            path: 'classic',
            badge: false,
          },
        },
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ee-calendar',
        path: 'ee-calendar',
        routeBasePath: '/expressionengine/calendar',
        editUrl: 'https://github.com/solspace/documentation/edit/main',
        sidebarPath: './sidebars.ts',
        sidebarCollapsed: false,
        lastVersion: 'current',
        versions: {
          current: {
            label: '5.x',
            path: 'v5',
            badge: false,
          },
          v4: {
            label: '4.x',
            path: 'v4',
            badge: false,
          },
          v3: {
            label: '3.x',
            path: 'v3',
            badge: false,
          },
          v2: {
            label: '2.x',
            path: 'v2',
            badge: false,
          },
          v1: {
            label: '1.x',
            path: 'v1',
            badge: false,
          },
        },
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          {
            from: '/craft/freeform/v5/integrations/pardot/',
            to: '/craft/freeform/v5/integrations/salesforce-account-engagement-pardot/',
          },
          {
            from: '/craft/freeform/v5/guides/database-integrity/',
            to: '/craft/freeform/v5/configuration/console-commands/#repair-database-foreign-keys',
          },
          {
            from: '/craft/calendar/v6/templates/queries/events/',
            to: '/craft/calendar/v6/templates/events/queries/',
          },
          {
            from: '/craft/calendar/v6/templates/objects/occurrences/',
            to: '/craft/calendar/v6/templates/events/occurrences/',
          },
          {
            from: '/craft/calendar/v6/templates/queries/month/',
            to: '/craft/calendar/v6/templates/events/views/',
          },
          {
            from: '/craft/calendar/v6/templates/queries/export/',
            to: '/craft/calendar/v6/templates/events/export/',
          },
          {
            from: '/craft/calendar/v6/templates/booking-forms/',
            to: '/craft/calendar/v6/templates/bookings/forms/',
          },
          {
            from: '/craft/calendar/v6/templates/queries/bookings/',
            to: '/craft/calendar/v6/templates/bookings/queries/',
          },
          {
            from: '/craft/calendar/v6/templates/objects/booking/',
            to: '/craft/calendar/v6/templates/bookings/objects/',
          },
          {
            from: '/craft/calendar/v6/templates/queries/event/',
            to: '/craft/calendar/v6/templates/events/queries/#usage-in-templates',
          },
          {
            from: '/craft/calendar/v6/templates/objects/event/',
            to: '/craft/calendar/v6/templates/events/queries/#event-object',
          },
          {
            from: '/craft/calendar/v6/templates/objects/date/',
            to: '/craft/calendar/v6/templates/events/queries/#date-object',
          },
          {
            from: '/craft/calendar/v6/templates/objects/duration/',
            to: '/craft/calendar/v6/templates/events/queries/#duration-object',
          },
          {
            from: '/craft/calendar/v6/templates/queries/calendar/',
            to: '/craft/calendar/v6/templates/calendars/#find-one-calendar',
          },
          {
            from: '/craft/calendar/v6/templates/queries/calendars/',
            to: '/craft/calendar/v6/templates/calendars/#list-calendars',
          },
          {
            from: '/craft/calendar/v6/templates/objects/calendar/',
            to: '/craft/calendar/v6/templates/calendars/',
          },
          {
            from: '/craft/calendar/v6/headless/',
            to: '/craft/calendar/v6/graphql/',
          },
          {
            from: '/craft/calendar/v6/headless/graphql/',
            to: '/craft/calendar/v6/graphql/events/',
          },
          {
            from: '/craft/calendar/v6/headless/bookings-graphql/',
            to: '/craft/calendar/v6/graphql/bookings/',
          },
          {
            from: '/craft/calendar/v6/developer/mcp/',
            to: '/craft/calendar/v6/mcp/',
          },
          {
            from: [
              '/craft/calendar/v6/templates/queries/week/',
              '/craft/calendar/v6/templates/queries/day/',
              '/craft/calendar/v6/templates/queries/hour/',
            ],
            to: '/craft/calendar/v6/templates/events/views/#parameters',
          },
          {
            from: [
              '/craft/calendar/v6/templates/objects/month/',
              '/craft/calendar/v6/templates/objects/week/',
              '/craft/calendar/v6/templates/objects/day/',
              '/craft/calendar/v6/templates/objects/hour/',
            ],
            to: '/craft/calendar/v6/templates/events/views/#properties',
          },
        ],
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    algolia: {
      appId: '0I9DTHM8U8',
      apiKey: '1afd8c1e630cd7d71f6f892ddb47c697',
      indexName: 'solspace',
      replaceSearchResultPathname: {
        from: '/docs/',
        to: '/',
      },
      searchParameters: {},
      searchPagePath: 'search',
      insights: false,
    },

    image: 'img/social/solspace.jpg',

    navbar: {
      title: 'Solspace',
      logo: {
        alt: 'Solspace',
        src: 'logos/icons/solspace.png',
      },
      items: [
        {
          type: 'docsVersionDropdown',
          position: 'left',
        },
        {
          type: 'docsVersionDropdown',
          docsPluginId: 'craft-calendar',
          position: 'left',
        },
        {
          type: 'docsVersionDropdown',
          docsPluginId: 'craft-ai-assistant',
          position: 'left',
        },
        {
          type: 'docsVersionDropdown',
          docsPluginId: 'craft-dark-mode',
          position: 'left',
        },
        {
          type: 'docsVersionDropdown',
          docsPluginId: 'ee-freeform',
          position: 'left',
        },
        {
          type: 'docsVersionDropdown',
          docsPluginId: 'ee-calendar',
          position: 'left',
        },
        {
          type: 'custom-platformMark',
          position: 'left',
        },
        {
          type: 'custom-landingDocs',
          position: 'right',
        },
        {
          type: 'dropdown',
          position: 'right',
          label: 'Plugins',
          className: 'navbar-plugins',
          items: allPlugins.flatMap((platform) => [
            {
              label: platform.name,
              to: platform.slug,
              exact: true,
              className: 'navbar-platform',
            },
            ...platform.items.map((plugin) => ({
              label: plugin.name,
              to: plugin.latestVersionSlug,
              activeBasePath: plugin.slug,
              className: `navbar-plugin-link navbar-plugin-link--${plugin.slug.split('/').at(-1)}`,
            })),
          ]),
        },
        {
          to: '/support/',
          activeBasePath: '/support/',
          label: 'Support',
          className: 'navbar-support',
          position: 'right',
        },
        {
          type: 'custom-pluginStore',
          position: 'right',
        },
        {
          type: 'search',
          position: 'right',
          className: 'navbar-search-icon',
        },
        {
          type: 'custom-githubUrl',
          position: 'right',
        },
        {
          type: 'custom-mobileSideMenu',
        },
      ],
    },
    prism: {
      theme: PrismLight,
      darkTheme: PrismDark,
      additionalLanguages: [
        'markup-templating',
        'diff',
        'php',
        'yaml',
        'nginx',
        'json',
        'nix',
        'twig',
      ],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
