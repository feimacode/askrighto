## 1. Repo (askrighto)
- [ ] 1.1 Create `dev` from `main`; Iven makes it the default branch and adds the same protection as `main`
- [ ] 1.2 `image.yml`: build `:dev` and `:sha-*` on pushes to `dev`; drop `:latest` on `main`; CI also runs on PRs to `dev`
- [ ] 1.3 `plugin.mjs`: build `askrighto-next` (name, display name, dev `serverUrl`) beside the listed plugin; add the dev variant to the zip checks; marketplace entry on `dev` only
- [ ] 1.4 `docs/releasing.md`: release PR `dev` → `main`, tag on `main`, merge `main` back into `dev`; hotfix path
- [ ] 1.5 `docs/deploying.md` and `docs/install-plugin.md`: the dev server and how testers install `askrighto-next`

## 2. Infra (feima-infra)
- [ ] 2.1 Check VM memory (`free -m`, `docker stats`) and agree the dev cap
- [ ] 2.2 `global_dev` vars: domain, port, path, network, `askrighto_version: dev`, auto-update timer, `DATABASE_SCHEMA=askrighto_dev`, all verticals public, sync off, 384 MB
- [ ] 2.3 `deploy-askrighto-dev.yml`; the auto-update task reused from the open-design role or shared
- [ ] 2.4 Prod: default `askrighto_version: stable`; fail on `dev` or `latest`; set `askrighto_public_verticals: energy,courses-domestic,cricos`
- [ ] 2.5 Vault: `vault_askrighto_dev_database_url` for a role limited to `askrighto_dev` (Iven creates the role)

## 3. Verify
- [ ] 3.1 A merge to `dev` reaches the dev server within 10 minutes; prod `/healthz` version unchanged
- [ ] 3.2 `release:smoke` against dev (all tools) and prod (16 tools)
- [ ] 3.3 Install `askrighto-next` in Claude and ChatGPT desktop beside the listed plugin
