# CMS Improvement: Test Plan & Results

This covers commits `40ed4a9`, `6e0d6e4`, `7cc0cbd`, `5724b06` and `1bf7c9b`, plus the docs commit that follows them. The sidebar regroup, `b46a9fa`, is already on `origin/main`.

**Status rule:** an item is marked **Passed** only after someone has run it and recorded the result here. Everything below starts as **Not executed**.

### Results so far (2026-12-07, stabilization pass)

| Check | Result | Who / where |
|---|---|---|
| Independent code review of `b46a9fa..5f690d7` | Done. No Critical/High findings. Fixed: emptied groups, FAQ placement docs, pinned `tickets-cost`, share-image alt pairing, wording. | Review agent (read-only) |
| siteCopy migration: all 21 keys present once with identical values | **Verified** by file comparison against `b46a9fa:siteCopy.yaml` (not by rendering) | Review agent |
| `scripts/test-venue-time.mjs` (13 DST/Eastern-date checks) | **Passed** under TZ=UTC, Pacific/Auckland, America/Los_Angeles, America/New_York | Agent, WSL, Node 22.15.0 |
| No open `cms/*` draft branches | **Passed** (`git ls-remote` empty) | Agent |
| A1 `npx astro check` | **Passed.** 98 files, 0 errors, 0 warnings, 5 hints. The hints were already there before this work: `ZodIssueCode` deprecated, three `is:inline` script hints, an unused `PageFrontmatter` import. | Operator, WSL, 2026-12-07 at `1134616` |
| A2 `npm run build` | **Passed.** 29 pages. "Collection gallery / archivedShows / archivedEvents does not exist or is empty" is expected: there's no gallery folder or archived content at the baseline either. | Operator, WSL |
| A3 `node scripts/check-dist.mjs` | **Passed.** 29 HTML files, 29 internal link targets. | Operator, WSL |
| A3b `test-venue-time.mjs` (TZ=UTC) | **Passed** 13/13 | Operator, WSL |
| A4 CI on `1134616` | **Passed** (GitHub Actions run 47950262719, 39 s, including the venue-time checks under UTC and Pacific/Auckland) | GitHub Actions |
| D1 Netlify deploy of `1134616` | **Passed.** `bluebirdtheater.netlify.app` serves the new `admin/config.yml` (FAQ `identifier_field`, the Labels file, the corrected FAQ hint) and the new Bluebird Sings! Praise image alt. `/admin/` returns 200. | Agent, HTTP checks |
| B1–B2, section 3, D2–D4 | Not executed (CMS login and editor tests need a person) | none |
| Push provenance | **Established.** GitHub Desktop on this workstation, as `wesdevpro`. See RELEASE_CHECKLIST section 8. | Agent (GitHub API, reflog, Desktop log) |
| B1–B2 rendered before/after (`b46a9fa` vs `7bde410`, both built with TZ=America/New_York) | **Passed.** Same 35 output files. 30 are identical. The 5 that differ are all intended or noise: the Bluebird Sings! Praise image alt text (event page, homepage, shows listing), its new `og:image:alt`, the countdown minutes (builds ran a minute apart), and the WebMCP manifest's `generatedAt`. No differences in homepage, footer, newsletter, contact, navigation, ticket links, FAQ placement, SEO or JSON-LD. No markup or class changes, so layouts are unchanged. | Agent, WSL, Node 22.15 (`verify-release.sh`) |
| Headless validation, 10 failure cases: poster without description, duplicate performance, callback before first audition, impossible date, 12-hour time, on-sale after the last performance, `[Sold Out]`, bad FAQ category, deleted pinned FAQ, bad email | **Passed (10/10).** Each build stopped with the expected plain-language message. | Agent, WSL |
| Decap-shaped new entries (Gallery, Board, Testimonial, Venue FAQ) | **Passed.** The build succeeds. The gallery photo renders on /gallery/, the board member on /about/, and the Venue FAQ on /visit/ but not /contact/. | Agent, WSL |
| CMS-format dates out of order, and a cleared Ludus number (`""`) | **Passed.** Performances render in date order, and the cleared Ludus number falls back. | Agent, WSL |
| Emptied groups (Donate box, show Auditions) | **Passed.** The box is hidden and no /auditions/ page is generated. | Agent, WSL |
| `npm ci` | Completed. It reported 17 dependency advisories (5 moderate, 9 high, 3 critical) and that esbuild's postinstall was blocked by `allowScripts`; the build still worked. These come from the dependency tree, not from this change. Review them separately with `npm audit`. | Operator, WSL |

**Who runs what:** an agent doesn't run npm, npx or astro in this repo. The operator runs the commands in WSL and records the output.

## 1. Automated checks (operator, WSL)

```bash
cd ~/path/to/theater-website      # the WSL checkout, on main at the docs commit
npm ci
npx astro check
npm run build
node scripts/check-dist.mjs
```

| # | Check | Expected | Status |
|---|---|---|---|
| A1 | `npx astro check` | 0 errors. The siteCopy split changed about 18 consumers, and `posterAlt` is now optional. | **Passed** (0 errors) |
| A2 | `npm run build` | Succeeds. All existing content passes the new validation (it was checked by reading the files, not by running the build). | **Passed** (29 pages) |
| A3 | `node scripts/check-dist.mjs` | All checks pass | **Passed** |
| A3b | `TZ=UTC node --experimental-strip-types --no-warnings scripts/test-venue-time.mjs` (also in CI) | 13 checks passed | Passed by agent (see above); CI run not yet executed |
| A4 | CI on push (`.github/workflows/ci.yml`) | Green | Not executed |

