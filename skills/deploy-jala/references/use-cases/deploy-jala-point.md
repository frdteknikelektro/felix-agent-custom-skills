# Deploy jala-point

## When to use

Use this recipe when the user asks to deploy, ship, or release jala-point to staging or production.

## Permission

Required permission: `deploy.write`.

## Inputs

Required:
- Environment: `staging` or `production`.

Derived:
- Branch: staging uses `develop`; production uses `main`.
- pm2 process name: `jala-points`.
- Production (`app.jala.tech`, verified 2026-12-18): build under plain `nvm use 20` (resolves to the installed v20.20.2, where pnpm is available), then switch back with `nvm use 20.13.1` before restarting — the pm2 5.3.1 CLI/daemon is only installed under Node v20.13.1 on that server, so `pm2 restart` under plain `nvm use 20` fails with `pm2: command not found`. Do not install or upgrade pm2 in any Node version; restart through the existing daemon. The running `jala-points` process interpreter is Node v22.23.4 and is preserved by restarting through that daemon.

## Prerequisites

- SSH access to `ubuntu@db.jala.tech` (staging) or `ubuntu@app.jala.tech` (production)
- Node 20 available via nvm on the server

## Workflow

1. Confirm the environment with the user.
2. Show the full command sequence and get explicit confirmation.
3. SSH into the server, capture current commit hash for rollback (`ssh ubuntu@<server> "cd Code/Web/jala-point && git rev-parse HEAD"`), then execute the deploy.
4. Verify the application is responding after deploy. If verification fails, rollback to the captured commit.
5. On rollback, rebuild and restart pm2 with the previous code.

## Commands

### Staging

Capture commit hash:

```sh
ssh ubuntu@db.jala.tech "cd Code/Web/jala-point && git rev-parse HEAD"
```

Save the output — it is the rollback target.

Deploy:

```sh
ssh ubuntu@db.jala.tech
cd Code/Web/jala-point

# source nvm for non-interactive SSH
source ~/.nvm/nvm.sh
nvm use 20

# try pull — if uncommitted changes block it, stash first
git pull || {
  git stash push -m "deploy-stash"
  git pull
}

# restore stashed changes if any
git stash list | grep -q deploy-stash && git stash pop

# build and restart
pnpm install
pnpm build
pm2 restart jala-points
```

If `git stash pop` has conflicts, resolve by reading each conflicted file and merging both sides.

Verify — run `ssh ubuntu@db.jala.tech "pm2 status"`. If processes are not online, go to Recovery.

### Production

Capture commit hash (and confirm the checkout is on `main` — if it is not, stop and report; do not switch branches blindly):

```sh
ssh ubuntu@app.jala.tech "cd Code/Web/jala-point && git branch --show-current && git rev-parse HEAD && git status --porcelain"
```

Save the commit hash — it is the rollback target.

Deploy:

```sh
ssh ubuntu@app.jala.tech
cd Code/Web/jala-point

# source nvm for non-interactive SSH
source ~/.nvm/nvm.sh
nvm use 20

# pull main explicitly — the local main checkout may have no upstream
# tracking configured, in which case a plain `git pull` fails with
# "There is no tracking information for the current branch"
# try pull — if uncommitted changes block it, stash first
git pull origin main || {
  git stash push -m "deploy-stash"
  git pull origin main
}

# restore stashed changes if any
git stash list | grep -q deploy-stash && git stash pop

# build under Node 20 (pnpm is available there)
pnpm install
pnpm build

# pm2 5.3.1 only exists under Node v20.13.1 on this server — switch back
# before restarting. Do not install or upgrade pm2 in any Node version;
# restarting through the existing daemon preserves the app interpreter.
nvm use 20.13.1
pm2 --version
pm2 restart jala-points
```

If `git stash pop` has conflicts, resolve by reading each conflicted file and merging both sides.

Verify — run `ssh ubuntu@app.jala.tech "source ~/.nvm/nvm.sh && nvm use 20.13.1 >/dev/null && pm2 status"`. If processes are not online, go to Recovery.

## Verify

After deploy, confirm the application is responding on the deployed server:

- **jala-point**: `ssh ubuntu@<server> "pm2 status"` — check that processes are `online`.
- If processes are not online, go to Recovery.

## Failure modes

- **SSH connection refused** — check network connectivity and server status. Do not retry without user confirmation.
- **nvm use 20 fails** — Node 20 not installed on server. Report the error.
- **`pm2: command not found` after `nvm use 20`** — expected on `app.jala.tech`: pm2 5.3.1 is only installed under Node v20.13.1. Switch back with `nvm use 20.13.1` before restarting; do not install pm2 under another Node version (that spawns a separate daemon).
- **git pull fails with "no tracking information"** — the local `main` checkout has no upstream configured. Use `git pull origin main`.
- **git pull fails** — branch may not exist or remote has changed. Check branch name (production is `main`).
- **pnpm install fails** — dependency conflict or lock file mismatch. Report the error output.
- **pnpm build fails** — build error. Report the error; do not retry without fixing the underlying issue.
- **pm2 restart fails** — process not found. Check if pm2 is running.
- **stash pop conflict** — `git stash pop` has conflicts. Read each conflicted file, understand both sides, and merge intelligently — keep the deployed code for structural changes (config, lock files), keep the stashed changes for business logic. If irreconcilable, save to `/tmp/unstashed.patch` and report.

## Recovery

If deploy fails or verification fails, rollback to the commit hash captured before the deploy. Pass it to the recovery command.

```sh
ssh ubuntu@<server>
cd Code/Web/jala-point

# rollback
git checkout <commit-hash-from-above>
source ~/.nvm/nvm.sh
nvm use 20
pnpm install
pnpm build
# production (app.jala.tech): pm2 5.3.1 only exists under Node v20.13.1 —
# switch back before restarting, never install or upgrade pm2
nvm use 20.13.1
pm2 restart jala-points
```
