---
name: deploy-jala
description: "Deploy Jala products to staging or production. Use when the user says 'deploy jala', 'deploy jala-web', 'deploy jala-web-next', 'deploy jala-point', 'deploy jala-odoo-custom-addons', 'deploy staging', 'deploy production', or asks to ship a Jala product."
metadata:
  author: felix-agent
  kind: operational
  version: "1.0.0"
  permissions: deploy.write
  match: deploy jala, deploy jala-web, deploy jala-web-next, deploy jala-point, deploy jala-odoo-custom-addons, deploy staging, deploy production, ship jala, release jala
---

# Deploy Jala

## Purpose

Orchestrate deployment of Jala products to staging or production. Each product has its own deploy sequence — this skill resolves which one, then delegates to the use case file that holds the exact steps.

## When to use

Activate when the user asks to deploy, ship, or release any Jala product. Trigger words include "deploy jala", "deploy jala-web", "deploy jala-web-next", "deploy jala-point", "deploy jala-odoo-custom-addons", "deploy staging", "deploy production".

## Out of scope

- Non-Jala products
- Infrastructure changes (use `aws-jala`, `vercel-jala`)
- Code changes or commits — this skill only deploys

## Use cases

- **Deploy jala-web** — read `references/use-cases/deploy-jala-web.md` when the user asks to deploy jala-web, ship jala-web, or release jala-web to staging or production.
- **Deploy jala-web-next** — read `references/use-cases/deploy-jala-web-next.md` when the user asks to deploy jala-web-next, ship jala-web-next, or release jala-web-next to staging or production.
- **Deploy jala-point** — read `references/use-cases/deploy-jala-point.md` when the user asks to deploy jala-point, ship jala-point, or release jala-point to staging or production.
- **Deploy jala-odoo-custom-addons** — read `references/use-cases/deploy-jala-odoo-custom-addons.md` when the user asks to deploy jala-odoo-custom-addons, ship jala-odoo-custom-addons, or release jala-odoo-custom-addons to staging or production.

## Permissions

Request the bare permission shown below; the runtime stores grants under this skill id.

- `deploy.write` — execute deploy commands, restart services, pull code on servers.

## Execution

1. **Resolve permissions.** Call the runtime check-and-request helper in `PERMISSIONS.md` with `skill: "deploy-jala"` and the Skill-local permissions required for this operation. Continue only on `authorized`; on `pending`, send the Permission pause notice and end the turn. A helper error keeps the operation blocked.
2. **Identify product and environment.** From the user's request, determine which product (jala-web, jala-web-next, jala-point, jala-odoo-custom-addons) and which environment (staging, production). Both must be known before proceeding — if either is unclear, ask and wait for the answer.
3. **Load the use case.** Read the matching use case file. It holds the exact steps, branch rules, and commands.
4. **Confirm before deploy.** Show the user the commands that will run and the target environment. Proceed only after explicit confirmation.
5. **Capture commit hash.** Before deploying, SSH into the server and capture `git rev-parse HEAD`. Save this value — it is the rollback target.
6. **Execute the deploy.** Run the commands in order. Report each step's outcome.
7. **Verify.** Confirm the deploy succeeded — check process status, HTTP response, or relevant health indicator.
8. **On failure, rollback.** If verification fails, SSH into the server, checkout the saved commit, and re-run the install/build commands. The use case file has the exact recovery commands.
9. **Resolve stash conflicts.** If `git stash pop` has conflicts, read each conflicted file, understand what the stashed change was doing and what the deployed code changed, then merge both sides — keep the deployed code for structural changes (config, migrations), keep the stashed changes for business logic. If a conflict is irreconcilable, save to a patch file and report it.

## Output

Keep replies concise and operational. Show the commands being run, the environment targeted, and the outcome. Flag any step that fails before continuing.

## Constraints

- If SSH fails, report the connection error and stop.
- If a deploy command fails, stop and report — do not skip to the next step.
- If a verification check fails, rollback to the saved commit before reporting the failure.
- Always capture the current commit hash before deploying, so rollback is possible.
