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
| newTabLabel, motionPauseLabel, motionPlayLabel | Screen readers and the hero pause button | **Labels & Accessibility Text** |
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

## Proposed implementation

| Step | Items | Type | Risk |
|---|---|---|---|
| 1 | CMS-01, CMS-03, CMS-04, summaries, `collapsed`, preview off, descriptions, image-field hints, label and hint rewrites | Config-only | Low. It's the same YAML. |
| 2 | Sidebar regroup into Pages / Settings (section 2) | Config-only | **Done 2026-12-07.** No open `cms/*` draft branches existed. |
| 3 | Split `siteCopy` (section 3b), CMS-05 | Code | Medium. Needs `astro check` and a build. |
| 4 | Date pickers (datetime widget) | Config, tested on a branch | Medium. Saved format must match the schema. |
| 5 | Editor guide (`docs/cms/EDITOR_GUIDE.md`) | Docs | None |
