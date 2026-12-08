# Legal Requirements: Applicability Matrix

Verified 2026-12-07 against the primary sources linked below. **This is research for counsel, not legal advice.**

**Assumptions** (to be confirmed in [BUSINESS_PROFILE.md](BUSINESS_PROFILE.md)):
- The operator is a bona fide South Carolina 501(c)(3) nonprofit.
- The audience is mostly local US residents. The site does not target the EU, UK or Canada.
- Annual data volumes are well under 10,000 people per state.
- The organization does not sell data.

Confidence: H = high, M = medium, L = low.

## A. Applicable

| Requirement | Jurisdiction | Reason / thresholds | Website evidence | Required actions | Official reference | Conf. |
|---|---|---|---|---|---|---|
| SC Solicitation of Charitable Funds Act (Title 33 Ch. 56) | SC | The online donate page is a "solicitation" (§33-56-20(10)). Registration ($50) is required before soliciting, unless exempt. §33-56-50(A)(3): revenue ≤ $25k with an IRS letter and no paid solicitors (2026 amendment, Act 170, effective 2026-05-18). §33-56-50(B)(2): revenue ≤ $10k. Exempt charities still file an annual exemption notice. | `donate.astro`, `donate.yaml` | Confirm registration or exemption. Disclose the legal name and purpose at the point of solicitation (§33-56-90(A)). | https://www.scstatehouse.gov/code/t33c056.php | H |
| IRS donor substantiation and quid pro quo | US federal | Gifts of $250 or more need a written acknowledgment. Payments over $75 that include benefits need a fair-market-value (FMV) disclosure. Patron and sponsor tiers include recognition benefits. | `donate.yaml:7-35` | Verify 501(c)(3) status. Use "deductible to the extent allowed by law". Disclose FMV for benefit tiers. Ensure Ludus receipts comply. | https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-written-acknowledgments · https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-contributions-quid-pro-quo-contributions · https://apps.irs.gov/app/eos/ | H |
| SC common-law right of publicity / misappropriation | SC | Consent is required for commercial use of a person's likeness. Minors are pictured, and performers and board members are named. | `junior-optp.jpg`; `team/*.yaml`; `events/*.yaml` | Keep signed releases (a parent signs for minors). Avoid pairing minors' full names with photos. | https://sccourts.org/opinions/htmlfiles/SC/26735.htm | M |
| Copyright and trademark (17 U.S.C.; Lanham Act) | US federal | Licensor key art and fonts/icons used under licence | `frozen-broadway-cover.png`; FontAwesome; fonts | Follow licence terms. Attribute CC BY icons. Bundle the OFL notice. See [ASSET_LICENSES.md](ASSET_LICENSES.md). | https://www.copyright.gov/title17/ | H |

## B. Potentially applicable

| Requirement | Jurisdiction | Reason / thresholds | Evidence | Actions | Reference | Conf. |
|---|---|---|---|---|---|---|
| ADA Title III | US federal | A theatre is a place of public accommodation. DOJ (2022) says Title III covers web content, and WCAG is the de facto benchmark. There is no Title III web regulation. The Title II rule applies to government only. | Accessibility findings A11Y-* | Target WCAG 2.2 AA. Publish an accessibility statement and contact route. No overlays (FTC v. accessiBe, 2025). | https://www.ada.gov/resources/web-guidance/ · https://www.w3.org/TR/WCAG22/ · https://www.ftc.gov/news-events/news/press-releases/2025/04/ftc-approves-final-order-requiring-accessibe-pay-1-million | M-H |
| CalOPPA (Cal. Bus. & Prof. §22575-22579) | CA | Covers "commercial" sites that collect personally identifiable information (PII) from CA residents. Whether a nonprofit is covered is unclear. Following it is best practice anyway. | Contact and rental forms | The privacy policy lists PII categories, third parties, the review/correction process, how changes are notified, the effective date, the Do Not Track response, and third-party tracking. | https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=201320140AB370 | M |
| SC breach notification (§39-1-90) | SC | Covers name plus SSN, driver's licence or financial account number. The site collects none of these. | Forms | Never collect those elements. Keep payments on Ludus. Keep a breach-response plan. | https://www.scstatehouse.gov/code/t39c001.php | H |
| SC Unfair Trade Practices Act (§39-5) | SC | Ticket sales and rentals are "trade or commerce" | Prices, fees, claims | Keep prices, fees and claims accurate | https://www.scstatehouse.gov/code/t39c005.php | M |
| FTC Unfair or Deceptive Fees Rule (16 CFR 464), live-event tickets | US federal | Effective 2025-05-12. Ludus, as the platform, is likely covered. OPTP's coverage as a nonprofit is unverified (FTC Act §4 / 15 U.S.C. 44). | "plus Ludus service fees" display | Show all-in prices where prices are displayed, or get counsel's view. | https://www.ftc.gov/business-guidance/resources/rule-unfair-or-deceptive-fees-frequently-asked-questions | M |
| CAN-SPAM | US federal | Show and ticket promotion emails are commercial. Coverage of nonprofits is unverified. | Ludus newsletter | Accurate headers, a postal address, a working unsubscribe honored within 10 business days (normally handled in Ludus) | https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business | M |
| FTC Endorsement Guides (16 CFR 255); Consumer Reviews Rule (16 CFR 465, effective 2024-10-21) | US federal | Testimonials collection exists but is empty. Press quotes may be added. | `src/content/testimonials/` | Use only genuine, attributable quotes. Keep the source and permission. Disclose material connections. | https://www.federalregister.gov/documents/2024/08/22/2024-18519/trade-regulation-rule-on-the-use-of-consumer-reviews-and-testimonials | M |
| Auto-renewal (recurring donations, memberships) | US / states | The FTC's amended Negative Option Rule was vacated by the 8th Circuit on 2025-07-08. The 1973 rule, FTC Act §5 and state auto-renewal laws still apply. | `donate.yaml:40-42` | Clear terms, express consent and easy cancellation (via Ludus). Make sure the "reminder email" promise is accurate. | https://www.gtlaw.com/en/insights/2025/7/eighth-circuit-vacates-ftcs-click-to-cancel-rule (secondary source) | H (vacatur) |

