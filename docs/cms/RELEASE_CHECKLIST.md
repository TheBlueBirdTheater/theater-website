# CMS Release Checklist

This is for releasing the CMS work: commits `40ed4a9` through HEAD, built on the `b46a9fa` sidebar regroup. Tick each box and record results in [TEST_PLAN.md](TEST_PLAN.md).

**Nothing is pushed until every box in sections 1–3 is ticked and the push is approved.**

## 1. Before pushing: automated checks (operator, WSL, repo root)

```bash
npm ci
npx astro check
npm run build
node scripts/check-dist.mjs
TZ=UTC node --experimental-strip-types --no-warnings scripts/test-venue-time.mjs
```

- [x] `npx astro check`: 0 errors (2026-12-07, at `1134616`)
- [x] `npm run build` succeeds (29 pages)
- [x] `check-dist.mjs` passes
- [x] `test-venue-time.mjs` passes (13/13, TZ=UTC, WSL). It was already run by the agent in WSL on Node 22.15 under TZ=UTC, Pacific/Auckland and America/Los_Angeles; re-run it on the CI Node version.
- [ ] Before/after comparison ([TEST_PLAN.md](TEST_PLAN.md) section 2). The only expected differences are:
  - the Bluebird Sings! Praise image `alt` text;
  - status, "on sale" and "past" states that change because "today" is now Eastern time, if the build runs between 7 PM and midnight Eastern.

## 2. Before pushing: CMS acceptance tests (local backend)

```bash
npm run cms:local          # terminal 1 (decap-server)
astro dev --background     # then open http://localhost:4321/admin/
```

- [ ] [TEST_PLAN.md](TEST_PLAN.md) section 3 completed with disposable `ZZ TEST` entries
- [ ] All test entries and files deleted, and `git status` is clean. The local backend writes straight to your working tree, so revert anything it created.

## 3. Before pushing: repo state

- [ ] `git ls-remote --heads origin 'cms/*'` is empty (no open editor drafts)
- [ ] `git status` is clean and `git log origin/main..HEAD` lists only the CMS commits
- [ ] Push approved by Wesley

## 4. Push and verify the deployed CMS

```bash
git push origin main
```

- [ ] GitHub Actions CI is green
- [ ] Netlify production deploy succeeds
- [ ] `/admin/` loads, login works, and the sidebar matches [EDITOR_GUIDE.md](EDITOR_GUIDE.md) section 2
- [ ] Open one entry in each collection without saving. No unsaved-changes prompt and no `cms/*` branch is created.
- [ ] Spot-check the live Home, Visit, one show, one event, Auditions, Donate and Footer against the pre-release site

## 5. Rollback

- **Content or site problem after deploy:** in Netlify, go to **Deploys**, open the previous production deploy and click **Publish deploy**. This takes effect instantly and doesn't touch git.
- **Code rollback:**

  ```bash
  git revert --no-edit <oldest-cms-commit>^..HEAD
  git push
  ```

  The commits are listed in [CMS_AUDIT.md](CMS_AUDIT.md). No content files were renamed, so the revert is clean. The one exception is entries created through the CMS since release that use the new split files (`homepage`, `footer`, `newsletter`, `labels`): those values would need to be copied back into `siteCopy.yaml`.

## 6. Login (OAuth) secret: findings and rotation

**Findings (2026-12-07, by inspection; no secret values were read or printed):**
- `OAUTH_GITHUB_CLIENT_SECRET` is read only inside `netlify/functions/callback.mts`. It isn't logged, isn't returned in any response, and isn't referenced by site or client code.
- **No secret value is committed.** No `.env` file has ever been tracked or added in git history, `.gitignore` excludes `.env*`, and a history search for a secret-shaped value assigned to the variable found nothing.
- The callback checks `state` against an HttpOnly cookie (CSRF) and posts the token only to allowlisted origins.
- **The gap is configuration.** The Netlify environment variable was reported as **not marked "Contains secret values"**. That means anyone with access to the Netlify team can read it in the UI, and Netlify's secret masking and scanning don't apply to it. There's no evidence that it leaked publicly.
- **Classification:** improperly configured. Rotate as a precaution, because it was visible to everyone with Netlify access.
- **Re-checked 2026-12-07 (post-release):**
  - No 40-character hex value appears in any tracked file.
  - No `client_secret = "…"` literal is committed.
  - CI uses no repository secrets.
  - The functions import no packages, so no dependency can read the variable at runtime.
  - **Exposure is not confirmed, so rotation isn't urgent.** It stays a precautionary owner action.
- **Rotation authorization:** not given. Nothing has been rotated.

