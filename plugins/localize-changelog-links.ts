import { parse, postprocess, preprocess, type Options } from 'micromark';
import { gfm } from 'micromark-extension-gfm';

export function localizeChangelogLinks(markdown: string, siteUrl: string): string {
  const origin = new URL(siteUrl).origin;
  if (!markdown.toLowerCase().includes(origin)) return markdown;

  // Docusaurus can hoist different copies of micromark's extension types.
  const extensions = [gfm()] as Options['extensions'];
  const parser = parse({ extensions });
  const events = postprocess(parser.document().write(preprocess()(markdown, undefined, true)));
  const edits: { start: number; end: number; replacement: string }[] = [];
  let imageDepth = 0;

  for (const [phase, token] of events) {
    const type: string = token.type;
    if (type === 'image') imageDepth += phase === 'enter' ? 1 : -1;
    if (phase !== 'enter' || imageDepth > 0) continue;

    const angleBrackets = type === 'autolinkProtocol';
    const autolink = angleBrackets || type === 'literalAutolinkHttp';
    if (!autolink && type !== 'resourceDestinationString' && type !== 'definitionDestinationString') continue;

    const start = token.start.offset;
    const end = token.end.offset;
    const destination = markdown.slice(start, end);
    if (!destination.toLowerCase().startsWith(origin)) continue;

    const suffix = destination.slice(origin.length);
    if (suffix && !/^[/?#]/.test(suffix)) continue;

    const path = suffix.startsWith('/') ? suffix : `/${suffix}`;
    // A second slash can turn a root-relative link into an external URL,
    // including when Markdown decodes a character reference after the slash.
    const relativeUrl = URL.parse(path, origin);
    if (/^\/[/\\&]/.test(path) || relativeUrl?.origin !== origin || relativeUrl.pathname.startsWith('//')) continue;

    if (autolink) {
      const label = destination.replace(/[\\[\]*_`~&<>]/g, '\\$&');
      const marker = angleBrackets ? 1 : 0;
      edits.push({ start: start - marker, end: end + marker, replacement: `[${label}](<${path}>)` });
    } else {
      edits.push({ start, end, replacement: path });
    }
  }

  for (const { start, end, replacement } of edits.reverse()) {
    markdown = markdown.slice(0, start) + replacement + markdown.slice(end);
  }

  return markdown;
}
