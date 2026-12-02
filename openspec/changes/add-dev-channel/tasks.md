## 1. Repo (askrighto)
- [x] 1.1 Create `dev` from `main` at 0.2.0 (done 3 Dec 2026). Iven still adds the `main` ruleset (`pr-source` and tests required)
- [x] 1.2 `ci.yml`: run on PRs into `dev` and `main`; add the `pr-source` job
- [x] 1.3 `image.yml`: drop `:latest` on `main` (keep `sha-*` for manual runs)
- [x] 1.4 `scripts/next-channel.mjs` (`version <run>` from git tags; `plugins --version --out`) with tests, ported from open-design
- [x] 1.5 `dev-publish.yml`: nightly 16:00 UTC plus dispatch, skip when unchanged, full suite, stamp the version in the checkout, push `:dev` and `:X.Y.Z-dev.N`, rewrite `feimacode/askrighto-next`, attach the next ChatGPT zip
- [x] 1.6 `release.yml` runs on `dev` by hand (tags `dev`'s head); `docs/releasing.md` gets "Branches and channels" and "Releasing from dev", including hotfixes and merge commits
- [x] 1.7 `docs/install-plugin.md` and `docs/deploying.md`: how testers install `askrighto-next`, and the dev host

## 2. Infra (feima-infra)
- [ ] 2.1 Check VM memory (`free -m`, `docker stats`) and agree the dev cap
- [ ] 2.2 `global_dev` vars: domain, port, path, network, `askrighto_version: dev`, auto-update timer, schema `askrighto_dev`, all verticals public, sync off, about 384 MB
- [ ] 2.3 `deploy-askrighto-dev.yml`; share the auto-update task with the open-design role
- [ ] 2.4 Prod: `askrighto_version` default `stable`, fail on `dev` or `latest`; `askrighto_public_verticals: energy,courses-domestic,cricos`
- [ ] 2.5 Vault: `vault_askrighto_dev_database_url` (Iven creates a role limited to `askrighto_dev`)

## 3. Iven
- [ ] 3.1 Create `feimacode/askrighto-next` (public, empty) and the `NEXT_REPO_TOKEN` secret
- [ ] 3.2 Point the Claude directory at `main` (it already reads the default branch)

## 4. Verify
- [ ] 4.1 Dev publish by hand: the dev host reports `0.3.0-dev.N` at `/healthz` within 10 minutes, and prod is unchanged
- [ ] 4.2 `release:smoke` against dev (all tools) and prod (16 tools)
- [ ] 4.3 Install `askrighto-next` from the next marketplace in Claude, and the next zip in ChatGPT desktop
