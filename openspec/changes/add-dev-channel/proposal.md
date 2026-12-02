## Why

Ask Righto 0.2.0 is going to the Claude and ChatGPT directories. Today every merge to `main` builds `:latest`, the feima-infra deploy defaults to `latest`, and the Claude marketplace and directory read the `plugin/` folder on `main`. So day-to-day work can reach listed users by accident: a redeploy without a version, a skill edit, or a manifest change. Iven (2 Dec 2026) asked for a dev server and a dev branch, as `feimacode/open-design-agent-kit` now has (feima-infra PR #16: the dev gateway at `design-dev.feimacode.com` follows a moving `:dev` image, and the `feima-design-next` plugins point there).

## What Changes

- **Branches.** New long-lived branch `dev`, which becomes the GitHub default branch, so pull requests target it. `main` only moves when a release is cut from `dev`, so it always matches the latest published version. Hotfixes branch from `main` and are merged back into `dev`.
- **Images.** `image.yml` builds `:dev` and `:sha-<sha>` on every push to `dev`. It stops building `:latest` on `main`. Versioned images (`:<version>`, `:stable`) still come only from `release.yml` on a `v*` tag.
- **Dev server.** `askrighto-dev.feimacode.com` in feima-infra's `global_dev` group. It runs the same role on the `:dev` image, with a systemd timer that pulls it, and its own compose project, port, network and schema. Prod refuses the `dev` tag and pins a version (default `stable`, not `latest`).
- **Dev data.** Its own schema `askrighto_dev` in the shared PostgreSQL, rebuildable like prod. The daily energy sync is off on dev, which loads by hand or weekly, so retailers see no doubled traffic. CRICOS is loaded on deploy as in prod.
- **Dev plugin.** A second plugin, `askrighto-next` ("Ask Righto (next)"), built from the same skills with `serverUrl` set to the dev server. It is listed in the marketplace file on `dev` only and is never submitted to a directory. Testers install it beside or instead of the listed plugin.
- **Verticals on dev.** Dev serves every vertical on `/mcp`, including health cover, home loans and careers, so held work can be tried before it is listed. Prod keeps `energy,courses-domestic,cricos`.
- **Release flow.** Open a release PR from `dev` to `main` (changelog, `release:bump --no-git`), merge it, tag `v*` on `main`, deploy that version, then run the smoke check. Afterwards `main` is merged back into `dev`.
- **Directories.** The Claude directory submission points at `main` (or follows `v*` tags), never at `dev`. The ChatGPT zip always comes from a release.

## Impact

- The repository default branch and branch protection change (Iven, in GitHub settings).
- New workflow triggers and a second plugin build.
- A new feima-infra playbook, group vars and a vault secret (`vault_askrighto_dev_database_url`). The dev schema needs a DB role with rights on `askrighto_dev` only.
- **VM memory.** The single VM has little RAM to spare (the dev gateway was capped at 640 MB). The dev server is capped at about 384 MB and runs no health or careers load. This needs a check on the VM before deploy.
- Data sources: none new. The same open data as prod, loaded into a second schema.
