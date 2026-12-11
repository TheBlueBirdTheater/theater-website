# Dependency Security Audit: December 2026

**Date:** 2026-12-07, lockfile at `a4bf859`.

**Method:**
- The lockfile's 500 package versions were sent to the npm bulk advisory endpoint, the same data source `npm audit` uses. An agent can't run npm in this repo.
- Each finding was traced to the top-level dependency that pulls it in, using `package-lock.json`.
- Patched versions and the parents' semver ranges were checked against the npm registry.

The operator's `npm ci` reported **17 vulnerable packages (3 critical, 9 high, 5 moderate)**. The same 17 show up here.

**Confirmation still needed:** the operator should run `npm audit`, `npm audit --omit=dev` and `npm outdated` to confirm these numbers. See section 4.

## 1. Exposure model

- The site is **static** (`output: "static"`). Nothing in `node_modules` runs on a server in production. Netlify serves prebuilt HTML, CSS, JS and images.
- The only runtime code is the two **Netlify Functions** (`netlify/functions/auth.mts`, `callback.mts`), and they import **no npm packages**.
- Browser JavaScript is Astro's compiled component scripts. None of the flagged packages ship to the browser in this build.
- So every finding below is **build-time** (it runs on the Netlify build machine or in CI over trusted repo content) or **local-dev-only** (it runs on an editor's or developer's machine).

## 2. Findings

| Package (installed) | Severity | Advisories | Path | Exposure | Fix within current ranges? |
|---|---|---|---|---|---|
| **simple-git 3.36.0** | **critical**, high ×2 | GHSA-x6jw-m9v5-85vh, GHSA-858h-whjf-mvg5, GHSA-g4wm-2vf7-vfgr | devDep `decap-server` | Local only: `npm run cms:local` (the localhost CMS proxy). It runs git operations requested by the local CMS UI. | **Yes.** `decap-server` 3.12.0 (within `^3.2.4`) depends on `@decap/cli`, which uses `simple-git ^4.1.0` (4.2.1). |
| **@simple-git/argv-parser 1.1.1** | **critical** | GHSA-v5rq-49vh-5v5c | same | same | **Yes**, via simple-git 4.2.1, which uses 3.1.1 |
| **proxy-addr 2.0.7** | **critical** | GHSA-jqcg-44mw-7w3h (IP spoofing with trust-proxy subnets) | devDep `decap-server` > express | Local only. decap-server doesn't configure `trust proxy`, so the vulnerable path isn't used. | **Yes**, 2.0.8 is within express's `~2.0.7` |
| body-parser 1.20.6 | high | GHSA-27r3-jxmh-p828 (DoS) | `decap-server` > express | Local only | **Yes**, 1.20.9 is within `~1.20.5` |
| qs 6.15.3 | moderate ×3 | GHSA-x5fp-wj9c-mxmx, GHSA-4mjr-xmp4-gh2g, GHSA-6pq8-jhm2-2vcw | `decap-server` > express | Local only | **Yes**, express 4.22.3 allows `~6.16.0` (6.16.1+ patched) |
| morgan 1.11.0 | moderate ×2 | GHSA-jxfw-x594-9x9m, GHSA-9f6g-j8ch-79g4 (log injection) | `decap-server` | Local only | **Yes**, 1.12.1 is within `^1.9.1` |
| @hapi/joi 17.1.1 | high, low | GHSA-4528-x5fx-h6hg, GHSA-6w3j-5fw6-r9vr | `decap-server` (also `@decap/cli` 0.2.0) | Local only. Validates requests from the local CMS UI. | **No.** The package is deprecated and no patched 17.x exists. Upstream Decap still depends on it. |
| astro 7.2.10 | moderate ×2, low ×2 | GHSA-98hj-9722-w3j8, GHSA-r3h5-4585-7x3w, GHSA-mpr7-6m5w-76rw, GHSA-mh32-jxcr-mh9f | direct dependency | Build-time. The XSS and CSS-injection issues need attacker-controlled content passed into `<script>`/`<style>` content, dynamic tag names or View Transitions. Content here comes only from the repo, and the image-endpoint issue applies to `@astrojs/node` (SSR), which isn't used. | **Yes**, 7.4.14 is within `^7.2.10` |
| devalue 5.9.2 | high ×4, moderate ×2, low | GHSA-r9w8-h9r3-54w4, GHSA-j22f-vq7h-c4qm, GHSA-mcm9-63f2-9j32, GHSA-x5rw-q4pp-hg5g, GHSA-hx4r-w6wj-j8fg, GHSA-4q55-j62x-fr9h, GHSA-wf3x-273g-mvxv | astro | Build-time serialization of the site's own data | **Yes**, astro 7.4.x depends on `devalue ^6.0.4` |
| undici 8.10.1 | high ×6, moderate ×8, low ×3 | GHSA-w293-vg96-wgc3, GHSA-2m5v-pch6-74hx and 15 others | astro > unifont | Build-time HTTP client for font fetching | **Yes**, 8.12.2+ is within `^8.0.0` |
| vite 8.1.5 | high, moderate ×3, low | GHSA-587h-7wmj-h5pm, GHSA-rq7h-c2jc-7f22, GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-9jrq-w75r-8gcw | astro, @tailwindcss/vite | **Dev server** (`astro dev`) only. Not used by `astro build` output. | **Yes**, 8.2+ is within `^8.0.13` |
| zod 4.4.3 | high | GHSA-mrhx-c7xc-m3w5 (memory exhaustion on oversized collections) | astro, @astrojs/sitemap | Build-time validation of repo content | **Yes**, 4.6.6+ is within `^4.3.6` |
| sharp 0.35.4 | high | GHSA-wq5f-xc86-pv6w (librsvg CVE) | astro (optional) | Build-time image processing of repo images | **Yes**, 0.35.5+ is within `^0.35.4` |
| source-map-js 1.2.1 | high | GHSA-68fv-2mgg-jv7q (DoS) | @tailwindcss/vite, astro > svgo | Build-time | **Yes**, 1.2.2+ |
| smol-toml 1.8.0 | moderate | GHSA-r4xh-jqrq-34v2 (DoS) | astro, @astrojs/mdx | Build-time | **Yes**, 1.9.x |
| fast-uri 3.1.7 | moderate ×3, low ×2 | GHSA-hrr3-gc8f-f4qj, GHSA-w74x-v6f9-j3xg, GHSA-wjr9-j795-jxcr, GHSA-xhq7-xmqj-769h, GHSA-333x-w4r6-6crp | `@astrojs/check` > yaml-language-server > ajv | Only during `astro check` (type-checking repo files) | **No.** Patched only in 4.x, and ajv (latest 8.20.0) requires `^3.0.1`. |

