# Developer-to-Client Compliance Handoff

Audience: the OPTP board or website owner, and West Dev Pro (the developer).

This checklist allocates responsibilities. It does **not** replace a written agreement. Public website disclaimers can't protect the developer; contracts can.

## Responsibility matrix (proposed, needs agreement)

| Area | Owner (OPTP) | Developer | Status |
|---|---|---|---|
| Ownership of site source code and custom components | Receives an assignment or licence as agreed | Grants the assignment or licence per agreement | **Undefined** |
| Customer-provided content and images (rights, releases) | **Responsible** | Flags issues | Open (IP-01/02) |
| Third-party licences (fonts, icons, libraries) | Keeps the notices | Documents them ([ASSET_LICENSES.md](ASSET_LICENSES.md)) | Drafted |
| Domain registration | Should be registered in OPTP's name | Assists | **Unknown registrant** |
| Hosting (Netlify account) | Should own the account; developer as a team member | Configures | **Unknown** |
| GitHub repo and OAuth app | Should own them under an org account | Maintains | Org exists (`TheBlueBirdTheater`) |
| Data controller | OPTP (forms, newsletter, Ludus) | Not a controller. Acts as processor only if it accesses submissions | Define |
| Admin access (Netlify, GitHub, Ludus, Gmail) | Keeps at least 2 owner-side admins; reviews access every quarter | Least-privilege access; removed at end of engagement | Open |
| Security updates and dependency updates | Approves | Performs under a maintenance agreement | Undefined |
| Backups | Git history and Netlify deploys; Ludus data is Ludus's | Documents restore | Open |
| Breach response | Decides on notices (SC §39-1-90) | Investigates and fixes | Plan needed |
| Privacy requests and newsletter unsubscribes | **Responsible** | Assists | Open |
| Legal documents | **Approves**, with counsel | Implements approved text only | Drafts ready |
| Accessibility upkeep (new content alt text, captions) | Editors | Fixes components | Open |
| Post-launch content changes via CMS | Editors are responsible for their accuracy | — | Note in CONTENT_EDITING |

## Owner approval checklist (before launch)

- [ ] Answer the questionnaire in [BUSINESS_PROFILE.md](BUSINESS_PROFILE.md)
- [ ] Have counsel review [LEGAL_REVIEW.md](LEGAL_REVIEW.md) items L1–L10
- [ ] Approve the privacy policy, terms and accessibility statement drafts
- [ ] Confirm SC charity registration or exemption
- [ ] Have media releases on file, or replace the images
- [ ] Confirm the production domain; registrant is in OPTP's name
- [ ] Owner-side admins on Netlify, GitHub and Ludus
- [ ] Sign the website launch acceptance

## Agreements to put in place (recommended)

- Website Development Agreement or SOW (scope, acceptance, IP assignment or licence)
- Hosting and Maintenance Agreement (updates, response times, backups, security)
- A Data Processing terms section, if the developer accesses form submissions
- Client Content Responsibility clause (the client warrants rights to the content and images it supplies)
- Website Launch Acceptance (sign-off record)

**No agency liability waivers have been inserted into OPTP's public legal documents.** None should be added without the owner's approval.

## Ongoing obligations for the owner

- Keep legal pages current; review them every year or whenever practices change.
- Renew SC charity registration or file the exemption notice every year.
- Get releases before publishing photos of people, and parental releases for minors.
- Answer privacy requests and accessibility feedback.
- Remove ex-volunteers' access to Netlify, GitHub, Ludus and Gmail promptly.
