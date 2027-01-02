# Website Editor Guide

This guide is for volunteers who update the Blue Bird Theatre website. It assumes no technical background, and you don't need to know anything about GitHub beyond having an account.

A one-page **Quick Reference** is at the end of this guide. For what to update and when, see the [Season Checklist](SEASON_CHECKLIST.md).

---

## 1. Logging in

1. Go to **https://bluebirdtheater.netlify.app/admin/**. Once the site moves to its own domain, it's that address with `/admin/` on the end.
2. Click **Login with GitHub**.
3. Sign in with your GitHub account.
   - You need a free GitHub account, and a website administrator has to add you as a collaborator first.
   - If you sign in and see "not authorized" or an empty screen, ask an administrator to check you've been added.
4. The first time, GitHub asks you to allow access. Click **Authorize**.

**Everyone who can log in can edit everything.** The CMS has no "editor-only" or "shows-only" permissions. Only work in the sections you're responsible for.

## 2. Finding your way around

The left sidebar lists everything you can edit, in this order:

| Sidebar item | What it controls |
|---|---|
| **Shows** | OPTP season productions: one entry per show |
| **Events** | Concerts, sing-alongs, guest and special events: one entry per event |
| **Pages** | The text of each page: Homepage, Newsletter, About Page: History, Stats Band, Auditions & Junior OPTP, Get Involved, Donate, Rentals, Press Kit |
| **FAQs** | Questions and answers. The **Category** picks which page each one appears on. |
| **Photo Gallery** | Photos on the Gallery page |
| **Board & Staff** | People on the About page |
| **Testimonials** | Audience quotes. **Not shown on the website yet**; saved for a future section. |
| **Donate Page: Why Give Cards** | The short "why give" cards on the Donate page |
| **Settings** | Contact Details & Social Links, Footer, Labels & Accessibility Text, Ticketing & Forms (Ludus) |

Along the top of the screen:
- **Contents:** the sidebar view described above.
- **Workflow:** your unpublished changes (see section 4).
- **Media:** see section 6. You'll rarely need it.

Shows and Events can be **sorted** (title, season) and **grouped by season** using the controls above the list. FAQs can be **filtered by category**.

### Reading a form

- **Bold labels** are the field names. The grey text under a field explains what it does and where it appears on the site.
- Required fields are marked. Optional fields say **"Optional"** in their help text.
- Some sections, such as **Accessibility** and **Auditions for This Show**, start **collapsed**. Click the heading to open them.
- Fields starting with **"Advanced:"** are for search engines and social media. You can usually leave them empty.
- There's no live preview pane. To see the result, publish and check the website (section 4).

## 3. Common tasks

### Add a new show

1. Click **Shows**, then **New Show**.
2. Fill in, top to bottom:
   - **Show Title**: as it appears on the poster. The page's web address is made from this the first time you save, and it doesn't change later, even if you edit the title.
   - **Season**: the 4-digit year, e.g. `2027`.
   - **Performed By**: leave empty for an OPTP production. For a visiting group, choose that and fill in **Visiting Group Name**.
   - **Synopsis.**
   - **Poster** and **Poster Description**. See "Add or change a poster" below.
   - **Performances**: click **Add** once per performance, and pick the date and start time. You can add them in any order; the site sorts them by date.
   - **Tickets Go On Sale**: optional. If you set it, it must be on or before the last performance.
   - **Ludus Show Number**: from the ticketing system. Leave empty until tickets are set up.
   - Cast, Crew, Accessibility and Auditions as needed.
3. Click **Save**. This saves a **draft**. Nothing is on the website yet.
4. Publish it when it's ready (section 4).

### Add an event

The same as a show, under **Events**. Each **Dates & Times** row is one day, and it can have several **Start Times**.

### Add or change a poster or event image

1. In the **Poster** (or **Image**) field, click **Choose an image**.
2. Pick an existing picture, or click **Upload** to add one from your computer.
   - Use a JPG or PNG under about 5 MB.
   - Use a descriptive filename, e.g. `steel-magnolias-poster.jpg`.
3. Fill in **Poster Description (for screen readers)**. **This is required whenever there's a poster, and the site won't publish without it.**
   - Describe what the poster shows, as if over the phone: *"Poster for Steel Magnolias showing six women in a beauty salon."*
   - Don't start with "image of".
4. If the licensing company requires one, fill in **Artwork Credit**, word for word.

### Mark something sold out, postponed or cancelled

