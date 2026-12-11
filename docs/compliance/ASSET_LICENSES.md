# Asset & License Inventory

Review date: 2026-12-07. Status values:
- **Licensed**: licence known.
- **Owner confirmation**: origin or rights unknown.
- **Licensor-controlled**: used only under a production licence.

## Visual and media assets

| Asset | Origin / owner | Licence / permission | Attribution needed | Risk | Status / action |
|---|---|---|---|---|---|
| `public/fonts/heading.woff2` (Fraunces), `body.woff2` (Inter) | Google Fonts (per `public/fonts/README.md`) | SIL OFL 1.1 (upstream) | Licence text should accompany redistributed font files | Low | Add OFL notice (done in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)); consider shipping `OFL.txt` in `public/fonts/` |
| FontAwesome Free Solid icons (inline SVG) | Fonticons, Inc. | Icons CC BY 4.0; code MIT | **Yes**, CC BY 4.0 attribution | Low | Attribution drafted; link from footer "Credits" after approval |
| `src/assets/logo.png`, `logo-mark.svg`, `branding/*`, favicons | UNKNOWN designer | UNKNOWN (assumed commissioned) | — | Medium | Owner: confirm designer and an IP assignment or licence; record it in the branding README |
| `public/images/og-default.jpg` | Derived from `branding/og-default-source.svg` | As for the logo | — | Low | — |
| `src/assets/images/bluebird-front.png` | UNKNOWN photographer; marquee lettering looks AI-altered (suspected) | UNKNOWN | ? | Medium | Owner: confirm source. If AI-altered, note it internally; avoid implying it's a documentary photo |
| `src/assets/images/bluebird-side-silhouette.png` | UNKNOWN | UNKNOWN | ? | Medium | Owner confirmation |
| `src/assets/images/junior/junior-optp.jpg` | UNKNOWN; **identifiable minors** | UNKNOWN; **no release record** | Photographer credit? | **High** | Owner: hold parental media releases or replace the image (IP-01) |
| `src/assets/images/rentals/venue-1..3.jpg` (contain EXIF) | UNKNOWN | UNKNOWN | ? | Low–Medium | Owner confirmation; strip EXIF |
| `src/assets/images/shows/frozen-broadway-cover.png` | Disney Theatrical (©Disney mark visible) | **Licensor-controlled** (MTI production licence) | Licence-required credit lines | **High** | Use only the MTI-provided logo pack with its required credits, or remove (IP-02) |
| `christmas-carol`, `steel-mag`, `let-art-be`, `lime-light` covers | UNKNOWN | UNKNOWN | ? | Medium | Owner confirmation; check each show's licence for artwork rules |
| `src/assets/images/events/once-upon-a-singalong-hmgv.png` | Appears AI-generated; Disney-like castle and princesses | UNKNOWN | ? | **High** | Owner: confirm the tool and its terms; avoid Disney-identifiable imagery and titles without a licence. Fix the poster time (6:00 PM) vs data (19:00) mismatch |
| `bluebird-sings-praise-po-iosn.png` | UNKNOWN | UNKNOWN | ? | Medium | Owner confirmation |
| Gallery and CMS uploads (`public/images/uploads`) | Editors | Must be owned or licensed | — | Medium | Add an editor rule: upload only images OPTP owns or has permission for, with consent from identifiable people |

## Software

| Component | Licence | Shipped to browser? | Obligation |
|---|---|---|---|
| astro, @astrojs/*, tailwindcss, daisyui, astro-webmcp | MIT | Partly (runtime snippets / CSS) | Keep copyright notice; notice file drafted |
| three 0.185.1 | MIT | No (MarqueeGlow removed with the marquee hero, 2026-12; package removal pending `npm uninstall three @types/three`) | None once uninstalled |
| @fortawesome/free-solid-svg-icons | CC BY 4.0 (icons) + MIT | Yes (inline SVG) | Attribution |
| typescript | Apache-2.0 | No (build) | None for site output |
| `@img/sharp-libvips-*` | LGPL-3.0-or-later | No (build-time binary) | No obligation for website output |
| `lightningcss` | MPL-2.0 | No (build) | No obligation for website output |
| decap-cms (via unpkg, admin only) | MIT | Admin page only | Notice |
| Totals across node_modules (top level, 392 packages) | MIT 339, ISC 16, BSD 20, Apache 7, BlueOak 3, MPL 2, LGPL 1, other permissive 4 | — | No GPL or AGPL. Copyleft packages are build-time only, so no source-disclosure obligation for the deployed static site |

## Content ownership

- **Site code:** ownership between the developer (West Dev Pro) and OPTP is **UNKNOWN**; see [CLIENT_HANDOFF.md](CLIENT_HANDOFF.md).
- **Footer copyright line** (`© 1981–{year} Orangeburg Part-Time Players`): this is the correct owner for OPTP-created content once confirmed. Third-party artwork remains its owners'.
