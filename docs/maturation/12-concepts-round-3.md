# Round three: three livelier concepts, and the one that was built

1 January 2027. The owner rejected the round-two look: "this looks bad, we want the theater to be fun."
They then asked for a full concept audit of the site, its visitors' routes and the theatre's own needs, with Claude choosing and building while they slept.

## What the research showed

**Nine theatre sites** were captured and compared (New Victory, Children's Theatre Company, Polka, Unicorn, Little Angel, Dallas Children's Theater, Omaha Community Playhouse, Bristol Old Vic, Grand Rapids Civic). The lively ones share five things:

1. Whole blocks of bright color, not small accents.
2. Their own show art, used large.
3. People performing, not empty rooms.
4. Shapes that are not plain rectangles: waves, tilts, cut corners.
5. One big entrance per kind of visitor.

Round two had none of the five outside the marquee.

**Why people come, or do not:**

| Finding | Source | What it changed here |
|---|---|---|
| Price and time are the main barriers to going | [Drexel thesis](https://researchdiscovery.drexel.edu/esploro/outputs/graduate/Motivations-and-barriers-to-theatre-attendance/991014825949504721) | Prices, times and parking stay on the homepage |
| Parents ask about cost, rehearsals, what an audition involves, and their own part | [Bellevue Youth Theatre](https://bellevuewa.gov/sites/default/files/media/pdf_document/byt-casting-policy-and-faqs.pdf), [University of Utah Youth Theatre](https://www.youththeatre.utah.edu/faq-2) | The Junior page became three dated steps and a parents' section. Cost and rehearsals are still unknown (see below) |
| First-time auditioners are nervous because they do not know what will happen | [Ludus](https://spotlight.ludus.com/?p=403), [StageMilk](https://www.stagemilk.com/?p=41812) | "Never done this before?" answers three questions in the open, above everything else |
| Volunteers come when asked directly and shown clear jobs | [OnStage Blog](https://www.onstageblog.com/columns/2016/10/3/volunteers-wanted-part-1) | Six job tickets, and a button that opens a message to the theatre instead of Facebook |
| Younger adults follow social media more than email | December research, `02-research.md` | Facebook sits beside the email sign-up |

## Routes through the site

| Visitor | Before | Now |
|---|---|---|
| Ticket buyer, show on sale | Marquee, then the ticket button | Unchanged, with the poster on the curtain straight after |
| Ticket buyer, no dates | Email list only | Email list or Facebook, the year ahead as tickets, last season's posters |
| Parent | Ages and two dates in a list | Three steps in order, then who to ask |
| First-time auditioner | Answers closed at the bottom | Answers open at the top |
| Volunteer | Main button left for Facebook | Main button opens the contact form with "Volunteering" chosen |
| Renter | Far down the homepage | One of four doors near the top |
| Donor | Long page of small panels | Levels first; less common ways to give are closed until wanted |
| The theatre's volunteers | Every message arrived looking alike | Each message can say what it is about, so it can be passed on. A [season checklist](../cms/SEASON_CHECKLIST.md) says what to update and when |

## The three concepts

All use the same facts and images and keep the marquee, logo, header and phone menu. Pictures are outside the repository, in `concepts-2027-01-round-3/`.

| | A. Curtain up | B. Poster wall | C. Paper stage |
|---|---|---|---|
| The eye meets first | A red velvet curtain with the next poster in a spotlight | A yellow wall of colored ticket stubs | A paper-cut scene with drawn props |
| Evidence shown | One poster | Last season's five real posters | Illustration |
| Strongest at | Belonging to this building | Energy, and using art the theatre already has | Charm for young children |
| Weakest at | Everything is red; quiet months look the same as busy ones | Large empty color blocks in the first draft | Drawn props look generic, and adults' plays do not fit |
| Work for volunteers | Low | None: posters and tickets fill themselves | New drawings each season |

**Chosen: B, with A's curtain.** B is the most fun, and its energy comes from the theatre's own posters, so it stays true without new photography. The curtain is used where a show is being presented: the next show on the homepage and every show's own page. Its scalloped edge tops every other page, which ties the color blocks to the building.

What would change this choice: a set of approved photographs of adults performing would make a photo-led design possible.

## The rules of the look

- **Color comes from the posters and the cast photo:** yellow `#FECC32`, red `#C3161F`, purple `#5D29A7`, blue `#1F5FA8`, green `#315E24`, pink `#F9C9D1`. Each is a `.tone-*` class that sets readable text with it.
- **Each page has its own color.** Shows yellow, Tickets red, Donate red, Auditions purple, Junior OPTP green, Rentals, Visit and Contact blue, Volunteer pink. The homepage doors use the color of the page they open.
- **Oswald, the marquee's lettering, is now the heading face.** Fraunces stays in the name and the opening section.
- **Tilt means "pinned up".** Posters, photos and tickets tilt. Text blocks, forms and prices do not.
- **Calm where people read or type.** Forms, questions, prices and legal pages stay on cream.

## Choices made while the owner slept, and how to overrule them

| Choice | To change it |
|---|---|
| Concept B with A's curtain | Say "use A" or "use C". The content and routes stay, and only the look changes |
| Homepage door titles: Get on stage, Lend a hand, Rent the theatre, Keep it going | CMS: Pages, Get Involved |
| Headings "Never done this before?", "Pick a job", "How a Junior summer works", "Before you come" | CMS: Pages |
| The homepage no longer has a photo of the seats | The photo is on Rentals |
| The contact form gained an optional "What is this about?" | Remove `TOPICS` in `src/pages/contact.astro` |

## Still unknown: only the theatre can say

Junior OPTP cost, rehearsal times and 2027 dates. Whether children need their own ticket, and from what age. Typical running time. Whether *Let It Be Art!* is happening in 2027. Who reads form messages, and how fast they can answer.

**The Junior cast photo shows identifiable children and no release is on record.** It is already on the live homepage and Junior page, and appears on the same two pages here. If releases cannot be found, replace `src/assets/images/junior/junior-optp.jpg`. The design works with any wide stage photo.
