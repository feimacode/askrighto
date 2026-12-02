## ADDED Requirements

### Requirement: Listed versions are isolated from development
Pull requests SHALL merge into `dev`. `main` SHALL change only by a merge from `dev` at a release or from a `hotfix/*` branch, and production SHALL run only a versioned image.

#### Scenario: A pull request into main from a feature branch
- **WHEN** a pull request into `main` comes from a branch other than `dev` or `hotfix/*`
- **THEN** the `pr-source` check fails

#### Scenario: Production refuses a moving tag
- **WHEN** the production deploy runs with `askrighto_version` set to `dev` or `latest`
- **THEN** the role fails before changing the running container

### Requirement: Next channel
A dev build SHALL run nightly when `dev` has moved, and on demand. It SHALL run the full suite, push the image as `:dev` and `:X.Y.Z-dev.N`, and rewrite `feimacode/askrighto-next` with the plugin `askrighto-next` pointed at the dev host. No file in this repository SHALL name the dev host.

#### Scenario: Nothing new on dev
- **WHEN** the nightly run finds `dev` at the commit of the last build
- **THEN** it skips the build

#### Scenario: Dev version sorts above stable
- **WHEN** the packages are at `0.2.0` and tag `v0.2.0` exists
- **THEN** the dev build version is `0.3.0-dev.<run>`

### Requirement: Dev host
The dev host SHALL run the `:dev` image with its own schema `askrighto_dev` and every vertical on `/mcp`, and SHALL never run the daily energy sync.

#### Scenario: Dev data stays apart
- **WHEN** a migration runs on the dev host
- **THEN** it touches only the `askrighto_dev` schema
