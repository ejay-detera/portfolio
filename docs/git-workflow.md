# Git Workflow & Release Automation: E-jay P. Detera Portfolio

**Project:** E-jay P. Detera Portfolio — Full-Stack Engineer Portfolio (`portfolio-web`)
**Date:** 2026-12-08
**Version:** 1.0
**Owner:** E-jay P. Detera
**Status:** Active
**Source of truth:** [`DESIGN.md`](../DESIGN.md)
**Related:** [CI Workflow](../.github/workflows/ci.yml) · [Ship Script](../scripts/ship.mjs) · [App Package](../portfolio-web/package.json)

---

> **Purpose.** Standardizes feature/bug/issue/chore branching, automated PR integration into `staging`, CI verification, and the mandatory human gate before promoting to `main`.

---

## 1. Branch Topology

| Branch | Role | Deployment Target | Merge Rule |
|---|---|---|---|
| `feat/*`, `fix/*`, `issue/*`, `chore/*` | Short-lived work branches cut from `origin/staging` | None | Squash-merged into `staging` via PR; delete branch on merge |
| `staging` | Integration and verification branch | Vercel Preview via Vercel Git integration | Receives verified PRs from work branches after `ci` passes |
| `main` | Protected release branch | Vercel Production via Vercel Git integration | Protected (`ci` + PR required; no direct push, force push, or delete) |

---

## 2. Automated Commit & PR-to-Staging Flow (`npm run ship`)

Every feature (`feat`), bug fix (`fix`/`bug`), tracked issue (`issue`), or maintenance task (`chore`) uses `npm --prefix portfolio-web run ship` (or `npm run ship` inside `portfolio-web/`, or manual equivalent) to target `staging`:

```bash
npm --prefix portfolio-web run ship -- feat "short description"
npm --prefix portfolio-web run ship -- fix "short description"
npm --prefix portfolio-web run ship -- issue 42 "short description"
npm --prefix portfolio-web run ship -- chore "short description"
```

Optional flags: `--dry-run` (prints plan without mutating Git) and `--no-merge` (opens PR to `staging` without auto-merging).

### Required automation guardrails

1. **Secret & artifact guard:** Reject `.env*` (except safe templates like `.env.example`), private keys (`*.pem`), unredacted dumps/backups, and local CLI temp state (`.vercel/*`, `supabase/.temp/*`) before staging files.
2. **Branch isolation:** Cut `<type>/<slug>` from `origin/staging` (or reuse the active non-protected work branch). Never commit directly to `staging` or `main`.
3. **Local pre-commit gates:** Run `npm --prefix portfolio-web run lint`, `npm --prefix portfolio-web run typecheck`, `npm --prefix portfolio-web test`, and `npm --prefix portfolio-web run build` before committing; abort on any failure.
4. **Commit & PR:** Commit with Conventional Commits (`feat:`, `fix:`, `chore:`; add `Closes #<ISSUE_NUMBER>` for issues), push to `origin`, and open a PR targeting `staging`.
5. **Wait & merge to staging:** Wait for `ci`, merge into `staging` using `--squash --delete-branch`, and sync local `staging`.
6. **Hard stop:** Never promote or merge into `main` automatically.

---

## 3. Human-Gated Promotion to `main` (`npm run ship:promote`)

Only the project owner/maintainer initiates promotion from `staging` to `main` after verifying CI and staging preview behavior:

```bash
npm --prefix portfolio-web run ship:promote
```

1. Inspect commits in `origin/main..origin/staging`.
2. Require typing `promote` verbatim before opening the promotion PR (`staging` → `main`).
3. Do **not** auto-merge the promotion PR; review `ci` and staging preview checks first, then merge manually.

---

## 4. CI/CD & Branch Protection Baseline

- **CI workflow:** `.github/workflows/ci.yml` runs `ci` (`npm run lint`, `npm run typecheck`, `npm test`, `npm run build` in `portfolio-web`) on `pull_request` and `push` to `staging` and `main`.
- **Hosting integration:** Vercel handles `staging` (preview) and `main` (production) deployments via Git integration.
- **Branch protection on `main`:**
  - Require pull request before merging (`required_approving_review_count`: `0` for solo owner).
  - Require status check `ci` (`strict: true`).
  - Enable `enforce_admins: true` and block force pushes and branch deletions.

---

## Self-Check

- [x] `staging` is cut from `main` and tracked on `origin`
- [x] Automation refuses secrets/backups and never targets `main` in normal mode
- [x] `.github/workflows/ci.yml` passes on PRs and pushes to `staging` and `main`
- [x] `main` branch protection blocks direct pushes and requires `ci`
- [x] Promotion to `main` requires explicit human confirmation
