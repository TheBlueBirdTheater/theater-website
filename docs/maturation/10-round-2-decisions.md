# 10: Round two, decisions made overnight

January 1, 2027. The owner asked Claude to finish without stopping and to answer open questions. These are the answers, so each can be changed.

| Audit finding | Decision | To reverse it |
|---|---|---|
| R2-01 "See you next season" on January 1 | Sign now says "See You Soon". The empty "Coming 2028" section stays hidden until it has a show | CMS: Pages, Homepage |
| R2-02 First screen never says where | "Orangeburg, SC" under the name on every page, and "Orangeburg's community theater" in the opening text | `NavBar.astro`, CMS |
| R2-03 Homepage repeats itself | One newsletter section, one introduction. Shows and auditions now come before board meetings | `index.astro` |
| R2-04 "Buy online" with nothing to buy | The Ludus box appears only while a show is on sale. The link to Ludus always stays | `tickets.astro` |
| R2-05 "Auditioning Now" with none open | The heading appears only when auditions are open | `auditions.astro` |
| R2-06 No confirmation after a form | Both forms now lead to a thank-you page with the phone number and email. No reply time is promised | CMS: Labels |
| R2-07 Memberships with no form or price | The claim stays. The text now says who to ask for the form and prices | CMS |
| R2-08, R2-09 Empty photo box, years out of order | Box removed. History runs from 1916 to 2019 | `about.astro` |
| R2-11 Junior button repeats the page | It now opens the audition updates form | `junior-optp.astro` |
| R2-12 Typical prices leave out fees | The answer now says Ludus adds a fee shown before paying | CMS: FAQs |
| R2-15 Rental form | Past dates are blocked, and the 175-guest limit is shown. "Parking" became "Street and public parking nearby", matching the FAQ | CMS: Rentals |
| R2-16, R2-17 Plain, uneven pages | Concept C | [09-concepts-round-2.md](09-concepts-round-2.md) |
| R2-18 Empty gallery, no logo download | The gallery is left out of `llms.txt` while empty. The logo can be downloaded | `press-kit.astro` |

**Photo change:** the homepage history photo was replaced. The old one has garbled neon letters and looks altered. The new one is the real storefront, already used on Rentals.

**Removed from the CMS**, because the design no longer shows them: the small headings above the History, Newsletter, Get Involved and Rentals sections, and the homepage Welcome section, which repeated the history text.

**After the independent audit:** posters show whole on cards, ticket buttons that leave the site say "Get Tickets on Ludus", sold-out performances are named on the homepage and Tickets, and closed shows no longer carry a map. Results are in [11-release-readiness-round-2.md](11-release-readiness-round-2.md).

## Left for the theatre

| Finding | Question |
|---|---|
| R2-10 | Where exactly can people park, and is there step-free entry, accessible seating or a hearing system? |
| R2-11 | What does Junior OPTP cost, and what rehearsal time does it take? |
| R2-12 | How much is the Ludus fee? |
| R2-13 | Was the 2026 Singalong at 6:00 PM (poster) or 7:00 PM (listing)? |
| R2-14 | May we update the privacy page to cover the rental form, form handling and the map? This is legal wording, so it was not changed |
| R2-06 | Who receives form messages, and how soon do they reply? |
| R2-01 | Is *Let It Be Art!* still planned for 2027? |
| Photos | Are there parental releases for the Junior cast photo? It was already on the site and is now shown somewhat larger on the homepage |
