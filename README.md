# Contradiction Radar — Decided ≠ Building

Codegeist 2026 spike (Apps for Software Teams). Deadline 2026-12-23 04:00 CST.

**One evidence chain, judge-verifiable in 2 minutes:** a Confluence decision says
“ship no earlier than Monday”; the linked Jira issue is due Friday. The issue
panel shows a red card with both pieces of evidence side by side. Move the due
date to Monday, refresh — green. No LLM; deterministic rules, every verdict
shows its evidence.

## What exists now (2026-12-20 spike)
- `src/lib/rules.js` — 3 rules: ship-date, postponed-but-building, cancelled-but-open. Unit-tested (`npm test`).
- `src/resolvers/index.js` — `saveDecision` (Forge KVS) + `getRadar` (KVS + Jira REST `duedate/status` as app).
- `src/frontend/index.jsx` — Confluence macro form + Jira issue panel red/green card, one UI Kit resource.
- `manifest.yml` — macro + `jira:issuePanel`, Confluence required / Jira optional, scopes `read:jira-work`, `storage:app`. App ID placeholder until registered under Ethan's account.

## Deploy (needs Ethan's Atlassian login — API token, never paste in chat)
```bash
cd contradiction-radar && npm install
forge login            # Ethan: email + API token from id.atlassian.com
forge register         # fills app.id in manifest.yml (or forge create in a fresh dir and copy src/)
forge deploy
forge install --demo-site        # Confluence first (required app)
forge install -p jira --demo-site
```
Seed for judges: Confluence page → insert “Contradiction Radar — Decision” →
issue key + earliest date + quote; Jira issue due date before that date → red card.

## Next (after deploy verified)
1. Seed script / one-page judge instructions + install link.
2. Optional Best Agents bonus: `rovo:action` reusing `getRadar` — only if core demo is solid.
3. <5 min public YouTube demo (Ethan uploads), Devpost text: category Software Teams.
