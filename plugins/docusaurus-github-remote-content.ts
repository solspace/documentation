import { join } from 'path';
import { writeFileSync, unlinkSync, existsSync } from 'fs';
import axios from 'axios';
import chalk from 'chalk';
import { Joi } from '@docusaurus/utils-validation';
import { LoadContext, Plugin } from '@docusaurus/types';
import { localizeChangelogLinks } from './localize-changelog-links';

// Define types
interface Content {
  saveDir: string;
  version: number;
  file: string;
  url: string;
  header?: string;
  meta?: Record<string, any>;
  transform?: (content: Content, data: string) => string;
}

interface PluginOptions {
  cleanup?: boolean;
  liveFetch?: boolean;
  contents: Content[] | (() => Content[]);
}

// Plugin Option Schema
const PluginOptionSchema = Joi.object({
  cleanup: Joi.boolean(),
  liveFetch: Joi.boolean(),
  contents: Joi.alternatives()
    .try(
      Joi.array().items(
        Joi.object({
          saveDir: Joi.string().required(),
          version: Joi.number().required(),
          file: Joi.string().required(),
          url: Joi.string().required(),
          header: Joi.string(),
          meta: Joi.object(),
          transform: Joi.function(),
        })
      ),
      Joi.function()
    )
    .required(),
});

// Helper transformer function
function transformer(content: Content, data: string, siteUrl: string): string {
  const versionStr = `## ${content.version}.`;
  const lines = data.split('\n');
  const filteredLines = [];

  let insideVersion = false;

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (line.startsWith(versionStr)) {
        insideVersion = true;
        filteredLines.push(line);
      } else {
        insideVersion = false;
      }
    } else if (insideVersion) {
      filteredLines.push(line);
    }
  }

  let filteredData = localizeChangelogLinks(filteredLines.join('\n'), siteUrl);

  // Define a mapping for the tags
  const tagMapping = {
    warning: 'warning',
    important: 'important',
    note: 'note',
    tip: 'tip',
    caution: 'danger',
  };

  // Normalize legacy bold warning labels to GitHub-style alerts.
  filteredData = filteredData.replace(
    /^>\s*\*\*(Warning|Important|Note|Tip|Caution):\*\*\s*/gm,
    (_, type) => `> [!${type.toUpperCase()}]\n> `
  );

  // Wrap specific warning and important messages with [!TYPE]
  filteredData = filteredData.replace(
    />\s*\[!(WARNING|IMPORTANT|NOTE|TIP|CAUTION)\][\s\S]*?(\n\n|$)/g,
    (match, type) => {
      const tag = tagMapping[type.toLowerCase()] || 'note';

      // Remove the leading '> [!TYPE]' part and any leading '>'
      const message = match
        .replace(/>\s*\[!(WARNING|IMPORTANT|NOTE|TIP|CAUTION)\]\s*/g, '')
        .replace(/^[ \t]*>[ \t]?/gm, '');
      return `:::${tag}\n${message.trim()}\n:::\n\n`;
    }
  );

  // Wrap {warning} or {tip} messages
  filteredData = filteredData.replace(
    />\s*\{(warning|tip)\}[\s\S]*?(\n\n|$)/g,
    (match, type) => {
      const tag = tagMapping[type.toLowerCase()] || 'note';

      // Remove the leading '> {TYPE}' part and any leading '>'
      const message = match
        .replace(/>\s*\{(warning|tip)\}\s*/g, '')
        .replace(/^\s*>\s*/gm, '');
      return `:::${tag}\n${message.trim()}\n:::\n\n`;
    }
  );

  // Wrap {count} and {max} with backticks
  filteredData = filteredData.replace(
    /{count}|{max}/g,
    (match) => `\`${match}\``
  );

  // Keep the version anchor while decorating the release heading.
  let hasReleaseBadge = false;
  filteredData = filteredData.split(/(?=^## )/m).map((release) =>
    release.replace(
      /^(## \d+\.\d+\.\d+(?:\.\d+)?(?:-[\da-zA-Z.-]+)?)(?: - (\d{4}-\d{2}-\d{2}))?(?:[ \t]+(\[CRITICAL\]))?[ \t]*(?=\r?\n|$)/,
      (_, version, date, critical) => {
        const titleDate = date ? `<TitleDate date="${date}" />` : '';
        const hasSecurityItems = release.split(/^### /m).slice(1).some((section) =>
          /^Security[ \t]*\r?\n/i.test(section) && /^[ \t]{0,3}(?:[-*+]|\d+[.)])[ \t]+\S/m.test(section)
        );
        const badge = critical
          ? '<Badge type="critical" text="CRITICAL SECURITY FIX" />'
          : hasSecurityItems ? '<Badge type="security" text="SECURITY FIXES" />' : '';
        hasReleaseBadge ||= Boolean(badge);
        return version + titleDate + badge;
      }
    )
  ).join('');

  let df = '---\n';
  if (content.meta) {
    Object.entries(content.meta).forEach(
      ([key, value]) => (df += `${key}: ${value}\n`)
    );
  }
  df += '---\n\n';
  df += "import { TitleDate } from '@site/src/components/docs'\n";
  df += "import ChangelogSearch from '@site/src/components/docs/ChangelogSearch'\n";
  if (hasReleaseBadge) {
    df += "import { Badge } from '@site/src/components/utils'\n";
  }
  df += '\n';

  if (content.header) {
    df += content.header + '\n\n';
  }

  return df + `<ChangelogSearch>\n\n${filteredData.trimEnd()}\n\n</ChangelogSearch>\n`;
}

// Main plugin function
export default function pluginSitemap(
  context: LoadContext,
  options: PluginOptions
): Plugin<void> {
  const { contents, liveFetch, cleanup } = options;

  function getContents(): Content[] {
    if (typeof contents === 'function') {
      return contents.call(context.siteConfig);
    }
    return contents;
  }

  async function fetchContent(): Promise<void> {
    const contentsList = getContents();

    for (const content of contentsList) {
      const { data } = await axios.get(content.url);
      const filePath = join(context.siteDir, content.saveDir, content.file);

      // Check if the file already exists
      const fileExists = existsSync(filePath);

      // If the file exists and cleanup is enabled, delete it
      if (fileExists && cleanup) {
        unlinkSync(filePath);
      }

      // Write the new content to the file
      const transformed = content.transform
        ? content.transform(content, data)
        : transformer(content, data, context.siteConfig.url);
      writeFileSync(filePath, transformed);
    }
  }

  async function cleanContent(): Promise<void> {
    const contentsList = getContents();

    for (const content of contentsList) {
      unlinkSync(join(context.siteDir, content.saveDir, content.file));
    }
  }

  return {
    name: `docusaurus-github-remote-content`,

    async loadContent(): Promise<void> {
      if (liveFetch) {
        await fetchContent();
      }
    },

    async postBuild(): Promise<void> {
      if (cleanup) {
        await cleanContent();
      }
    },

    extendCli(cli): void {
      cli
        .command(`fetch-github-remote-content`)
        .description(`Fetch the GitHub remote data.`)
        .action(async () => {
          const startTime = new Date();
          await fetchContent();
          console.log(chalk`{green Fetched remote content!}`);
        });

      cli
        .command(`clean-github-remote-content`)
        .description(`Wiped local copy of the remote content.`)
        .action(async () => {
          const startTime = new Date();
          await cleanContent();
          console.log(chalk`{green Successfully removed content!}`);
        });
    },
  };
}

export function validateOptions({
  validate,
  options,
}: {
  validate: any;
  options: PluginOptions;
}) {
  return validate(PluginOptionSchema, options);
}
