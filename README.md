# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

### Installation

```
$ pnpm install
```

### Dependency security

Run `pnpm audit` to check the lockfile for known vulnerabilities. Security overrides in
`pnpm-workspace.yaml` keep Docusaurus's transitive dependencies on patched releases;
retain them until the upstream dependency ranges include those fixes.

`deepmerge` 4.3.1 has no published fix for
[CVE-2026-93753 / GHSA-gcqx-w48m-w2h4](https://github.com/advisories/GHSA-gcqx-w48m-w2h4).
The pnpm patch in `patches/deepmerge@4.3.1.patch` rejects `__proto__` keys before
copying either input, including null-prototype targets and nested primitive
placeholders. It covers the source, CommonJS and browser distributions, following
the narrowly scoped change proposed in [upstream PR #274](https://github.com/TehShrike/deepmerge/pull/274).
`pnpm install --frozen-lockfile` applies it automatically. Run `pnpm test:security`
to check the regression cases and SVG/video configuration compatibility.
Keep the patch until a verified upstream fix replaces it. Package audits and
Dependabot may continue flagging version 4.3.1 because they do not evaluate local
patches; the advisory is not suppressed or dismissed.

The `minimatch` override uses the patched 11.x API. The pnpm patch for
`serve-handler` updates its import to that API so Docusaurus preview routes,
rewrites and glob-based headers keep working. `pnpm test:security` also checks
that cross-origin redirects strip credentials and that Joi email validation
handles long whitespace inputs without blocking.

The previous `braces` advisory,
[GHSA-vfj7-8cjw-p6xm](https://github.com/advisories/GHSA-vfj7-8cjw-p6xm), was withdrawn
on October 23, 2026, and is no longer reported by the package audit.

### Local Development

```
$ pnpm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

### Build

```
$ pnpm build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

### Deployment

Using SSH:

```
$ USE_SSH=true pnpm deploy
```

Not using SSH:

```
$ GIT_USER=<Your GitHub username> pnpm deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

### Add a Freeform What's New post

Add an MDX file to `craft-freeform/whats-new/` with a stable filename, a
`title`, a short `description`, and `sidebar_position` set to the negative
release or announcement date in `YYYYMMDD` format. For example, use
`-20261129` for November 29, 2026. The archive and sidebar list posts newest
first. Include the release date and link to feature docs and the relevant
changelog entry. Follow an existing post for the shared `ReleaseStory` header
and `sidebar_custom_props`. Use a benefit-led `headline` and a `date` in
`YYYY-MM-DD` format. Add a product image with `cover` and `coverAlt`, or use
`featureMedia` for a video. Add captions to supporting media within the post.
Pass the secondary features to
`ReleaseStory` as `highlights` with a label, short description, section anchor, and icon. Use the
official field icon when a card describes a field type.

### Update Changelogs

Fetch the configured plugins' `CHANGELOG.md` files from GitHub and regenerate their
documentation changelogs, including darkMode 1.x from `solspace/craft-dark-mode`'s
`v1` branch into `craft-dark-mode/users/changelog.mdx`.

Freeform for ExpressionEngine 1.x, 2.x, and 3.x use the complete
`solspace/ee-freeform` changelog on the `v3` branch. The fetcher filters releases by
major version and writes `ee-freeform_versioned_docs/version-v1/setup/changelog.mdx`,
`ee-freeform_versioned_docs/version-v2/setup/changelog.mdx`, and
`ee-freeform/setup/changelog.mdx`, respectively:

```
$ pnpm fetch-github-remote-content
```