Open the show or event and set **Sold Out, Postponed or Cancelled**. To mark only one performance, open that performance and set its **Status** instead.

| Choice | What visitors see |
|---|---|
| **Sold out** | "Sold Out" in place of the ticket button |
| **Postponed** | "Postponed", with the old dates shown only as "Originally planned for". No ticket button. The show stays under what's coming up |
| **Cancelled** | "Cancelled". No ticket button, and it leaves the homepage opening section |

- Use **Note for Ticket Holders** to say what happens to tickets already bought. The box office phone and email are added for you.
- **This does not change Ludus.** Stop or change sales there as well.
- When a postponed show gets new dates, enter them **and** clear the status. If the new dates are in another year, change the **Season** too.

### Post auditions

Audition details belong **on the show or event itself**. There's no separate auditions section.

1. Open the show and expand **Auditions for This Show**.
2. Add each **Audition Session** (date, start time, location) and fill in **What to Prepare**, sign-up link, contact email and callback date.
   - The callback date can't be before the first audition.
3. Publish. The show appears on the **Auditions** page automatically.
4. Auditions close by themselves after the last date, or when the show is over. To close them sooner, turn on **Close Auditions Now**.

The general text on the Auditions page lives in **Pages → Auditions & Junior OPTP**.

### Add gallery photos

**Photo Gallery → New Photo.** Upload the photo and fill in its **description**: what's in the picture, for people who can't see it. The description is also how the photo is named in the list.

### Add or update board and staff

**Board & Staff → New Person** (or click a name).
- Choose **Board of Directors** or **Staff** under Group.
- A photo is optional.
- To remove someone, see "Deleting" in section 5.

### Add an FAQ

**FAQs → New FAQ.** Pick the **Category**. It decides where the FAQ appears:

| Category | Appears on |
|---|---|
| Auditions | Auditions page and Contact page |
| Get Involved | Contact page |
| Tickets | Tickets page and Contact page |
| Venue | Visit page |

Four FAQs are also shown in fixed spots: **"Where do I park?"**, **"Where is the Blue Bird Theatre located?"**, **"What time do performances start?"** and **"How much do tickets cost?"** (on the homepage, the Visit page and/or every show and event page). You can edit their wording, but **don't delete them**. If one is deleted, the website stops updating (it keeps showing the previous version) until an administrator restores it.

### Edit page text

Click **Pages**, then the page. Change the text and save.
- A **"small heading"** is the short line above a big title.
- **"Button text"** is the words on a button.
- Don't type square brackets like `[SHOW TITLE]`. The site treats bracketed text that starts with a capital letter as an unfinished placeholder and **refuses to publish** it. That includes ordinary text like `[Sold Out]`, so use parentheses instead: `(Sold Out)`.

### Hide a show without deleting it

Turn on **Hide From Website** at the bottom of the show or event and publish. It disappears from every page but stays in the CMS, so you can turn it back on later.

> **Hide From Website** is not the same as a **draft** on the Workflow board. A draft is an *unpublished change*. "Hide From Website" is a *published setting* that keeps an entry off the site.

## 4. Drafts, review and publishing

Every change goes through the **Workflow** board before it reaches the website:

| Column | Meaning |
|---|---|
| **Drafts** | Saved, but not ready. Only CMS users can see it. |
| **In Review** | Ready for someone to check. |
| **Ready** | Approved and can be published. |

To publish:
1. Open the entry, from the Workflow board or the sidebar.
2. In the top bar, set the status to **Ready**.
3. Click **Publish → Publish now**.
4. The website rebuilds itself. **This takes a few minutes.** Then refresh the page on the live site.

Good habits:
- Ask a second person to look at **In Review** items before publishing, especially dates, prices and names.
- To throw away an unpublished change, open it and click **Delete unpublished changes** (or **Delete unpublished entry** for a brand-new one). The published version is not affected.
- You can save several sections and publish them one by one.

### If the website doesn't update

If something you published breaks a rule (a missing poster description, a date in the wrong order, a bracketed placeholder), **the website refuses to rebuild and keeps showing the previous version.** Nothing breaks for visitors, but your change won't appear.

1. Wait 10 minutes and refresh with **Ctrl+F5** (Windows) or **Cmd+Shift+R** (Mac).
2. Still not there? Check what you changed against the rules in the help text, fix it, and publish again.
3. On GitHub, look under the repository's **Issues** for "A website update needs attention". It names the entry and the field to fix, and closes by itself once publishing works.
4. Still stuck? Contact the website administrator with **what you changed and when**. They can read the exact error message.

