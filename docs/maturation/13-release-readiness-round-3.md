# Release readiness, round three (January 1, 2027)

Branch `feat/quality-round-2`, not pushed. The live site is unchanged.

**Verdict: ready for the pages and on-site steps tested.** Cannot determine: Ludus checkout, Ludus sign-up forms, donations, and whether form messages arrive. Ludus blocks automated browsers, and no form was submitted. A person must try those.

## Before publishing

1. The owner looks at the new design and says yes. It was chosen while they slept.
2. The theatre confirms *Let It Be Art!* is still planned for 2027, or it is unpublished in the CMS. It is now the first ticket on the homepage.
3. The theatre confirms memberships "can be purchased online", or that sentence is removed. It is on Volunteer and in the Contact questions, and no online link is known.
4. Releases are found for the children in the Junior cast photo, or the photo is replaced. It is already live on the same two pages.

Items 2 to 4 are also true of the live site today. Publishing makes them more visible, not new.

## Findings

An independent reviewer audited the build and retested it after the first round of corrections. The second and last round was checked by the builder, not by the reviewer.

| ID | Finding | Status |
|---|---|---|
| R3-01 | Ticket words broke in the middle | Fixed. Every word on 16 pages checked at 15 widths from 320 to 430px, and at 390px with 200% text. At 360px with 200% text, a few long words and the email address still wrap |
| R3-02 | Volunteer button landed above the form | Fixed, confirmed by the reviewer |
| R3-03 | Quiet months hid the announced show | Fixed on Tickets. On the homepage the opening screen now links to "Coming up in 2027", where the show is first. It is not named in the opening text until the theatre confirms it |
| R3-04 | What's On opened with rental text | Fixed, confirmed |
| R3-05 | One homepage door left alone at 1024px | Fixed, confirmed |
| R3-06 | Membership sold "online" with no link | **Open: theatre must answer** |
| R3-07 | Cards that looked clickable and were not | Fixed. Sponsor cards now open the contact form |
| R3-08 | The look stopped under the page title | Mostly fixed. Donate gained posters and colored sponsor cards. Contact, Press Kit and Newsletter stay plain on purpose, because people go there to read or type |
| R3-09 | Closed audition page was bare | Fixed, confirmed |
| R3-10 | Next show appears twice on the homepage | Kept: the second adds the poster and story |
| R3-11 | Names differ between menu and pages | Mostly fixed. The header menu is the owner's choice |
| R3-12 | No direct email sign-up link if Ludus fails to load | Open: needs the address from the Ludus account. Email and phone are offered there |
| R3-13 | The opening picture is not the real building | Owner's choice |
| R3-14 | One production photo carries the site | Open: needs theatre photos |
| R3-15 | The "On Stage" job opened the volunteer form | Fixed: opens Auditions |
| R3-16 | Tickets listed meetings and auditions | Fixed: only performances are listed there |

## Checks run on the final build

| Check | Result |
|---|---|
| `astro check`, build, `check-dist` | 0 errors, 29 pages, passed |
| Automated page test (accessibility, overflow, errors) | 28 pages with today's content and 34 with test shows on sale: 0 problems |
| Date, marquee and failure-message tests | 13, 26, 6 and 6 checks passed |
| Keyboard | Every stop visible with a focus mark on six pages, phone and desktop. Run before the last round |
| Lighthouse on phones, 3 runs each | Home 97, Donate 99 on the final build. Shows 97, Tickets 99, Volunteer 99, Junior 99, Visit 97, a show page 98 and Gallery 92 before the last round. Accessibility and best practices 100 everywhere |
| Not run | Ludus, form delivery, screen reader, real phones, Safari and Firefox |

Gallery stays out of search engines until it has photos, so its search score is low on purpose.

## Compared with the live site

Pictures are outside the repository, in `website-audits/bluebirdtheater/2027-01-01-round-3/before-after/`.

- **Better:** energy and color on every page; a clear door for each kind of visitor; volunteer jobs that start a message; three steps for Junior OPTP parents; announced shows on the Tickets page; show pages with a curtain.
- **Same:** marquee, logo, header, phone menu, ticket route to Ludus, dates and prices.
- **Cost:** the homepage's main picture appears in about 2.3 seconds on a slow phone. That is inside the 2.5 second target.

## Later

- Photos of adults performing, the lobby and the audience.
- Direct Ludus sign-up address.
- Review of the npm vulnerability report.
- `PUBLISH_ALERT_USER`, so a named person hears when a publish fails.
- Answers listed in [12-concepts-round-3.md](12-concepts-round-3.md), under "Still unknown".
