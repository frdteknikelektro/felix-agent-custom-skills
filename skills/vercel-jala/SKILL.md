---
name: vercel-jala
description: "Manage Jala's Vercel account via the vercel CLI — deploy, domains, env vars, projects, logs, rollback. Prefer this skill over the generic vercel skill for any Jala target."
metadata:
  author: felix-agent
  kind: operational
  version: "1.0.0"
  permissions: vercel.read, vercel.write
  match: vercel jala, jala vercel, jala deploy, jala domain, jala env, jala logs, jala rollback, jala project, jala alias
env:
  - key: VERCEL_JALA_TOKEN
    description: Vercel token for Jala account (exported as VERCEL_TOKEN for the vercel CLI)
    required: true
---

# Vercel Jala Management

## Purpose

Operate Jala's separate Vercel account through the `vercel` CLI. This skill extends the base `vercel` skill. Every operation, permission policy, destructive-operation gate, CLI availability check, and command reference is identical. This skill only overrides the credential contract and team/scope defaults.

**Execution:** Call the runtime check-and-request helper in `PERMISSIONS.md` with `skill: "vercel-jala"` and the Skill-local permissions required for this operation. Continue only on `authorized`; on `pending`, send the Permission pause notice and end the turn. A helper error keeps the operation blocked. Export `VERCEL_TOKEN="$VERCEL_JALA_TOKEN"` and verify with `vercel whoami --scope jala` before any command. Then follow the base `vercel` skill's execution steps.

Do not duplicate operation documentation. This file documents only what is different.

## When to use

Activate when the user asks to operate specifically on Jala's Vercel account. Trigger words include "vercel jala", "jala vercel", "jala deploy", "jala domain", "jala project".

## Out of scope

- Non-Jala Vercel accounts or projects — route to the base `vercel` skill
- Operations not covered by the Vercel CLI

## Use cases

- **Deploy Jala project**: user asks "deploy jala-web to vercel" → `export VERCEL_TOKEN="$VERCEL_JALA_TOKEN" && vercel deploy --prod --scope jala`
- **List Jala env vars**: user asks "what env vars does Jala production have" → `vercel env ls production --scope jala`
- **Add Jala domain**: user asks "add jala.myapp.com" → `vercel domains add <domain> --scope jala`
- **Rollback Jala deploy**: user asks "rollback jala production" → `vercel rollback --prod --scope jala`

## Permissions

Same permission policy as the base `vercel` skill. Request the bare permission shown below; the runtime stores grants under this skill id.

- `vercel.read` — inspection, listing, viewing, pulling.
- `vercel.write` — deploy, create, add, remove, set, delete, promote, rollback, link, unlink.

If an operation is ambiguous, treat it as `vercel.write` unless the user is only asking to inspect or explain current state.

Destructive operations are allowed only when the user explicitly asks — same gating as the base skill.

## Environment (overrides base)

Tokens are in the environment. The Jala account uses its own token:

- `VERCEL_JALA_TOKEN` — Jala-specific Vercel personal access token or team-scoped token

Command pattern:

```bash
export VERCEL_TOKEN="$VERCEL_JALA_TOKEN"
```

Verify:

```bash
test -n "$VERCEL_JALA_TOKEN" &&
export VERCEL_TOKEN="$VERCEL_JALA_TOKEN" &&
export VERCEL_SCOPE="--scope jala" &&
vercel whoami --scope jala
```

Note: the `vercel` CLI reads `VERCEL_TOKEN`. The Jala value is mapped in: `VERCEL_TOKEN="$VERCEL_JALA_TOKEN"`. Never print the token value.

The Jala account's default team is JALA Tech (slug `jala`). The bare `vercel whoami` with the Jala token fails on the token's server-side default scope (`jala-pes-projects`), so always scope Jala commands:

```bash
export VERCEL_SCOPE="--scope jala"
```

## CLI Not Found

If a `vercel` command fails because the binary is missing, report it as a runtime error. Say: "The `vercel` CLI is not installed. Use `install-tool` to install it, then retry." Do not pre-emptively check for the CLI.

## Operations

Read [../vercel/SKILL.md](../vercel/SKILL.md) for any operation not documented here.

Every command must be preceded by using `VERCEL_TOKEN="$VERCEL_JALA_TOKEN"` and `--scope jala` (or `$VERCEL_SCOPE`).

## Quick Examples

Every example maps `VERCEL_JALA_TOKEN` to `VERCEL_TOKEN`:

```bash
export VERCEL_TOKEN="$VERCEL_JALA_TOKEN"
export VERCEL_SCOPE="--scope jala"
vercel whoami --scope jala
```

- `vercel deploy --prod --scope jala` — deploy to production
- `vercel env ls production --scope jala` — list production env vars
- `vercel env add DATABASE_URL production --scope jala` — add an env var
- `vercel inspect <url> --scope jala` — inspect a deployment
- `vercel domains add <domain> --scope jala` — add a custom domain
- `vercel rollback --prod --scope jala` — rollback production

## Output

Same as base `vercel` skill. Keep replies concise and operational. Include project name, deployment URL, domain, env key names (values redacted), and scope. Never print the `VERCEL_JALA_TOKEN` value, any env var values, or full signed request material.
