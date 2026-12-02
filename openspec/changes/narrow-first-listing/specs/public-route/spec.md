## ADDED Requirements

### Requirement: Listed verticals only
The public route and the public plugin SHALL expose the listed verticals only, superseding "One public connector and plugin" from `merge-internal-into-public` for the listing (from 2 Dec 2026: `energy`, `courses-domestic`, `cricos`), with one connector and one plugin. Skills of verticals that are not listed SHALL live in `skills-held/` and SHALL NOT be packaged.

#### Scenario: Plugin lists only listed skills
- **WHEN** the plugin packages are built
- **THEN** every skill under `plugin/skills` is listed in `publicSkills`, and no health cover, home loan or career skill is in any zip

#### Scenario: Live route matches the listing
- **WHEN** `npm run release:smoke` runs against production
- **THEN** `/mcp` lists exactly the 16 tools in `publicTools`

#### Scenario: Waiver is visible
- **WHEN** `npm run release:check` runs
- **THEN** it prints the 28 Nov 2026 waiver and any legal view still awaited
