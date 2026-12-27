# 🦊 Felix Custom Skills

Custom skills for [Felix Agent](https://github.com/frdteknikelektro/felix-agent) — an AI agent that wraps an LLM backend and routes messages through skill-gated turns.

> 📦 Skills in this repo extend Felix's built-in capabilities. Copy them into a running Felix instance to deploy.

## 🚀 Quick Start

```bash
# Deploy a skill
cp -r skills/<skill-name> /path/to/felix/workspace/catalog/skills/
docker restart felix

# Run tests
npm install
npm test
```

> 💡 Skills are loaded by Felix on boot. You can also create or remove skills via the Felix WebUI (`POST /api/skills` / `DELETE /api/skills/:id`).

> 🔗 Install each overlay alongside its base skill in `workspace/catalog/skills/`. The tables below identify the required base skills.

## 🧩 Skills

### 💻 Platform Skills

| Skill | Description |
|---|---|
| ☁️ `aws` | AWS account administration via `aws` CLI — EC2, IAM, Lambda, billing, Cost Explorer. Reference-backed use-case runbooks |
| ✅ `clickup` | Manage ClickUp workspaces, tasks, documents and collaboration |
| 💬 `crisp` | Crisp customer messaging via REST API — conversations, messages, people profiles, visitors, operators, inboxes, campaigns, and analytics |
| 🐙 `github` | Full GitHub management via `gh` CLI — repos, issues, PRs, releases, workflows, secrets, gists, search |
| 🦊 `gitlab` | Full GitLab management via `glab` CLI — repos, issues, MRs, releases, pipelines, variables, snippets |
| ✉️ `mailgun` | Mailgun email delivery via REST API — sending, domains, suppressions, routes, webhooks, templates, logs, and metrics |
| ✉️ `mailjet` | Mailjet transactional email via REST API — sending, contacts, lists, senders, templates, event callbacks, message history, and statistics |
| 🔔 `onesignal` | OneSignal messaging via REST API — push, email, SMS, users, aliases, tags, subscriptions, messages, and app inventory |
| 📊 `posthog` | PostHog analytics via REST API — events, feature flags, dashboards, HogQL, cohorts, experiments |
| ⚡ `vercel` | Vercel platform management via `vercel` CLI — deploy, domains, env vars, logs, rollback, SSL |

### 🏢 JALA Overlays

| Skill | Extends | Description |
|---|---|---|
| ☁️ `aws-jala` | `aws` | Jala AWS account — same operations with `AWS_JALA_*` credentials |
| ✅ `clickup-jala` | `clickup` | Manage tasks and documents in the JALA workspace |
| 💬 `crisp-jala` | `crisp` | Jala Crisp workspace — same operations with `CRISP_JALA_*` credentials |
| 🐙 `github-jala` | `github` | JALA GitHub account (Atnic org) — same operations with `GITHUB_JALA_TOKEN` |
| 🦊 `gitlab-jala` | `gitlab` | Jala GitLab account (atnic group) — same operations with `GITLAB_JALA_TOKEN` |
| ✉️ `mailgun-jala` | `mailgun` | Jala Mailgun account — same operations with `MAILGUN_JALA_*` credentials |
| ✉️ `mailjet-jala` | `mailjet` | Jala Mailjet account — same operations with `MAILJET_JALA_*` credentials |
| 🔔 `onesignal-jala` | `onesignal` | Jala OneSignal account — same operations with `ONESIGNAL_JALA_*` credentials |
| 📊 `posthog-jala` | `posthog` | Jala PostHog orgs (10590, 28053) — same operations with `POSTHOG_JALA_PERSONAL_KEY` |
| 🛠️ `software-development-jala` | `software-development` | Route repository work through project profiles. Install the external base skill separately. |
| ⚡ `vercel-jala` | `vercel` | Jala Vercel account — same operations with `VERCEL_JALA_TOKEN` |

### ⚙️ Standalone JALA Skills

These skills have their own workflows and do not extend a base skill.

| Skill | Description |
|---|---|
| 🗒️ `daily-standup-meeting-jala` | Create and maintain minutes in `GPT_LIVE_NOTES.md` during the live Jala weekday standup |
| 🚀 `deploy-jala` | Deploy JALA products to staging or production using product-specific runbooks |
| 📋 `odoo-jala` | Odoo 16.0 ERP for Jala via XML-RPC — search, create, update records, download reports, inspect models |
| 🚢 `shorebird-jala` | Shorebird Flutter code-push patch management — inspect releases, move tracks, rollback investigation |

### 🎭 Persona Skills

| Skill | Description |
|---|---|
| 😭 `art-of-melancomedy` | Indonesian gen-z heartbreak comedy persona. Dispatches punchline generation to a high-reasoning subagent via `delegate.sh` |

## 📂 Skill Anatomy

Every skill follows a consistent structure defined by `SKILL.md`:

```
skills/<skill-name>/
├── SKILL.md                  # 🗒️  Skill definition with YAML frontmatter
├── agents/                   # 🔌 Agent harness config (optional)
│   └── openai.yaml
├── references/               # 📖 Context docs and use-case runbooks (optional)
│   └── use-cases/
└── scripts/                  # 🔨 Helper scripts (optional)
```

### 📋 SKILL.md Sections

Each `SKILL.md` follows this template order:

```
## Purpose       — 🎯 what the skill does and why
## When to use   — 🔔 trigger phrases and activation conditions
## Out of scope  — 🚫 what this skill does NOT handle
## Use Cases     — 📝 concrete end-to-end scenarios
## Permissions   — 🔐 skill-local permission names; Felix adds the skill namespace
## Workflow      — 🔄 step-by-step operating procedure
## Environment   — 🔑 env vars the skill consumes (and their frontmatter `env:` contract)
## Checks        — ✅ pre/post execution checklist
```

Declare permissions in the skill-local vocabulary (`read`, `write`, `send`, or a scoped form such as `read.<scope>`). Felix adds `<skill-id>:` when it stores and evaluates the grant. Existing skills retain their current declarations for compatibility.

## 🔗 Relationship with Felix Agent

This repo provides skills for the **[🦊 felix-agent](https://github.com/frdteknikelektro/felix-agent)** runtime. Skills here are not bundled in the Felix base image — deploy them by copying into Felix's `workspace/catalog/skills/` directory. Felix auto-loads all skills from that path on startup.

For the core agent (Docker setup, owner console, chat adapters), see the [felix-agent repository](https://github.com/frdteknikelektro/felix-agent).

## 🧪 Development

```bash
npm install          # 📥 install dev dependencies
npm test             # ✅ run all tests (vitest)
npm run lint         # 🔍 typecheck (tsc --noEmit)
```

### ✨ Adding a New Skill

1. 📋 Copy `template-skill` from felix-agent as a starting point
2. 📝 Create `skills/<skill-name>/SKILL.md` with the required YAML frontmatter (`id`, `name`, `description`, `version`, `kind`, `permissions`, `env`, `match`)
3. 📐 Follow the section order: `Purpose` → `When to use` → `Out of scope` → `Use Cases` → `Permissions` → `Workflow` → `Checks`
4. 📁 Add references, agent configs, or scripts as needed
5. 🧪 Write tests in `tests/<skill-name>.test.ts`
