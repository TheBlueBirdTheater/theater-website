# 11: Release readiness, round two

January 1, 2027 · Branch `feat/quality-round-2`, commit `482adcb` · Local build, **not pushed or deployed**
Customer task: on a phone, find the next show and buy two tickets, up to the Ludus handoff
Compared with: the live site, commit `0d5e4dc`

## Verdict: cannot determine

The pages are ready for a pull request. No P0 or P1 problem was found, and nothing is worse than the live site in the independent comparison. Nobody has yet confirmed three things that happen outside the site: a Ludus checkout, a delivered form message and a newsletter sign-up. Until a person does, this report cannot say "ready".

These gaps exist on the live site today. This release does not create them.

## How it was checked

An independent reviewer audited the new build without being told who built it, why, or what earlier audits said. Two correction rounds followed, the most the workflow allows.

- **Round one** was retested by that reviewer.
- **Round two** and the last speed fix were tested only by the builder. That part is self-review, not independent.

## Compared with the live site

| ID | Live site problem | New build |
|---|---|---|
| R2-01 | "See you next season" on January 1 | Fixed |
| R2-02 | First screen never says where the theatre is | Fixed |
| R2-03 | Homepage repeats itself | Partly. About a quarter shorter on phones (7,698 to 5,933px) |
| R2-04 | Tickets page offers "buy online" with nothing on sale | Partly. Box hidden. *Let It Be Art!* is not mentioned there until its plans are confirmed |
| R2-05 | "Auditioning Now" with none open | Fixed |
| R2-06 | No clear confirmation after a form | Partly. Thank-you page added, no reply time |
| R2-07 | Memberships with no link or price | Open, needs the theatre |
| R2-08 | Empty "Archival photo" box | Fixed |
| R2-09 | History out of order | Fixed |
| R2-10 | No parking or access specifics | Open, needs the theatre |
| R2-11 | Junior OPTP cost and rehearsals missing | Partly. Sign-up link added |
| R2-12 | Ludus fee amount missing | Partly. The fee is mentioned, without an amount |
| R2-13 | Singalong 6:00 or 7:00 PM | Open, needs the theatre |
| R2-14 | Privacy page incomplete | Open, legal wording |
| R2-15 | Rental form accepts past dates and any group size | Fixed |
| R2-16 | Uneven, plain desktop pages | Fixed |
| R2-17 | Small labels and long footer | Partly when reviewed. Phone header labels and footer links were enlarged afterward |
| R2-18 | Empty gallery listed, no logo download | Fixed |

**Reviewer's count:** 8 fixed, 6 partly, 4 unchanged, 0 worse.

The reviewer also found four things the live site did better. All four were then added: rental capacity near the top, the phone and email card before the ticket questions, an honest button on Visit, and the line about hosted events on Shows.

### New problems the audit found in this build

| ID | Problem | Result |
|---|---|---|
| N-02 | A sold-out performance was named only on the show's own page | Fixed, on the homepage and Tickets too |
| N-03 | Privacy and Terms had no heading styles | Fixed |
| N-05 | Posters cropped on cards | Fixed |
| N-07 | Buttons opened Ludus without saying so | Fixed for tickets, audition updates and giving levels. "Give Now" itself does not name Ludus; the text below it does |
| N-10 | Closed shows had maps and parking | Fixed. One closed audition page stays in the sitemap |
| N-11 | Rental form wording and limits | Fixed, except a reply time |
| N-01, N-04, N-06, N-08, N-09, N-12 | Facts or legal wording | Need the theatre, see below |

### Scores

Same on both versions, because the scorecard covers clarity and basic operation, which were already sound.

| Route, phone | Clarity | Usability | Operations |
|---|---|---|---|
| Ticket task | 10/10 | 4/4, 4 of 8 checks testable | Not testable here |
| Rentals | 8/10 | 8/8, 8 of 10 testable | 1/1, 1 of 10 testable |

### Design, as rated by reviewers

The two columns come from different reviewers, so read them as a guide. Phone / desktop.

| Page | Live | New |
|---|---|---|
| Home | mixed / mixed | strong / strong |
| Shows, nothing on sale | mixed / weak | strong / mixed |
| Tickets | weak / weak | mixed / mixed; strong / strong when on sale |
| Visit | mixed / mixed | strong / mixed |
| About | mixed / weak | mixed / strong |
| Auditions, Volunteer | mixed / mixed | strong / strong |
| Rentals, Contact | mixed / mixed | strong / strong |
| Archive | strong / strong | strong / strong |
| Junior OPTP | strong / mixed | mixed / mixed, for missing facts |
| Donate | mixed / mixed | mixed / mixed |

### Speed

Lighthouse, mobile, middle of three runs, on the same computer.

| Page | Live version | New |
|---|---|---|
| Home | 98 | 98 |
| Tickets | 100, last round | 100 |
| Past show | 94, last round | 94 |
| Rentals | 99 | 97 |
| Archive | 99 | 99 |

Accessibility, best practices and SEO score 100 on all five. Rentals lost two points to a larger photo.

### Builder's tests

- 28 pages now, and 34 pages in a pretend March 2027 with shows on sale: no sideways scrolling from 280 to 1920px, none at 320px with doubled text, no automated accessibility errors and no script errors. The last photo change was retested on the first set only.
- Keyboard focus is visible on every page checked. All date, sign and failure-message tests pass.

Before and after pictures: `/home/wesdevpro/website-audits/bluebirdtheater/2027-01-01-round-2-after/before-after/`. The full audit is one folder up.

## A person must check

| What | How |
|---|---|
| Ludus checkout | On a phone, pick two seats, read the price and fee, stop before paying |
| Contact and Rentals forms | Send one of each and confirm who receives it |
| Newsletter | Sign up once with a staff address |
| Real devices | One iPhone, one Android, one screen reader. Only Chromium was used here |
| CMS | Open Homepage and Labels at `/admin` and save a small change |

## Questions for the theatre

1. **Is *Let It Be Art!* still planned for 2027?** The homepage lists it with dates to be announced.
2. Is Ronald Rand a "U.S. Cultural Ambassador" (page) or "Goodwill Cultural Ambassador" (poster)?
3. Is "50+ Junior productions" right? One each summer since 1981 would be at most 46. "150+" also has no source on the site.
4. What does Junior OPTP cost, and how much rehearsal time does it take?
5. How do people buy a membership, and for how much?
6. Who receives form messages, and how soon do they reply?
7. Where should people park, and what access is there for wheelchairs and hearing?
8. How much is the Ludus fee?
9. Was the 2026 Singalong at 6:00 PM (poster) or 7:00 PM (listing)?
10. Who can approve privacy wording that covers the rental form and the map?
11. Are there parental releases for the Junior cast photo?

## Backlog

- Take closed audition pages out of the sitemap.
- Donate is still dense.
- About and Contact sit under "Venue Info" in the desktop menu. Left alone because the owner chose that structure.
- Review the npm vulnerability notices.

## Release steps, each needing approval

1. Push the branch and open a pull request. This creates a preview, not a live change.
2. Look at the preview on a phone.
3. Merge. **This publishes the live site.**
4. Do the checks above on the live site.

**To undo:** in Netlify, open Deploys, choose the previous deploy and select "Publish deploy".
