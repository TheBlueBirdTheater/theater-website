# CMS Structure & Usability Audit

The Decap CMS at `/admin/` (config: `public/admin/config.yml`, Decap 3.19.0), reviewed 2026-12-07.

**Method:** a review of the config, a check of the pinned Decap bundle's behaviour, and the Media-tab screenshot. No editor usability test has been done yet. Recommendations are marked **config-only** (`config.yml` only, no site change) or **code** (also changes `src/`).

## Summary

The CMS works, but it's organized around developer files, not editor tasks:
- Two blocking bugs stop editors from adding new entries or finding images.
- Most section names describe implementation ("Site-Wide Copy", "Extra Page Copy", "Value Propositions", "Page Settings") rather than places on the website.
- Hints use developer terms ("eyebrow", "OG image", "HH:mm 24-hour", "slug", "scopes an inline widget").

Every problem except one can be fixed in `config.yml` alone, without moving content files or changing site code.

## 1. Bugs (fix first)

| ID | Severity | Problem | Evidence | Fix |
|---|---|---|---|---|
| CMS-01 | **High** | **New Board & Staff, Testimonial, FAQ and Gallery entries can't be saved.** Decap names new files from a field called `title` (or `path`). These four collections have neither, and no `identifier_field`, so saving throws "Collection must have a field name that is a valid entry identifier". Existing entries still open and save. | `config.yml` collections `team`, `testimonials`, `faqs`, `gallery`. Decap 3.19.0 identifier lookup defaults to `["title","path"]`. | Config-only. Add `identifier_field: name` (team), `author` (testimonials), `question` (faqs), `alt` (gallery). |
| CMS-02 | **High** | **The Media tab is always empty.** The global `media_folder: public/images/uploads` doesn't exist and no field uploads there. Every image field has its own folder (`src/assets/images/shows`, `…/events`, `…/gallery`, `…/team`, `…/history`, `/public/images/og`). Decap's Media tab only lists the global folder, and only its top level. | Screenshot. `config.yml:21-22`. | Config and docs. The Media tab can only ever show one folder, so it will never list every image. **Editors should add images from the image field on the entry.** That field's picker shows the section's own images (all show posters, all gallery photos, and so on). Put this in each image field's hint and in the editor guide. Optionally, point the global folder at `public/images/og` so the Media tab at least lists the shared social-share images. |
| CMS-03 | Medium | The FAQ "Category" field is free text, but the Auditions page only shows FAQs whose category is exactly `Auditions`. A typo or a different capitalization hides the FAQ without any warning. | `faqs.category` (string). `auditions.astro:18`. | Config-only. A `select` with the 4 categories in use: Auditions, Get Involved, Tickets, Venue. |
| CMS-04 | Low | Board & Staff "Group" shows the raw values `board` / `staff`. | `team.group` select | Config-only. `{label: "Board of Directors", value: board}` and `{label: Staff, value: staff}` |
| CMS-05 | Low | A show requires Poster Alt Text even when there's no poster, so editors type filler. | `shows.posterAlt` is required, `posterImage` is optional | Code. Make it optional in the schema, and require it only when a poster is set (Zod `refine`). |

## 2. Navigation: names and order

Decap 3 has no sidebar headings. The sidebar is a flat list in config order, so **names and order are the only structure editors get**. A `files` collection can point at files in any folder, so the sidebar can be regrouped **without moving any YAML or changing site code**.

### Current sidebar → proposed

| Current label | Problem | Proposed |
|---|---|---|
| Site-Wide Copy | Vague. It mixes homepage hero, footer, newsletter, ticket labels, screen-reader labels and legal-page labels. | Split across **Homepage**, **Footer**, **Newsletter** and **Labels & Accessibility Text** (see section 3) |
| Site Settings | Holds only the Ludus fallback URL | **Settings → Ticketing (Ludus)** |
| Shows | OK | **Shows** (OPTP season productions) |
| Other Events | "Other" doesn't say what belongs here | **Events** (concerts, sing-alongs, guest and special events) |
| Gallery | OK | **Photo Gallery** |
| Extra Page Copy | Says nothing about where it appears. It's the Auditions page text plus a homepage blurb. | **Pages → Auditions Page** |
| Get Involved Page Settings | "Settings" suggests configuration, but it's page text | **Pages → Get Involved Page** |
| History / Building & Company History | Two different names for one thing | **Pages → About Page: History** |
| Board & Staff | OK | **Board & Staff** |
| Testimonials | OK | **Testimonials** |
| Organization Stats | It's the numbers band on Home and About | **Pages → Stats Band (Home & About)** |
| Rentals Page Settings | "Settings" | **Pages → Rentals Page** |
| Contact Info | OK, but it's a setting, not a page | **Settings → Contact Details & Social Links** |
| Press Kit Page Settings | "Settings" | **Pages → Press Kit Page** |
| FAQs | OK | **FAQs** |
| Donate Page Settings | "Settings" | **Pages → Donate Page** |
| Value Propositions | Marketing jargon. These are the "why give" cards on Donate. | **Donate Page: Why Give Cards** |

