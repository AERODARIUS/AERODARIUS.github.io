# Projects redesign validation

The Projects section now follows the handoff's Featured stories direction:
Spotheon and AnOtter lead a gallery of ten other reviewed projects. Visitors can
filter the gallery, read project details, explore screenshots, and open verified
public destinations. This report records the original local validation. The
subsequent heading edit changes Side Projects to Portfolio; saved screenshots
retain the earlier label. The later commit-and-push request also includes the
pending favicon updates, Salesforce metadata refresh and rebuilt GitHub Pages
assets. Fresh test/build logs are saved as `pre-push-tests.log` and
`pre-push-build.log`.

## Changed files and architecture

The redesign lives inside `src/components/ProjectsGrid/` and
`public/img/projects/`. The follow-up heading edit is in `src/App.js`.

| File | Purpose |
| --- | --- |
| `index.js` (modified) | Existing component entry point; featured stories, filters, collection and selected project |
| `index.scss` (modified) | Projects namespace, existing tokens, container-based featured layout, responsive dialog, focus and reduced motion styles |
| `ProjectViews.js` (new) | Cards, images and fallback, tags, action links, screenshot galleries and native detail dialog |
| `projectData.js` (new) | Pure merge, ordering, exclusions, safe destinations and formatting |
| `projects.json` (new) | Twelve reviewed stories with feature priority, screenshots, dimensions, captions and provenance |
| `useProjects.js` (new) | Public GitHub refresh, pagination, request sharing, five-minute memory cache and twelve-second timeout |
| `projectData.test.js`, `ProjectsGrid.test.js`, `useProjects.test.js` (new) | Data, UI, accessibility and API boundary tests |
| `README.md` (new) | Adding, maintaining and withdrawing project metadata and imagery |
| `public/img/projects/*.webp` (14 new assets) | Supplied application screenshots and labeled illustrations, 372,732 bytes combined |

The existing React application and `ProjectsGrid({ username })` contract are
preserved. Curated copy is separate from dynamic activity and repository
identity. Slugs join reviewed records to GitHub; numeric repository IDs are
retained when available. Editorial priority controls feature and gallery order.
New public repositories work without component changes, using GitHub copy and
topics or language, an Other category, and a local CSS code visual.

The initial render uses reviewed public stories. Successful refreshes use the
current public inventory. Private/internal records and explicit exclusions are
rejected. An explicit empty curated demo URL suppresses unverified homepage
links. Outages and rate limits leave saved stories available. No credentials,
authenticated endpoints, persistent API cache, new framework or production
dependency were introduced.

## Test and build results

The existing App tests and new component suites pass: **20 tests, 4 suites**.
New component coverage is **99.03% lines, 99.23% statements, 90.24% branches**.
The pure project-data module has 100% line coverage. Tests cover metadata merge,
ordering, exclusions, missing fields/images/demos, filters, empty inventory,
gallery navigation, dialog lifecycle including StrictMode, print dismissal,
loading, outages, rate limits, pagination, cache reuse/expiry and request timeout.

The optimized production build passes with the existing unrelated
`featuredSkills` unused-variable warning in `src/App.js`. The test tooling emits
an existing React `act` deprecation warning. Logs: [tests](tests.log),
[build](build.log), [baseline build](baseline-build.log).

Original validation used `node node_modules/react-scripts/scripts/build.js`
directly, leaving the existing `postbuild` operation and tracked `docs/` directory
intact. The later commit-and-push follow-up regenerates `docs/` from a fresh
production build so the published artifacts match the updated source.
`git diff --check` passed. Package manifests, lockfiles and deployment settings
have no changes. The unrelated Salesforce metadata modification was preserved.

## Visual and interaction validation

Production builds were compared at **390, 768, 1024, 1440 and 1920 CSS px**, in
both light and dark themes. Every combination shows all twelve projects without
horizontal overflow. Featured composition responds to section width: for example,
768 px uses columns while the narrower main column alongside the sidebar at
1024 px stacks the feature. Further checks covered 320, 979, 980 and 1280 px.

At the ten required width/theme combinations, the other sections, header,
sidebar and overview have identical DOM content, dimensions and sampled heading,
paragraph and link typography/colors. Education, certifications, articles and
achievements are included. The diff confirms `App.js`, `App.scss`, `resume.json`,
fonts, global tokens, navigation, theme implementation and deployment files are
unchanged during the original validation. The subsequent Portfolio heading and
favicon edits are intentional follow-ups. This is screenshot review plus
DOM/style comparison, not an automated
pixel-diff assertion. Evidence: [regression](regression.json),
[baseline](baseline.json), [after](after.json).

Keyboard Enter opened all twelve details with the title focused. Close and
Escape dismissed them; Escape restored the trigger. Native Tab/Shift+Tab
traversal stays within the modal's document controls, with the browser chrome
reachable as expected. All four filters produced the reviewed 10/3/5/2 counts
and kept both featured stories. Both two-image galleries cycle correctly; single
images omit gallery controls. Phone buttons are at least 44 px tall and checked
controls meet 24 px minimum targets. The mobile dialog is a bottom sheet with a
92dvh limit and no horizontal overflow. Evidence:
[interactions](interactions.json), [keyboard](keyboard-focus.json),
[additional widths](extra-widths.json).

