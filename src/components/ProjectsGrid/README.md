# Projects showcase

This component preserves the `ProjectsGrid({ username })` entry point. It owns
only the interior of the existing Projects panel. All CSS uses the
`projects-showcase` namespace and the portfolio's existing runtime tokens.

`projects.json` contains reviewed public storytelling, separate from GitHub
activity. `projectData.js` merges it with the unauthenticated public repository
endpoint. Featured status and numeric priority are editorial; new public
repositories appear automatically with their GitHub description, language or
topics, a lightweight code visual, and an Other category. All, Applications,
Tools & APIs, and Studies filter only the unfeatured collection.

## Add or update a project

1. Add a record in `projects.json`, using the exact repository slug as `id`.
   A rename requires updating this ID and its source URL. Existing API numeric
   IDs are retained as `repositoryId` on merged records.
2. Supply `name`, `summary`, `overview`, `group`, `category`, `tech`, `status`,
   and `source`. Set `featured: true` and a lower `priority` for a feature.
   Optional `decision` supplies engineering notes; `highlights` is a string
   array. Empty sections are omitted.
3. Put optimized WebP files in `public/img/projects/`. Add a `cover` with `src`
   relative to `public`, meaningful `alt`, intrinsic `width`/`height`, `caption`
   and `provenance`. Add additional image objects to `screenshots`. Illustrative
   diagrams must be identified as illustrations. No cover is required for a
   newly discovered repository. No screenshot service runs in production.
4. Set `url` to a verified destination and `link` to its specific purpose, such
   as `Sign-in page` or `Project website`. An explicit empty `url` suppresses
   GitHub's homepage. Omit `url` to allow GitHub's homepage as the default.

The initial render uses the reviewed AERODARIUS stories without waiting for
GitHub. Successful refreshes use the current public inventory, dropping records
no longer returned. API outages/rate limits retain reviewed stories. In-flight
requests and successful results are shared for five minutes in memory;
pagination is supported, stalled requests abort after twelve seconds, and
failures can retry on the next mount. No credentials or persistent API cache
are used. Curated stories are specific to AERODARIUS, never another username.

## Exclude or withdraw a project

Set `excluded: true` in its metadata or add its slug to
`excludedRepositories` in `projectData.js`. Matching is case-insensitive and
overrides discovery and saved stories. Private/internal API records are rejected.
If withdrawing previously public information, also remove its curated text and
assets: the checked-in offline copy is public static content and cannot learn
about visibility changes until the API responds.

## Checks

Run `npm test -- --watchAll=false --runInBand`. Tests cover metadata, visibility,
ordering, filters, gallery controls, native-dialog lifecycle boundaries, image
fallbacks, empty inventory, outages, rate limits, pagination, caching and timeouts.
The jsdom suite stubs native dialog methods; real-browser QA is required for
native focus containment, Escape, focus return and scroll behavior.

Run `node node_modules/react-scripts/scripts/build.js` for a local production
build without invoking the existing `postbuild` publication-directory update.
The repository's existing `npm run build` workflow remains unchanged.

The native dialog uses browser modality and Escape/Close dismissal. Print hides
it and `beforeprint` closes it. CSS contains scroll chaining on the dialog and
backdrop without changing the root scrollbar. On browsers without containment
on non-scrollable containers (notably Safari), background scroll containment is
progressive enhancement; keyboard modality remains native.