**Known risk for A1 and A2:** `rejectPlaceholders` now wraps every schema in `z.preprocess(...)`. If Astro's content-schema JSON generation or type inference objects to that, the error will name `content.config.ts`. The fix is to move the blank-stripping into the `superRefine` path. Send the error output back to the agent.

The repo has no lint, format or unit-test scripts beyond `astro check`, so none are listed here.

## 2. Frontend before/after comparison (operator, WSL)

The baseline is `b46a9fa`, the last commit before any site-code change in this work.

```bash
git worktree add ../tw-before b46a9fa
( cd ../tw-before && npm ci && npm run build )
npm run build                       # in the main checkout, at HEAD
diff -r --exclude=_astro ../tw-before/dist dist > /tmp/cms-dist.diff; echo "exit $?"
wc -l /tmp/cms-dist.diff
git worktree remove ../tw-before
```

| # | Expected differences | Status |
|---|---|---|
| B1 | Bluebird Sings! Praise: the event image's `alt` text is now the new description | Not executed |
| B1b | Pages that set a separate social share image no longer send the poster's description as `og:image:alt` | Not executed |
| B1c | If the build runs between 7 PM and midnight Eastern, the status, on-sale and past states may differ from the baseline build. That's the intended Eastern-time fix. Compare both builds at the same time of day to avoid the noise. | Not executed |
| B2 | Nothing else in page text or markup. Asset hashes (`_astro/`) are excluded. Any other difference means a regression from the siteCopy split or the sorting, so send the diff back. | Not executed |

## 3. CMS editor tests (operator or editor, in the browser)

**Rules for these tests:**
- Use **disposable entries** with titles starting `ZZ TEST`.
- **Never publish them.** Delete each one with **Delete unpublished entry** when you're done.
- Run locally against the dev server and local backend if you prefer: `npm run cms:local` plus `astro dev --background`, then open `http://localhost:4321/admin/`.

Each item below records Pass, Fail (with notes) or Not executed.

### Every collection

For each of Shows, Events, FAQs, Photo Gallery, Board & Staff, Testimonials and Why Give Cards:

| # | Step | Expected | Status |
|---|---|---|---|
| C1 | Open the collection | The list shows readable summaries, not filenames | Not executed |
| C2 | Open an existing entry, change nothing, close it | No unsaved-changes prompt, and no draft created | Not executed |
| C3 | Create a `ZZ TEST` entry and save it | It saves (CMS-01). The Workflow board shows it in Drafts. The branch is named after the title, question, name, author or description. | Not executed |
| C4 | Create a second entry with the same identifier | It saves with a `-1` suffix and doesn't overwrite the first | Not executed |
| C5 | Leave a required field empty and save | Blocked, with a readable message | Not executed |
| C6 | Delete the test entries (unpublished) | They're gone from the Workflow board, and `git ls-remote --heads origin 'cms/*'` is empty | Not executed |

### Collection-specific

| # | Step | Expected | Status |
|---|---|---|---|
| S1 | Show: add 2 performances out of order, then save | The YAML stores `date: "YYYY-MM-DD"` and `time: "HH:mm"` strings, the same format as the existing content, with no timezone suffix | Not executed |
| S2 | Show: choose a performance date in **March around the DST change** and in **November** | The saved date equals the date picked. No off-by-one error. | Not executed |
| S3 | Show: set a poster, leave its description empty | The CMS allows saving with the hint shown. The build (after a test-only local publish) fails with the "describe the poster" message. | Not executed |
| S4 | Show: the image picker | Lists the existing show posters. Upload goes to `src/assets/images/shows`. | Not executed |
| S5 | Show: Accessibility and Auditions sections | Start collapsed | Not executed |
| E1 | Event: one date with two start times | The saved YAML matches the shape of existing events | Not executed |
| F1 | FAQ: the category dropdown | Offers only Auditions, Get Involved, Tickets and Venue. The filter by category works. | Not executed |
| T1 | Board & Staff: the Group dropdown | Shows "Board of Directors" and "Staff" and saves `board` or `staff` | Not executed |
| P1 | Pages → each file opens | Homepage, Newsletter, History, Stats, Auditions & Junior OPTP, Get Involved, Donate, Rentals and Press Kit all open. Rentals saves without Stage Dimensions. | Not executed |
| P3 | Pages → Donate: clear every field of one "Other Ways to Give" box, then save, publish locally and build | The build succeeds and the box is hidden (emptied groups count as absent) | Not executed |
| F2 | Delete a pinned FAQ (e.g. "Where do I park?") locally, then build | The build fails with the "FAQ … is missing … Restore it" message. Then restore the file. | Not executed |
| P2 | Settings → each file opens | Contact, Footer, Labels and Ticketing all open. An invalid phone, email or `http://` social link is rejected. | Not executed |
| M1 | Media tab | Lists the social-share images (`public/images/og`). This is the documented limitation. | Not executed |

### Rendering (local publish only, never to production)

| # | Step | Expected | Status |
|---|---|---|---|
| R1 | With the local backend, publish a `ZZ TEST` show, run `astro dev`, view `/shows/zz-test…/` | Dates in order, poster alt present. Then delete the file and revert. | Not executed |

## 4. After pushing: deployed CMS

| # | Check | Status |
|---|---|---|
| D1 | The Netlify deploy succeeds for the pushed commit | **Passed** (see results above) |
| D2 | `/admin/` loads, login works, and the sidebar matches EDITOR_GUIDE section 2 | Not executed |
| D3 | Open (don't edit) one entry in each collection | Not executed |
| D4 | No `cms/*` branches are left behind | Not executed |