**Risk summary:**
- None of the 3 critical advisories can be reached in production. They live in the local-only CMS proxy.
- The highest practical risk is to a developer or editor running `npm run cms:local` on an untrusted network. decap-server binds a local HTTP port.

## 3. Remediation plan

### Step 1: compatible updates (no `package.json` range changes, no `--force`)

```bash
npm update                 # updates the lockfile within existing ^/~ ranges
npm audit                  # expected: only @hapi/joi (high, low) and fast-uri (moderate, low) remain
npm audit --omit=dev
npx astro check && npm run build && node scripts/check-dist.mjs
TZ=UTC node --experimental-strip-types --no-warnings scripts/test-venue-time.mjs
```

Then compare against the current build, using `compare-dist.mjs` as in the release verification, and run `npm run cms:local` once to confirm the local CMS proxy still starts.

**Compatibility notes:**
- astro moves from 7.2 to 7.4 (minor), and pulls vite 8.4, zod 4.6 and devalue 6 through its own ranges. Watch `astro check` and the content-schema `z.preprocess` wrapper.
- decap-server moves from 3.9.1 to 3.12.0. It's now a thin wrapper around `@decap/cli` and adds `@modelcontextprotocol/sdk` as a dependency. It's dev-only, but confirm `npm run cms:local` still works.

Commit **only** `package-lock.json` as its own commit (e.g. `chore(deps): npm update within ranges for security advisories`).

### Step 2: accepted for now (review monthly)

- **@hapi/joi.** It's dev-only and has no upstream fix. Mitigation: run `npm run cms:local` only on a trusted network, and stop it when you're done. Revisit when Decap replaces joi.
- **fast-uri.** It's only used by `astro check` on repo files. Revisit when ajv or yaml-language-server move to fast-uri 4.

### Not recommended

- `npm audit fix --force`: it would downgrade or major-bump packages.
- `overrides` forcing `fast-uri@4` into ajv 8: that's a major-version change under a package that pins `^3`.

## 4. Operator confirmation (not yet run)

```bash
npm audit; npm audit --omit=dev; npm audit --json > /tmp/audit.json; npm outdated
```

`npm outdated` should show the same latest versions found in the registry on 2026-12-07:

| Package | Latest |
|---|---|
| astro | 7.4.14 |
| @astrojs/check | 0.9.12 |
| @astrojs/mdx | 8.1.6 |
| @astrojs/sitemap | 3.7.7 |
| @tailwindcss/vite | 4.3.5 |
| decap-server | 3.12.0 |

## 5. The blocked esbuild install script

```text
npm warn install-scripts esbuild@0.28.1 (postinstall: node install.js) … not covered by allowScripts
```

- **Cause:** npm 11's default install-script policy, not project configuration. Neither `.npmrc` nor `package.json` has any script setting.
  - The operator's WSL default Node is `lts/*`, which is v24 with npm 11. That npm blocks dependency lifecycle scripts unless they're approved.
  - CI and Netlify use Node 22 (npm 10), which still runs them.