All **17 distinct public source/demo destinations returned HTTP 200** to HEAD
requests. This verifies reachability rather than authenticated product behavior:
[link results](links.json).

## Accessibility

Lighthouse accessibility scored **100/100 in all six production audits**. The
collection and open details also pass axe semantic checks in jsdom. Contrast is
disabled only in jsdom, where layout/color computation is unavailable; Lighthouse
checks the real light-theme page. Dark theme was visually reviewed using the
unchanged host colors. Supplied token contrast calculations meet the relevant
text/focus thresholds, but this is not a full dark-theme automated contrast audit.

Native `dialog.showModal()` supplies modality, inert background, Escape and focus
return; it has no redundant ARIA modal role or manual focus trap. The initial
focus target is the detail title. Repeated controls have project-specific names,
filter state uses `aria-pressed`, result counts and image captions are announced,
images have descriptive alt text, and conceptual artwork is identified as such.
CSS honors reduced motion and preserves outlines and a checkmark in forced
colors. There is no hover-only essential content.

## Performance comparison

Three Lighthouse 13.6.0 mobile runs per production build used the same local
server implementation, default simulated mobile throttling and headless Chrome.
Figures below are medians. The baseline was rebuilt with the original Projects
component from HEAD; shared source remained the same.

| Metric | Before | After |
| --- | ---: | ---: |
| Performance score | 45 | 44 |
| Accessibility score | 100 | 100 |
| LCP | 7.060 s | 6.735 s |
| CLS | 0.000724 | 0.000256 |
| Total blocking time | 734 ms | 823 ms |
| Main JavaScript gzip | 191,159 B | 190,351 B |
| Main CSS gzip | 5,532 B | 6,373 B |

LCP improved by about 325 ms and layout shift remained low, while blocking time
increased by about 89 ms. These noisy lab runs do not demonstrate an overall
performance improvement. **The 2.5-second LCP target is not met.** Lighthouse
identifies the existing profile photograph as the mobile LCP element and flags
the shared bundle and external font chain. Their optimization is outside the
Projects-only scope. Field INP was not measured; TBT is not a substitute for INP.
The local server supplies uncompressed responses and `no-store` caching, unlike
production CDN delivery. Raw audits are the six `lighthouse-*-mobile.json` files;
the compact comparison is [summary.json](summary.json).

Projects assets are local WebP, below-fold card imagery is lazy-loaded, dimensions
and cover ratios reserve space, full screenshots use `object-fit: contain`, and
secondary gallery images load only when viewed. No runtime screenshot service
or animation library is used.

## Maintenance and deviations

Add a record in `src/components/ProjectsGrid/projects.json` using its exact
repository slug. Supply its public purpose, category/group, reviewed technology,
status and source. Set feature priority explicitly. Put optimized images under
`public/img/projects/`, then add cover/screenshot objects with intrinsic
dimensions, alt text, caption and provenance. Set only verified demo destinations.
Complete instructions are in the component [README](../../src/components/ProjectsGrid/README.md).

The handoff suggested withholding newly discovered repositories pending
curation. The implementation instead follows the implementation brief's higher
priority requirement that uncurated public repositories remain visible with
sensible defaults. Filters include small counts and a selection checkmark. The
alternate Technical index concept and review toolbar are omitted, as Featured
stories is the production target. Existing fonts and tokens supply the design;
none of the prototype's embedded fonts or root styles were copied.

## Remaining limits

- The original page already overflows at 320 px (337 px document width) and its
  chart can retain a larger canvas after live viewport shrinking. Both occur in
  the baseline. Required-width comparisons use fresh loads; the shared chart and
  shell were left untouched to honor scope.
- Native non-scrollable-container scroll containment is progressive enhancement
  in browsers such as Safari. The dialog remains modal, but background scrolling
  needs device/browser confirmation there.
- Browser checks used Chromium and simulated viewports, not physical touch
  devices or assistive-technology sessions. OS-level System theme changes,
  forced-colors and reduced-motion behavior were checked through unchanged host
  logic, tests and CSS inspection rather than a full device matrix.
- Print dismissal is tested and Projects remains hidden by the existing print
  rules. No new before/after A4 PDF render comparison was performed.
- Previously public stories and assets are shipped as static content. Withdrawing
  them requires removing their curated copy/assets, as documented; an offline
  browser cannot discover a later repository visibility change.
- The Creative Portfolio Resume skill is recorded in `skills-lock.json` but was
  not present in the installed local skill directories.

## Screenshots

Before, desktop light:

![Original Projects section](before-projects-light.jpg)

After, desktop light:

![Redesigned Projects section](after-projects-light.jpg)

After, desktop dark:

![Redesigned Projects in dark theme](after-projects-dark.jpg)

After, mobile light:

![Redesigned Projects on mobile](after-projects-mobile-light.jpg)

Mobile detail view:

![Project detail bottom sheet](details-mobile-light.jpg)

Full-page before/after captures for every required width and both themes are
saved beside this report as `before-{width}-{theme}.jpg` and
`after-{width}-{theme}.jpg`.