### Proposed sidebar (in order)

1. **Shows**
2. **Events**
3. **Pages**: one list holding Homepage, Footer, Newsletter, About: History, Stats Band, Auditions, Get Involved, Donate, Rentals and Press Kit
4. **FAQs**
5. **Photo Gallery**
6. **Board & Staff**
7. **Testimonials**
8. **Donate Page: Why Give Cards**
9. **Settings**: Contact Details & Social Links; Ticketing (Ludus); Labels & Accessibility Text

Editors then go to *the thing they're changing*: a show, a page or a setting. Page names match the site's navigation.

**Note on renames:** a collection's `name` (as opposed to its `label`) is used in CMS URLs and editorial-workflow branch names (`cms/<collection>/<entry>`). **Publish or delete any open drafts on the Workflow board before the restructure**, or they'll be orphaned. Labels can be changed at any time.

## 3. "Site-Wide Copy": what's in it, and where it should go

| Field(s) | Where it appears | Proposed home |
|---|---|---|
| heroEyebrow, heroTitle, heroDescription, ogImage, historyBannerEyebrow/Title, venueInfoStripTitle | Homepage | **Homepage** |
| footerTagline, footerEstLabel, footerCopyrightNote | Footer, every page | **Footer** |
| newsletterEyebrow/Title/Description/CtaLabel/PageTitle | Homepage section and /newsletter/ | **Newsletter** |
| ticketFeeNote, ticketsOnSaleLabel | Show and event pages, ticket cards | **Labels & Accessibility Text** |
| newTabLabel | Screen readers (the hero pause labels were removed with the static marquee hero, 2026-12) | **Labels & Accessibility Text** |
| legalEffectiveLabel, legalVersionLabel | Privacy and Terms pages | **Labels & Accessibility Text** |

There are two ways to do this:
- **(a) Config-only, now.** Keep the single `siteCopy.yaml`. Rename the entry **"Homepage, Footer & Shared Text"** and reorder its fields under clear headings (Decap `object` groups would change the YAML shape, so this uses ordering plus hints). The weakness is that it's still one long form.
- **(b) Code, recommended.** Split `siteCopy.yaml` into `homepage.yaml`, `footer.yaml`, `newsletter.yaml` and `labels.yaml` in the same collection, and update the roughly 12 components that call `getEntry('siteCopy','siteCopy')`. Each becomes a short form under **Pages** or **Settings**.

## 4. Field-level clarity

| Issue | Examples | Fix |
|---|---|---|
| Developer jargon in labels | "Eyebrow", "OG Image", "Meta Description", "Ludus Show ID", "CTA" | "Small heading above title", "Social share image", "Search result description", "Ludus show number" |
| Developer notes in hints | "Scopes an inline Ludus ticket widget…", "Freeform label — not currently rendered on the site" (Board & Staff icon) | Rewrite as what the editor sees on the page. Hide or remove fields that aren't shown. |
| Dates and times typed as text with regex patterns | Run dates, audition dates, on-sale date (`YYYY-MM-DD`, `HH:mm` 24-hour) | Use the `datetime` widget with `format: YYYY-MM-DD` and `time_format: false` (date fields), plus a separate time picker. **Test on a branch first:** the saved strings must stay in the same format the schema validates. |
| Long flat forms | Shows has 25+ top-level fields. Accessibility and Auditions are objects that start expanded. | `collapsed: true` on optional object groups (Accessibility, Auditions). Order fields as Basics → Dates & Tickets → Visit Info → Cast & Crew → Advanced (SEO, social image, Ludus number, Draft). |
| No list summaries | Gallery lists entries by filename; Testimonials by slug | `summary:` per collection, e.g. `"{{author}} — {{quote | truncate(60)}}"` |
| No sort or filter | Shows and Events can't be sorted by season | `sortable_fields: [title, season]`. `view_groups` by season. |
| Preview pane | The right-hand preview shows unstyled raw values for YAML data, which confuses editors | `editor: { preview: false }` on data collections |
| No collection descriptions | Editors have to guess what a section controls | `description:` per collection (supported in 3.19). One sentence saying where it appears on the site. |
| Placeholder-looking examples in hints | `"[Actor Name] as [Character]"` | Fine as hints, but note that the build **rejects** bracketed text if it's typed in literally. Add "don't include the brackets". |

