# Security Engineer: research for PRD context

Question: why does Felix Agent need a defensive security-engineer skill now? Findings from primary sources, cited per claim. Secondary Indonesian attack-volume figures found in reporting are recorded as unverified, not as facts.

## ARTEX: what it is and who abuses it

- ARTEX (AI autonomous penetration testing system) is a Go + Next.js + PostgreSQL multi-agent LLM pentest framework: a goals model breaks an engagement into verifiable objectives, a planner reads a knowledge graph of discovered assets and findings and issues intents, worker agents execute with a real shell and offensive tools, and a reporter documents confirmed findings. (Source: Microsoft Security Blog, "What defenders need to know about ARTEX", 25 Nov 2026: https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/)
- Released as open source in July 2026 by GitHub user Autumn-27 with a Chinese-language interface. The original developer removed the source in October 2026, but forks continue to publish ARTEX in many languages. In November 2026, ThreatBook claimed ownership and began offering commercial ARTEX Pro. (Source: same Microsoft blog.)
- As of November 2026, many threat actors had abused ARTEX to accelerate reconnaissance, credential attacks, and web application exploitation. Microsoft names Storm-0940, Storm-3358, Onyx Sleet, Pearl Sleet, Crystal Typhoon, and Salt Typhoon. (Source: same Microsoft blog, og:summary and body.)
- In the weeks before 25 Nov 2026, distinct campaigns used ARTEX to search public repositories for exposed secrets, enable supply-chain compromise, and scan internet-facing systems for exploitation. Depending on configuration and target defenses, ARTEX can advance from reconnaissance to persistent privileged access "in a matter of minutes". (Source: same Microsoft blog.)
- ARTEX introduces no new attack techniques. It runs common pentest tools and tries approach after approach at machine speed. Static indicators (source IP, user agent) are unreliable because actors vary them; the durable signal is behavioral: many varied requests in a brief time, retries of the same technique, then next-stage movement at machine speed. (Source: same Microsoft blog.)

## Storm-0940 campaign: scale and speed (primary reporting)

- As early as September 2026, China-aligned Storm-0940 used ARTEX against hundreds of organizations globally across aerospace/defense, automotive, chemicals, energy, financial services, government, legal, manufacturing, media, military, semiconductor, software, technology, think tanks and non-profits. (Source: Microsoft Security Blog, "AI-driven, large-scale nation-state campaign using ARTEX enables supply chain compromise", 21 Oct 2026: https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/)
- Several ARTEX-driven attacks reached privileged access in under 3 hours from initial targeting. Activity generated large log volume that could alert defenders, but speed left little time to respond and remediate in a coordinated way. (Source: same.)
- Example burst: 10-14 Oct 2026, infrastructure at 144.172.64[.]99 ran a password-spray campaign against 327 accounts across 8 organizations; telemetry captured 151,000+ failed logons, peaking at 2,900 failures per minute and concentrating 111,000+ failures into a single day. (Source: same.)
- After acquiring ConnectWise cloud application identities, agents authenticated to downstream Microsoft 365 tenants using the apps' existing trust, then ran reconnaissance, credential changes, and privilege modification via Microsoft Graph. (Source: same.)

## Microsoft defender guidance (what defenders are told to do)

- Reduce internet-facing exposure, secure credentials and secrets, and limit lateral movement paths; enable automatic attack disruption in Defender XDR where available. (Source: 25 Nov 2026 blog.)
- Hunt for bursts of web requests, scanning, or failed sign-ins from one source; web-server processes spawning shells or downloading tools (curl, wget, netcat); new script files in web folders; reads of credential/secret files; service-principal sign-ins followed by credential changes or role assignments. Separate confirmed evidence from assumptions. (Source: same, hunting prompt.)
- Specific hunting patterns: devices reading 3+ kinds of credential/secret files within 10 minutes (e.g. /etc/shadow, .env, private keys, cloud credential files); one source attempting service-principal sign-ins for 3+ applications in an hour with failures (error codes 7000215, 7000222) preceding a success; one identity adding/changing application credentials and assigning roles within an hour. (Source: same, KQL prompts.)

## ARTEX the tool (primary repo)

- BaaRai/ARTEX on GitHub: "AI autonomous penetration testing system. Self-hosted, model-agnostic, evidence-backed findings. Community continuation of Autumn-27/ARTEX, AGPL-3.0." 40,513 stars, 14,765 forks at time of research (14 Dec 2026). Docker stack: PostgreSQL, panel (port 8787), runner, build-only worker and egress-proxy images. (Source: https://github.com/BaaRai/ARTEX and its README via GitHub API.)

## Indonesia: what could and could not be verified

- A detikcom tag-page snippet claimed "Serangan Siber di Indonesia Tembus 257 Juta pada Semester I 2026" attributed to threat-intel platform awanpintar.id. This is a secondary snippet, not a BSSN/Komdigi primary publication. It is unverified and must not be cited as fact in the PRD.
- Searches for BSSN annual statistics and Komdigi statements on the June 2024 National Data Center (PDN) ransomware incident returned only generic agency homepages via the available search path. The PDN incident itself (June 2024, ransomware against the temporary National Data Center, extensive government-service disruption) is widely documented in encyclopedic sources, but no primary BSSN/Komdigi figure was retrieved in this pass. Treat PDN as context, not as a quantified claim, until a primary source is cited.
- The FBI warning on ARTEX is attested by Media Indonesia (18 Nov 2026, "Apa Itu ARTEX Mengenal Ancaman AI yang Diperingatkan FBI") and Economic Times/Reuters coverage, but no FBI primary page (IC3/PSA) was retrieved in this pass. Cite the Microsoft reporting as primary; attribute the FBI warning to its reporting.

## Implication for this PRD

1. Attackers now scan public repositories for exposed secrets and probe internet-facing systems automatically, moving from recon to privileged access in minutes to under 3 hours in documented cases. A manual, one-off review cannot keep up; assessment has to be repeatable and scheduled.
2. The durable detection signal is behavioral (bursts, retries, stage progression), which maps directly to the `artex-detection` playbook: log analysis for those patterns, hypotheses labeled until corroborated.
3. Microsoft's mitigations (reduce internet-facing exposure, secure credentials/secrets, limit lateral movement) map to the other playbooks: `cloud-config`, `repo-hygiene`, `web-exposure`, `host-hardening`. The skill's job is to evidence those exposures continuously, not to exploit them.
4. ARTEX itself binds every finding to captured traffic. The defensive mirror is the same standard: no finding without reproducible evidence. That is the Evidence-Backed Finding rule in the PRD.