**Rotation procedure.** Coordinate a quiet time: editors will need to log in again.
1. In GitHub, go to the organization (or owner) **Settings → Developer settings → OAuth Apps**, open the CMS app and click **Generate a new client secret**. Copy it once. **Don't delete the old secret yet.**
2. In Netlify, go to **Site configuration → Environment variables → `OAUTH_GITHUB_CLIENT_SECRET` → Edit**.
   - Paste the new value.
   - Tick **Contains secret values**.
   - Limit scopes to **Functions**; builds don't use it.
   - Also review `OAUTH_GITHUB_CLIENT_ID` (not secret) and the optional `OAUTH_GITHUB_SCOPE` and `CMS_ALLOWED_ORIGINS`.
3. **Trigger a production deploy** (Deploys → Trigger deploy) so the functions pick up the new value.
4. Log in at `/admin/` in a private window to confirm it works.
5. Back in GitHub, **delete the old client secret**.
6. Record the date (not the value) in the CLIENT_HANDOFF / maintenance log.

Rotating the client secret doesn't revoke tokens already issued to editors. If you suspect misuse, also use **Revoke all user tokens** on the OAuth App page, and check the repository's commit history.

## 7. Follow-up (not in this release): scheduled rebuilds

**Why:** the site is static. "Now playing", "on sale {date}", "past" and the season rollover only change when the site rebuilds, which today only happens on a publish or push. A quiet week can leave "Tickets on sale Friday" showing after Friday has passed.

**Recommended approach:** a Netlify **build hook** triggered once a day by a **GitHub Actions `schedule`** workflow.
1. In Netlify, go to **Site configuration → Build & deploy → Build hooks → Add build hook** ("Nightly", branch `main`).
2. Store the hook URL as the GitHub Actions secret `NETLIFY_BUILD_HOOK`. Anyone with the URL can trigger builds, so it must not be committed.
3. Add a workflow, e.g. `.github/workflows/nightly-rebuild.yml`, with `on: schedule: - cron: '15 5 * * *'` (05:15 UTC = 12:15 AM EST / 1:15 AM EDT, just after Eastern midnight) plus `workflow_dispatch`, and one step: `curl -fsS -X POST -d '{}' "$NETLIFY_BUILD_HOOK"`.

**Frequency:** daily is enough. All the time-dependent states change at Eastern-date granularity, except the countdown, which updates itself in the browser.

**Hosting and cost implications. Check these against the current plans before enabling:**
- Netlify counts each hook-triggered production deploy against the plan's build allowance. Daily means about 30 extra builds a month. Check the build duration in the Netlify deploy log and the current plan's limits or credit cost.
- GitHub Actions: the job is a single `curl`, a few seconds a day. That's free for public repos and tiny within private-repo free minutes.
- GitHub disables scheduled workflows after 60 days without repository activity, so the job can silently stop in a quiet off-season. Add a note to the maintenance checklist.
- Alternative: a Netlify Scheduled Function calling the hook keeps everything on Netlify but adds a function to maintain. The GitHub Actions route is simpler.

**Status:** DEFERRED. It's documented only; no infrastructure was added in this release.

## 8. How the release reached `origin/main` (investigated 2026-12-07)

| Evidence | Finding |
|---|---|
| GitHub repository activity API | Pushes of `b46a9fa` (23:03:25Z), `1134616` (00:03:50Z) and `a4bf859` (00:18:01Z) to `main`, all by actor **`wesdevpro`** |
| Local clone reflog (`origin/main`) | "update by push" at the same seconds. The pushes were made **from this clone** (`D:\Sources\BlueBird\theater-website`), not fetched from elsewhere. |
| GitHub Desktop log (`%APPDATA%\GitHub Desktop\logs`) | `[ui] Executing push: git push --progress -- origin main:main` at 23:03:26Z, 00:03:50Z and 00:18:01Z. These are UI-initiated pushes. GitHub Desktop doesn't push automatically. |
| Claude Code session transcripts (all projects) | The only theater-website push run by an agent was `21b7635` (20:33Z), which was explicitly authorized. No agent pushed the three commits above. |
| Commits | Author and committer are both Wesley Ford on all 12 commits from `b46a9fa` to `a4bf859`. All carry good signatures (`%G?` = G). |
| Repo access | The only collaborator is `wesdevpro` (admin). No deploy keys and no repo webhooks. The only installed app is Netlify. `main` has no branch protection. The only workflow is CI, which has `contents: read` and can't push. |
| Netlify | Deploys are triggered by the GitHub pushes. Netlify history wasn't checked directly (no Netlify API access). |

**Conclusion:** the three pushes were made from GitHub Desktop on this workstation, signed in as `wesdevpro`. The GitHub Desktop log entry type means someone used the Push button. The log doesn't record which person was at the keyboard. **There is no evidence of unauthorized access.**

**Recommendation:** add branch protection on `main` that requires the CI check to pass before merge. This would block Decap's direct publish only if "require pull request" is also enabled, so don't enable that.
