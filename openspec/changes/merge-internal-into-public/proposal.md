## Why

Hosts get confused when a tester has two Ask Righto connectors (public `/mcp` and the secret `/mcp-internal/<token>`). On 28 Nov 2026 Iven chose "Everything public now" on the decision card: every vertical goes on the public route, knowing the legal views for `cdr-banking-live`, `health-cover-products`, `health-cover-rates` and `career-outcomes` are not done and AGENTS.md rule 5 says credit and insurance products wait for them.

## What Changes

- The public plugin (`plugin/`) takes over every skill from `plugin-internal/`; the internal plugin is retired and the marketplace lists one plugin.
- `publicTools` in the plugin config lists the tools of all six verticals (29 tools); the release smoke test then expects them on `/mcp`.
- `src/core/promotion-waivers.json` records the decision; `release:check` prints it with the still-open legal views and no longer fails a public `home-loans`.
- `docs/promotion-checklist.md`, `docs/deploying.md`, AGENTS.md rule 5 and the skill docs say so.
- The live `ASKRIGHTO_PUBLIC_VERTICALS` setting lives in feima-infra and is changed there, not in this repo.

## Impact

Public users can reach home loan and health cover comparison before the legal views. The skills and tools still give facts and calculations only. Rollback: remove a vertical from `ASKRIGHTO_PUBLIC_VERTICALS` and redeploy. Listing impact: resubmit (new tools and skills).
