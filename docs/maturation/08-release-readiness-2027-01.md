# 08: Release readiness, January 2027

Date: January 1, 2027 · Branch `feat/full-site`, commit `dd106f0` · Local production build, not deployed
Customer task: **buying two tickets to the next upcoming performance on a phone**, up to the Ludus handoff
Baseline: [04-baseline-2027-01.md](04-baseline-2027-01.md) · Tools: Chromium, axe, Lighthouse 13.9.1
Reviewer: a fresh agent that had not seen the builders' reasoning. The fixes to its findings, the retests and the scores below were done by the builder, so those parts are **self-review, not independent**.

## What this means for customers

The site no longer sells a show that has closed. On a phone, the next event's title, date, time and ticket status are on the first screen. When nothing shows that tickets exist yet, the site says so instead of offering a button that leads nowhere useful.

**Verdict: cannot determine.** Nobody has confirmed a Ludus checkout or a received form message on this build, and neither can be tested from here.

**Must happen before release**

1. Done after this report was first written: *Bluebird Sings! Praise*, which was mock-up content, is hidden as a draft. The homepage now shows its "between shows" wording. The scores and screenshots here were taken with it visible.
2. A person completes the Ludus check and the form check under "Not checked".

**No P0 was found.** Both P1 findings from the independent review are fixed.

## Compared with the baseline

| ID | Baseline finding | Now |
|---|---|---|
| F1 | Closed show sold as current; rebuild job reported false success | Fixed in the build. The weekly rebuild starts once this is merged, and fails visibly if it cannot run |
| F2 | Next event has no price and its button loses the event | Fixed in the site. The event still has no price or Ludus number, so it says "Ticket details coming soon" |
| F3 | A rebuild would contradict itself and drop 2026 pages | Fixed. All seven show and event pages build |
| F4 | No hero button visible on short landscape phones | Fixed at 568x320, 667x375 and 844x390 |
| F5 | Menu locks the page after rotating | Fixed. Retested from 820 to 1180px |
| F6, F7 | Undated show had a buy button; search data said everything was in stock | Fixed |
| F8 | Poster pushed the facts down on phones | Fixed. Title, date and ticket status come first |
| F9 | Statistics animated through false values | Fixed. They are static |
| F10 | Contrast, focus, keyboard and 200% text failures | Fixed, except a 29px overflow on `/rentals/` at 320px with 200% text |
| F11 | Rental form preselected answers; no reply time | Partly. Answers start blank. Reply time needs the theatre |
| F12 | No sold out, postponed or cancelled status | Fixed, for a whole production or one performance |
| F13 | Failed publishes were silent | Built, but not yet run on GitHub |
| F14 | Button labels did not match where they went | Fixed |
| F15 | Large share images, no long caching, security policy report-only | Images and caching fixed. The policy stays report-only until checkout is tested |

### Ticket task, phone

| Section | Baseline | Now | Coverage now |
|---|---|---|---|
| A. Clarity | 4/10 | 9/10 | 10/10 |
| B. Usability | 0/1 | 1/1 | 1/10, the rest happens inside Ludus |
| C. Operations | Unscored | Unscored | 0/10, needs theatre and Ludus records |

The one clarity check still failing is A3a: the next event has no price. This is an internal rubric, not an industry benchmark.

### Lighthouse, mobile, median of three

| Page | Baseline (live site) | Now (local build) | Largest paint, now |
|---|---|---|---|
| Home | 100 | 98 | 2.10 s |
| Tickets | 88 | 100 | 1.50 s |
| Show page | 84 | 94 | 2.93 s |
| Event page | 86 | 99 | 2.03 s |

Accessibility and SEO are 100 on all four. Best practices is 92 on Tickets, from console and browser-issue warnings, and 100 elsewhere. The show page is one point below the target of 95. The home page is two points lower than before, and its largest paint went from 1.69 s to 2.10 s. Live and local results are not strictly comparable, so measure again on the deploy preview.

### Screenshots

Same pages and sizes, in `/home/wesdevpro/Sources/BlueBird/concepts-2027-01/`: `baseline/` is before and `after/` is now.

## Independent review: twelve findings

| # | Priority | Finding | Result |
|---|---|---|---|
| 1 | P1 | An event with dates months apart could lead the homepage as "Now Playing" | Fixed. The next performance decides |
| 2 | P1 | "Get Tickets" without evidence of tickets, and a loop | Fixed |
| 3 | P2 | No way forward if the Ludus box does not load | Fixed. Direct link above the box |
| 4 | P2 | Menu icon vanished on keyboard focus | Fixed |
| 5 | P2 | Calendar menu preselected a past performance | Fixed |
| 6 | P2 | A fully postponed or cancelled run later read as "Past" | Fixed |
| 7 | P2 | Search data could say a cancelled performance was going ahead | Fixed |
| 8 | P2 | Failure message could wrongly say the site had not updated | Fixed |
| 9 | P3 | CMS did not enforce the sign's text limits | Fixed |
| 10 | P3 | Closing show stayed "next" after it started | Fixed at the next build; see below |
| 11 | P3 | Ticket copy contradicted the page | Fixed |
| 12 | P3 | Rentals lists "Parking" although the FAQ describes street and public parking | **Open.** The theatre must confirm |

Findings 1, 2, 5, 6, 7 and 10 were retested in builds with faked dates and test shows. One of two correction rounds was used.

Known limit: the site checks itself every Monday, so between publishes "next show" and on-sale text can be up to a week out of date. Ticket buttons hide themselves when a run ends.

## Not checked

| What | Why | Who, and how |
|---|---|---|
| Ludus checkout | Ludus blocks automated browsers | Theatre: open a show on a phone, choose two seats, check the price and fees, stop before paying. Also confirm the ticket box on Tickets loads |
| Form delivery | No real forms were submitted | Theatre: send one contact and one rental message from the deploy preview and confirm who receives them |
| Newsletter sign-up | Runs inside Ludus | Theatre: sign up once with a staff address |
| CMS editing | Needs a signed-in editor | Editor: mark a test draft sold out and check the preview |
| GitHub checks and alerts | Nothing has been pushed | Administrator: open the pull request and read the run |
| Real phones, Safari, Firefox, screen reader | Only Chromium was used | One iPhone and one Android; VoiceOver on home, show and Tickets |
| 11 npm vulnerability notices | Not reviewed | Developer, before release |

## Needed from the theatre

| Question | Why it matters |
|---|---|
| Ludus number and price for each upcoming show | Turns on its ticket button |
| Who receives form messages, who covers for them, and a realistic reply time | Forms give no expectation today |
| Parking arrangements | Finding 12 |
| Sources for "150+" and "50+" productions | Public claims |
| Updated *Once Upon a Singalong* artwork | The old poster is still in use |
| Approval of the new hero artwork | It now leads the site |
| Junior OPTP 2027 dates and photo releases | Current wording is general |

## Release steps, once approved

1. Hide *Bluebird Sings! Praise*. Done.
2. Push the branch, open a pull request and let the checks run.
3. Do the Ludus, form and phone checks on the deploy preview. Ludus must allow the preview's address for its box to load there.
4. Merge. Netlify publishes.
5. Add the `PUBLISH_ALERT_USER` variable. The rebuild hook and its `NETLIFY_REBUILD_HOOK` secret are in place. Run the scheduled rebuild once by hand.
6. Look at home, Tickets and one show page on the live site.

**To undo a release:** in Netlify, open Deploys, choose the previous one and select "Publish deploy".

If the full site has to wait, `fix/closed-show-lifecycle` can go first. It only stops the live site selling the closed show.
