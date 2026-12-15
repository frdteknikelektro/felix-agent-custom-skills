# Security Engineer Skill delegates to whatever skills are available at runtime

## Status

Accepted

## Context

A security assessment spans cloud configuration, repository state, web-facing services, and
logs. Hardcoding the integration list would lock the skill to the tooling that happened to exist
when it was written, while Felix already exposes specialized Base Skills and tools that change
over time.

## Decision

`security-engineer` is a standalone Base Skill that owns the assessment workflow and the evidence
standard, but discovers its operations at runtime from the skills and tools available in the
current turn. It does not declare a fixed integration list, and it does not carry credentials
that duplicate a platform Base Skill.

Because operations are dynamic, authorization follows the same path: a delegated action requires
the permission of the skill that owns that action, plus `security-engineer.report` for writing the
assessment output. The Security Engineer Skill itself never holds a write permission for a target
platform.

## Consequences

- Adding coverage for a new platform does not require editing the skill's integration list; it
  requires the relevant capability and permission to be available in the run.
- The skill's behavior is less predictable from static inspection alone. Contract tests can
  assert the workflow and output shape, but only a sandbox acceptance run proves a real
  assessment end to end.
- A scheduled run inherits only the permissions granted to the scheduler job that created it, so
  a job without the underlying platform permission fails closed rather than falling back to
  generic credentials.