## 5. All users: access and workflow

- **No roles.** Decap gives every GitHub user with write access the same full view. There's no "content editor only" role, so sections like Settings → Ticketing are editable by everyone. Keep the GitHub collaborator list short. The CLIENT_HANDOFF checklist covers this.
- **Editorial workflow is on** (Draft → In Review → Ready). This is good for a volunteer team. Add a one-page editor guide covering: where images go, how Workflow publishes, that Draft hides an entry, and how archiving works.
- **The local backend** (`local_backend: true`) is harmless in production.
- **Archived shows and events** aren't in the CMS (`src/archive/`, moved by a script). Mention this in the editor guide so nobody thinks they were deleted.

## 6. Publishing safety & access (reviewed 2026-12-07)

| Topic | How it works here | Risk / guidance |
|---|---|---|
| Who can edit | Anyone who is a GitHub collaborator with write access to `TheBlueBirdTheater/theater-website` | **There are no roles in Decap.** Everyone sees and can publish everything, including Settings. Keep the collaborator list short and remove people when they leave (see the CLIENT_HANDOFF checklist). |
| Login | GitHub OAuth through the site's own Netlify functions (`netlify/functions/auth.mts`, `callback.mts`) | The OAuth client secret must be a **secret** Netlify env var and should be rotated. This is an open owner action. No custom auth was built, by design. |
| Drafts | `publish_mode: editorial_workflow`. Each unsaved-to-site change is a `cms/<collection>/<entry>` branch and pull request | Drafts are invisible on the site. The board is shared, so editors can see and publish each other's drafts. |
| Review | The Draft → In Review → Ready columns are labels only. Decap doesn't require a second person. | The guide asks for a second check on dates, prices and names. To enforce it, a GitHub branch protection rule requiring an approving review on `main` would block Decap's publish; it isn't recommended for a volunteer team. |
| Publish | Merges the branch into `main`. Netlify rebuilds (minutes). | Build-time validation (`content.config.ts`) rejects bad content. **A failed build leaves the previous site live.** The editor sees no error in the CMS, so the guide tells them how to notice and escalate. |
| Delete | Deleting a published entry commits to `main` directly, not through the board | Guide steers editors to **Hide From Website**. Four FAQs used in fixed spots are named in the guide, and deleting one now fails the build with a restore instruction (`src/utils/faqs.ts`), so the live site keeps the previous version. |
| Recovery | Every publish is a git commit with the editor's name | Administrator restores from history (`git log -- <file>`, `git checkout <sha> -- <file>`, commit). |
| Archive | `scripts/archive-seasons.mjs` (manual, each January) moves 2+ season-old shows and events to `src/archive/` | They leave the CMS but still render on `/shows/archive/`. Documented in the guide. |
| Draft branches vs renames | Collection `name`s appear in branch names | `name`s were not changed, only labels, so no drafts can be orphaned. No `cms/*` branches existed when checked on 2026-12-07. |

## Implementation status (2026-12-07)

Legend: **COMPLETE** = implemented and checked by reading or linting. *Runtime-verified* only where TEST_PLAN.md records a pass; none are yet.

