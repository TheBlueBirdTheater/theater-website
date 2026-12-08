# Items Requiring Attorney or Owner Approval

Nothing in `docs/compliance/drafts/` is published. A draft goes live only after the owner approves it and, where marked ⚖️, counsel reviews it.

## Attorney review ⚖️

| # | Item | Why | Related |
|---|---|---|---|
| L1 | Privacy policy draft | Accuracy of the processor list, the "sell/share" statement, CalOPPA elements, the children's section | LEG-01 |
| L2 | Terms of use draft: warranty disclaimer, limitation of liability, governing law and venue (SC / Orangeburg County proposed), changes clause | Enforceability varies; consumer-rights limits | LEG-04 |
| L3 | Whether to include indemnification, arbitration or a class-action waiver | **Not included in the draft.** Not recommended for a community nonprofit site without counsel's advice. | LEG-04 |
| L4 | Charitable solicitation: SC registration or exemption; point-of-solicitation disclosure wording | S.C. Code §33-56 | LEG-03 |
| L5 | Tax-deductibility and quid pro quo wording for donation tiers | IRS Pub. 1771 rules | LEG-02 |
| L6 | Use of licensor artwork (*Frozen*) and Disney-like AI imagery; event title "A Dream Is a Wish Your Heart Makes" (a Disney song title) as event naming | Copyright and trademark | IP-02 |
| L7 | Publishing minors' photos and names; release forms (parent signature) | SC right of publicity; child safety | IP-01, PRV-01 |
| L8 | Ticket price display: base price "plus Ludus service fees" vs the FTC all-in pricing rule | Whether 16 CFR 464 reaches OPTP | CPN-01 |
| L9 | Accessibility statement wording | Avoid compliance claims; ADA Title III exposure | LEG-05 |
| L10 | Developer–client agreements (see CLIENT_HANDOFF) | Allocation of liability | Agency |

## Owner decisions (no counsel needed)

| # | Decision | Default if no answer |
|---|---|---|
| O1 | Production domain | Keep the placeholder; launch blocked |
| O2 | Privacy contact mailbox | Use the general email |
| O3 | Tracking strategy if GA runs in the Ludus widgets: disclosure-only (US baseline) or privacy-first opt-in | Privacy-first (spec default) → click-to-load the homepage newsletter widget |
| O4 | Replace the auto-loading homepage newsletter widget with a link or click-to-load | Recommended |
| O5 | Approve security header rollout (CSP report-only first) | Recommended |
| O6 | Footer additions: Accessibility, Credits | Recommended |
| O7 | Copy fixes: "since 1981", "secure checkout", tax-deductible wording, event time | Owner to confirm the facts |

## Business facts that block approval

All of the questions in [BUSINESS_PROFILE.md](BUSINESS_PROFILE.md) §Owner questionnaire, especially Q1–Q3, Q5–Q7, Q9 and Q13–Q14.
