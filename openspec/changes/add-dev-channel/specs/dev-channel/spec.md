## ADDED Requirements

### Requirement: Listed versions are isolated from development
Merges to `dev` SHALL NOT change what users of the listed plugin or the production server get. Production SHALL run only a versioned image, and the directory packages SHALL come only from `main` or a release.

#### Scenario: A merge to dev
- **WHEN** a pull request merges into `dev`
- **THEN** the `:dev` image is built and the dev server picks it up, while production and `main` are unchanged

#### Scenario: Production refuses a moving tag
- **WHEN** the production deploy is run with `askrighto_version` set to `dev` or `latest`
- **THEN** the role fails before changing the running container

### Requirement: Dev server
A dev server SHALL run the head of `dev` at its own domain, with its own schema in the shared PostgreSQL and every vertical on `/mcp`, and SHALL never run the daily energy sync.

#### Scenario: Dev data stays apart
- **WHEN** a migration runs on the dev server
- **THEN** it touches only the `askrighto_dev` schema

### Requirement: Dev plugin
A plugin named `askrighto-next` SHALL be built from the same skills with the dev server URL, and SHALL never be submitted to a directory.

#### Scenario: Zips name their server
- **WHEN** `npm run plugin:build` runs
- **THEN** the listed zips name only `askrighto.feimacode.com` and the `-next` zips name only the dev host