| Item | Status | Commit | Notes |
|---|---|---|---|
| CMS-01 identifier fields | COMPLETE (not runtime-tested) | 40ed4a9 | `identifier_field` question / alt / name / author. Decap adds a numeric suffix on a filename collision, so nothing is overwritten. Existing files untouched. TEST_PLAN C3–C4. |
| CMS-02 Media tab | PARTIALLY COMPLETE / NOT SUPPORTED | 40ed4a9 | The global folder now points at `public/images/og` (lists social-share images). Every image field has a hint, and the guide has a section on it. **Hiding the Media tab or listing all folders is not supported** by Decap 3.19 without an external media library. Section folders and the Astro image pipeline are unchanged. |
| CMS-03 FAQ category | COMPLETE | 40ed4a9, 1bf7c9b | Select with 4 values (stored values unchanged), `z.enum` in the schema, and a category filter in the list. Contact and Visit now filter by category instead of filename prefix, so CMS-created Venue FAQs land on Visit. |
| CMS-04 Board/Staff labels | COMPLETE | 40ed4a9 | Stores `board`/`staff` as before |
| CMS-05 poster alt | COMPLETE (not runtime-tested) | 1bf7c9b | Optional in the CMS with a conditional hint. Schema `superRefine` requires it whenever a poster or event image is set. The missing Bluebird Sings Praise alt was added from the poster itself. |
| Sidebar regroup | COMPLETE | b46a9fa | Order as specified. Why Give Cards stay a separate folder collection: a `files` collection can't contain a folder collection, and moving them under Pages would mean a code change for no editor gain. |
| siteCopy split | COMPLETE (not built) | 7cc0cbd | homepage / footer / newsletter / labels. All values moved verbatim, and consumers updated. Needs TEST_PLAN A1–A2 and B2. |
| Form usability (labels, hints, collapse, ordering, summaries, sort, view groups, preview off, descriptions, plain-language renames, Advanced: fields) | COMPLETE | 6e0d6e4 | No stored field removed or renamed. Previously hidden stored fields are now exposed. Placeholder-style examples removed from hints. |
| Date and time pickers | COMPLETE (not runtime-tested) | 5724b06 | Native date and time inputs. Storage stays `YYYY-MM-DD` / `HH:mm`, with no `picker_utc` and no `format` key, so there's no timezone conversion. TEST_PLAN S1–S2 must confirm with real CMS output. |
| Validation parity | COMPLETE (not built) | 1bf7c9b | Blank and whitespace cleanup, real calendar dates, 24-hour times, chronological sort, duplicates, on-sale vs. last performance, callback vs. first audition, emails, links, phone, https social links, plain-language messages. |
| Publishing and access review | COMPLETE | (this commit) | Section 6. No granular permissions claimed or built. |
| Editor guide | COMPLETE | (this commit) | `docs/cms/EDITOR_GUIDE.md`, with Quick Reference |
| Test plan | COMPLETE (plan). Execution: **NOT EXECUTED** | (this commit) | `docs/cms/TEST_PLAN.md` |
| Build, check, before/after diff, CMS interaction tests | **BLOCKED on operator** | none | Agents don't run npm, npx or astro in this repo |
| Push and deployed-CMS check | **BLOCKED** until TEST_PLAN section 1 passes | none | |

### Known limitations (not fixed)

- ~~Site-side "is this show past / on sale" logic uses the build machine's local time.~~ **Fixed in the stabilization commit.** `venueToday()` and `venueWallClockToUtc()` in `showings.ts` are now used by the status, on-sale, past, season, auditions-sort and footer-year logic. `scripts/test-venue-time.mjs` covers DST boundaries and runs in CI.
- Gallery file names are built from the full photo description, so they can be long. They work, but they're untidy. DEFERRED.
- The placeholder check rejects any `[Capitalised text]`, including real text such as `[Sold Out]`. The guide tells editors to use parentheses. The pattern was kept, because tightening it would stop it catching mixed-case placeholders like `[Actor Name]`.
- Decap shows schema errors only at build time, not in the editor, for cross-field rules (conditional alt, date order, duplicates). The CMS hints explain them.
- The status only updates after a rebuild. There's no scheduled rebuild, so "on sale" and "past" states change on the next publish or deploy. DEFERRED.

## Stabilization pass (2026-12-07)

Classifications: VERIFIED (executed and passed) / IMPLEMENTED BUT UNTESTED / BLOCKED / DEFERRED / NOT SUPPORTED.

| Item | Status | Notes |
|---|---|---|
| Independent review of `b46a9fa..5f690d7` | Done | No Critical or High findings. Medium and Low findings fixed below. |
| siteCopy values preserved | VERIFIED (file comparison) | All 21 keys present once, byte-identical. Rendering is not yet compared (TEST_PLAN B2). |
| Emptied optional groups (Auditions, Other Ways to Give boxes) | IMPLEMENTED BUT UNTESTED | `stripBlank` drops objects left empty. Before, `auditions: {}` created a never-expiring "TBA" audition listing, and an emptied Donate box failed on "heading". |
| FAQ placement docs | IMPLEMENTED BUT UNTESTED | Contact shows every non-Venue FAQ, including Auditions (unchanged behaviour). Guide, hint, description and schema comment corrected. |
| Pinned FAQs (parking, location, showtimes, ticket prices) | IMPLEMENTED BUT UNTESTED | `src/utils/faqs.ts#getPinnedFaq`. A deleted pinned FAQ fails the build with a restore instruction instead of silently vanishing. Used by VenueInfoStrip, Visit and the show and event pages. |
| Eastern Time for date logic | VERIFIED (unit), build untested | `venueToday` and `venueWallClockToUtc`. 13 DST and midnight checks pass under 4 machine time zones. Added to CI. |
| Social-share image alt | IMPLEMENTED BUT UNTESTED | `og:image:alt` uses the poster or image description only when the poster or image is the share image |
| OAuth login secret | Findings documented, rotation is an owner action | RELEASE_CHECKLIST section 6. Not committed and not logged. The Netlify variable is not marked secret, so rotate it. |
| Scheduled rebuilds | DEFERRED | Approach, frequency and cost notes in RELEASE_CHECKLIST section 7 |
| Build, astro check, dist check, before/after, CMS acceptance tests | BLOCKED | Project rule: the operator runs npm, npx and astro in WSL |
| Gallery file names from long descriptions | DEFERRED | Cosmetic |
| Hiding the Media tab | NOT SUPPORTED | Decap 3.19 |