## 5. Deleting, mistakes and recovery

- **Deleting a published entry takes effect straight away.** It doesn't go through the Workflow board. Prefer **Hide From Website** for shows and events.
- **Nothing is ever truly lost.** Every published change is recorded with your name and the time. An administrator can restore any earlier version of any entry or page, including deleted ones. Tell them what was lost and roughly when.
- If you published a mistake, the fastest fix is usually to edit the entry again and republish.
- **Don't rename** shows, events or FAQs by changing their web address. The CMS doesn't offer this, and the administrator should handle it if it's ever needed.

## 6. The Media tab: a known limitation

The **Media** tab at the top of the CMS **only shows the social share images**. It can't list show posters, event images, gallery photos, board photos or history photos, because each of those is stored in its own section folder.

**Always add pictures from the image field on the entry itself** (Poster, Image, Photo). That field's **Choose an image** window shows all the pictures for that section and lets you upload new ones.

The CMS doesn't let us hide the Media tab, so it stays visible.

## 7. Past seasons (archived productions)

Once a season is two or more years old, an administrator moves its shows and events into the **archive**. This usually happens each January.
- Archived productions **disappear from the CMS sidebar**. **They are not deleted**: they're listed on the website's **Past Productions** page (`/shows/archive/`).
- To correct an archived show, ask the administrator.

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| Can't log in / "not authorized" | Ask an administrator to confirm you're a collaborator on the website's GitHub repository. |
| "Save" is greyed out or a field is red | A required field is empty or a value is in the wrong format. Read the red message under the field. |
| Published, but the site didn't change | See section 4, "If the website doesn't update". |
| A picture doesn't appear in the Media tab | Expected. Use the image field on the entry (section 6). |
| A show vanished from the CMS | It may have been archived (section 7) or hidden. Check the Past Productions page, then ask the administrator. |
| Two entries have the same name | The CMS automatically adds `-1` to the second one's web address, so nothing is overwritten. Delete the one you don't want, or tell the administrator. |
| An FAQ appears on the wrong page | Check its **Category** (section 3). |
| The changes on my Workflow board are someone else's | Everyone shares one board. Don't publish or delete other people's drafts without checking with them. |

---

## Quick Reference

| I want to… | Go to | Remember |
|---|---|---|
| Add a show | Shows → New Show | Poster needs a description. Pick dates with the calendar. Season = the year of the last performance (the later year if a run crosses New Year) |
| Add a concert or event | Events → New Event | One "Dates & Times" row per day. Season = the year of the last date (the later year if the dates cross New Year) |
| Post auditions | Open the show → Auditions for This Show | No separate auditions section |
| Announce a show before its dates are public | Shows or Events → turn on “Dates To Be Announced” | The site says “Dates to be announced” with no ticket button, even if you have already entered dates. Turn it off to publish them |
| Change what the homepage sign says | Nothing to do: it shows the next show or event | The title, date and time come from Shows and Events. If a title is long, fill in “Short Title for the Homepage Sign” on that show |
| Change the sign's wording between shows, the homepage buttons or the “Coming up” list | Pages → Homepage | No square brackets. Links start with `/` (e.g. `/contact/`) |
| Change the big color posters on the homepage (Get on stage, Lend a hand…) | Pages → Get Involved → Homepage Posters | Two to four short words each. Four posters fit best |
| Change the wall of past posters | Nothing to do: it shows the latest season with at least three posters | The heading is in Pages → Homepage |
| Change the footer | Settings → Footer | Appears on every page |
| Change the phone, email or address | Settings → Contact Details & Social Links | Social links must start `https://` |
| Add an FAQ | FAQs → New FAQ | Category = which page it's on |
| Add a gallery photo | Photo Gallery → New Photo | Describe the photo |
| Add a board member | Board & Staff → New Person | Choose Board of Directors or Staff |
| Mark a show sold out, postponed or cancelled | Open the show → Sold Out, Postponed or Cancelled | Update Ludus too. Clear it when new dates are set |
| Hide a show | Turn on Hide From Website, then publish | Doesn't delete it |
| Publish | Set status to Ready → Publish → Publish now | Live in a few minutes |
| Undo a mistake | Edit and republish, or ask the administrator | Every version is kept |

**Never:** type `[brackets]` into a field, delete the parking, location, showtimes or ticket-price FAQs, or look for posters in the Media tab.