- **Impact:** none observed. esbuild's postinstall only checks and optimizes its platform binary. The binary comes from the `@esbuild/<platform>` optional dependency regardless, and the build passed.
- **Recommendation:**
  - Leave it blocked. It's an intentional and sensible npm default, and nothing needs it.
  - Don't run `npm install-scripts approve esbuild` unless a build fails because of the missing binary.
  - To match CI exactly, use Node 22 locally: `nvm use 22`.

## 6. Results (executed 2026-12-07, agent, WSL, Node 22.15.0 / npm 11.18.0)

| Check | Before | After (`d3e87ba`) |
|---|---|---|
| `npm audit` | 17 packages (3 critical, 9 high, 5 moderate) | **4** (3 high, 1 moderate). That's `@hapi/joi` counted through `@decap/cli` and `decap-server`, plus `astro`. |
| `npm audit --omit=dev` | n/a | 1 moderate (`astro` ≤7.4.6) |
| Critical advisories | 3 | **0** |
| `npx astro check` | 0 errors | 0 errors (3 hints) |
| `npm run build` / `check-dist` / venue-time | pass | pass (29 pages; 13/13) |
| `npx decap-server` | n/a | starts; "listening on port 8081 (this machine only)" |
| Rendered output vs the pre-update build | n/a | Visible text, meta, links, images and JSON-LD are identical apart from build-time countdown minutes. The markup differs only in the generator tag, re-bundled inline scripts and whitespace. |

**Deviations from the plan:**
- **daisyui held at 5.6.18.** `npm update` moved it to 5.8.3, which rewrote component CSS (buttons, badges, cards). It isn't part of any advisory, so it was pinned back with `npm install daisyui@5.6.18`; `package.json` is unchanged. With it held, the remaining CSS differences come from the minifier (vendor prefixes, an equivalent radius literal) and render the same. Upgrading daisyui is a separate design-reviewed change.
- **astro first stopped at 7.3.8.** astro 7.4.x declares `engines.node >=22.23.4`, and the local Node was 22.15, so npm chose the newest compatible version. The remaining astro advisories (GHSA-mh32-jxcr-mh9f, dynamic tag names; GHSA-r3h5-4585-7x3w, `@astrojs/node` only) need 7.4.7+. Neither was reachable here. It was finished in a follow-up commit; see section 6a.
- **CI Node.** `undici` 8.14 and `sitemap` 10 declare Node ≥22.19 and ≥22.22.1. CI moved from a pinned 22.12.0 to `22` (latest) (`18133e3`). The commit assumed Netlify already used "22"; it did not (see the correction in 6a).
- `fast-uri` was also fixed (3.1.9 exists within `^3`). The earlier "no in-range fix" note in section 2 was wrong.

## 6a. astro 7.3.8 → 7.4.14 (executed 2026-12-07, agent, WSL, Node 22.23.5 / npm 10.9.9)

What was run: `nvm install 22` (installed 22.23.5), then `npm update astro`, then a clean `npm ci` and every check. Only `package-lock.json` changed; `package.json` keeps `^7.2.10`.

| Check | Result |
|---|---|
| `npm audit` | **3 high, all `@hapi/joi`** (via `@decap/cli` and `decap-server`, dev-only). astro is no longer listed. |
| `npm audit --omit=dev` | **0 vulnerabilities** |
| `npx astro check` | 0 errors, 0 warnings (3 hints) |
| `npm run build` / `check-dist` / venue-time | pass (29 pages; 13/13 under `TZ=UTC`) |
| Rendered output vs the 7.3.8 build | 6 files identical. The other 29 differ only in `<meta name="generator">` (7.3.8 → 7.4.14), the countdown minutes, and the manifest timestamp. Asset file names are unchanged. |

Lockfile changes that come with astro 7.4:
- `devalue` 5.9.4 → 6.0.4
- `p-queue` 9 → 10
- `unifont` 0.7 → 1.0
- new `satteri` markdown packages
- `rolldown` deduplicated at 1.3.4, the version vite already used

**Local Node requirement.** astro 7.4 needs Node ≥22.23.4. Use `nvm use 22` (22.23.5 is now installed in WSL) or the default `lts/*` (v24). Node 22.15 is too old. CI uses the latest 22. **Correction (2026-12-11, audit OPS-01):** Netlify did not; `netlify.toml` still pinned 22.12.0, so Netlify production builds from `d3e87ba` onward most likely failed and the live site stayed on `7bde410`. Fixed on `feat/marquee-hero` by setting `NODE_VERSION = "22"`.

**Still accepted:**
- `@hapi/joi`: dev-only, deprecated, no patched release.
- `npm audit fix` suggests a fix for it, but that would mean moving `decap-server` back to the vulnerable 3.9 line. Not applied.
