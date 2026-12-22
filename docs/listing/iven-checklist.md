# What only Iven can do before listing

First written 26 Nov 2026 for change `add-plugin-listing-readiness`; updated 2 Dec 2026 for `narrow-first-listing`.

**Decided (2 Dec 2026)**
- MIT licence for code and skills; data licences are separate.
- Support email support@feimacode.com (support URL `docs/support.md`). Governing law (Victoria) and 30-day log retention confirmed with the other conditions.
- Icon option A, `plugin/.claude-plugin/icon.png` (the Claude directory wants it there; the ChatGPT zip carries a copy at `assets/icon.png`). Claude keeps the first icon it sees, so submit with this one. OpenAI category: Education & Research.
- Listing scope: energy, domestic courses and international courses. Health cover, home loans and careers stay internal (`skills-held/`).

**Release and deploy**
1. After the 0.2.0 PR merges: `git pull && npm run release:bump -- 0.2.0 && git push origin v0.2.0` (or run `release.yml` by hand on main).
2. feima-infra: `ASKRIGHTO_PUBLIC_VERTICALS=energy,courses-domestic,cricos` (loaded list unchanged), deploy `-e askrighto_version=0.2.0`, then `npm run release:smoke` (expects 16 tools). Energy plans and CRICOS loaded so reviewers see real data.

**Submit**
3. Claude: https://claude.ai/directory/manage > Submit new > Plugin bundle, repository `feimacode/askrighto`, folder `plugin`; submit the connector too.
4. OpenAI: Platform dashboard > Plugins > upload `askrighto-chatgpt-directory-0.2.0.zip` from the release (the portal needs its `auth.type: none` declaration; the plain `askrighto-chatgpt-plugin` zip is for manual installs), set `ASKRIGHTO_OPENAI_CHALLENGE` in feima-infra, attach the demo recording URL, attestations, Australia.
5. Google (later): Connected Apps preview; paste the `google-connected-apps.json` text to infra.

**Evidence**
6. Demo recording and screenshots: an energy comparison, a domestic course search with official links, an international course comparison.
7. Run `docs/skills/activation-prompts.md` on each host after install.

**Still open, not blocking this listing:** the legal views `release:check` prints (cdr-banking-live, health-cover-products, health-cover-rates, career-outcomes, aer-benchmarks). Only aer-benchmarks touches a listed vertical (energy typical usage).