## C. Likely not applicable (re-check if facts change)

| Requirement | Why not | Trigger to re-check | Reference |
|---|---|---|---|
| CCPA/CPRA | Its definition of a "business" covers for-profit entities only. The revenue threshold is $26.625M (from 2025). | The entity is for-profit | https://www.cppa.ca.gov/regulations/cpi_adjustment.html |
| State privacy laws that cover nonprofits (CO, OR, DE, MD, MN, NJ) | The lowest thresholds are 35,000 consumers (DE, MD) | Analytics or pixel data reaches thousands of consumers in one of those states | CO https://coag.gov/resources/colorado-privacy-act/ · DE https://attorneygeneral.delaware.gov/?p=31357 · MD https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=gcl&section=14-4702 · MN https://www.revisor.mn.gov/statutes/cite/325M.12 |
| Global Privacy Control mandates | Bind only entities covered by the laws above | As above | As above |
| SC comprehensive privacy law | None enacted (H.3401 is bill text only) | Enactment | https://www.scstatehouse.gov/sess126_2025-2026/bills/3401.htm |
| SC Age-Appropriate Design Code (Title 39 Ch. 80, effective 2026-02-05) | Thresholds: $25M revenue, 50k consumers, or 50% of revenue from selling data. Litigation status (NetChoice v. Wilson) unverified. | Growth (unlikely) | https://www.scstatehouse.gov/sess126_2025-2026/bills/3431.htm |
| COPPA (16 CFR 312, amended 2025; compliance date 2026-04-22) | The FTC says COPPA does not apply to nonprofit entities (FAQ A.5) | 501(c)(3) status unconfirmed, or a commercial affiliate collects the data. Parent-gating is recommended anyway. | https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions |
| DMCA §512(c) agent designation | No user-generated content is hosted | Comments, uploads or a public gallery are added | https://www.copyright.gov/dmca-directory/faq.html |
| TCPA | No SMS program | SMS reminders or marketing are added | 47 U.S.C. 227 (not verified this session) |
| GDPR / UK GDPR / ePrivacy / PECR / EAA / DSA / PIPEDA / CASL | No establishment in those jurisdictions and no targeting (GDPR Art. 3(2)) | International marketing or ticket sales | https://eur-lex.europa.eu/eli/reg/2016/679/oj |
| HIPAA, FERPA, PCI DSS (directly), financial regulations | No health or education records. Card data is handled by Ludus. | OPTP takes card payments itself or stores education records | — |

## D. Unverified (follow up)

- Whether CalOPPA reaches nonprofits.
- Whether FTC rules (fees, reviews) reach OPTP as a nonprofit.
- The status of the NetChoice v. Wilson injunction.
- Whether Delaware HB 380 (a lower threshold from 2027) was enacted.
- Oregon's exact thresholds.
- Any SC-specific ticket-price disclosure statute (none found).