## Release close-out (2026-12-07, live at `a4bf859`)

Classifications: VERIFIED / FAILED / BLOCKED / DEFERRED / ACCEPTED LIMITATION.

| Item | Status | Evidence / next step |
|---|---|---|
| `astro check`, build, `check-dist`, venue-time tests | VERIFIED | Operator, WSL, at `1134616`. 0 errors, 29 pages. |
| CI on `1134616` and on the pushed docs commits | VERIFIED | GitHub Actions green |
| Netlify deploy serving the new CMS config and content | VERIFIED | HTTP checks of `/admin/config.yml` and the event page |
| siteCopy values preserved | VERIFIED (file comparison) | Rendered comparison pending, see the next row |
| Rendered before/after comparison vs `b46a9fa` | VERIFIED | 30 of 35 identical. The 5 differences are intended or build-time noise (TEST_PLAN). |
| Validation behaviour: poster alt, duplicates, dates/times, callback, on-sale, placeholders, FAQ category, pinned FAQ, email | VERIFIED | 10/10 headless build tests stop with the expected message |
| New Board/Gallery/FAQ entries render, as written by the CMS | VERIFIED (build/render) | Headless. The interactive CMS save (CMS-01 in the UI) is still a browser test. |
| CMS browser tests (TEST_PLAN section 3, D2–D4): CMS-01 saves, pickers, image upload, workflow | BLOCKED | Needs Wesley signed in, using the local backend. No browser tool is available to the agent. |
| How the release reached `origin/main` | VERIFIED | GitHub Desktop UI on this workstation, as `wesdevpro` (RELEASE_CHECKLIST section 8) |
| OAuth secret | ACCEPTED LIMITATION until the owner rotates it | Exposure not confirmed. The variable isn't marked secret. Rotation is precautionary (RELEASE_CHECKLIST section 6). |
| Dependency advisories (17 packages, 3 critical) | VERIFIED (fixed locally, not yet pushed) | Down to 4 vulnerable packages, 0 critical (`d3e87ba`). All checks pass and the output is unchanged ([DEPENDENCY_AUDIT_2026-12.md](../security/DEPENDENCY_AUDIT_2026-12.md) section 6). |
| @hapi/joi advisory | ACCEPTED LIMITATION | No patched release. Dev-only (local CMS proxy). |
| astro ≤7.4.6 advisory (moderate) | VERIFIED (fixed locally, not yet pushed) | Updated to astro 7.4.14 on Node 22.23.5. `npm audit --omit=dev` reports 0. All checks pass, and the output changed only in the generator tag ([DEPENDENCY_AUDIT_2026-12.md](../security/DEPENDENCY_AUDIT_2026-12.md) section 6a). Local dev now needs Node ≥22.23.4. |
| daisyui 5.6 → 5.8 | DEFERRED | Held back: it changes component CSS. Needs a visual review. |
| esbuild install script blocked | ACCEPTED LIMITATION | npm 11 default policy. Nothing needs it. |
| Testimonials are never rendered on the site | ACCEPTED LIMITATION (pre-existing) | The collection is unused at the baseline too. The CMS description and guide now say so. Adding a testimonials section is a separate feature. |
| Scheduled rebuilds | DEFERRED | RELEASE_CHECKLIST section 7 |
| Gallery file names from long descriptions | DEFERRED | Cosmetic |
| Media tab can't list section images | ACCEPTED LIMITATION | Decap 3.19 |
| Square-bracket text blocks publishing | ACCEPTED LIMITATION | Documented in the guide |
| Branch protection on `main` (require CI) | DEFERRED | Recommendation in RELEASE_CHECKLIST section 8 |
