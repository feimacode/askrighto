## ADDED Requirements

### Requirement: One public connector and plugin
The public route and the public plugin SHALL expose every vertical's tools and skills, so a host needs one connector and one plugin.

#### Scenario: Plugin lists all skills
- **WHEN** the plugin packages are built
- **THEN** every skill under `plugin/skills` is listed in `publicSkills` and no internal plugin exists

#### Scenario: Waiver is visible
- **WHEN** `npm run release:check` runs
- **THEN** it prints the 28 Nov 2026 waiver and any legal view still awaited
