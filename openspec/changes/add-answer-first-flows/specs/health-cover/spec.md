## ADDED Requirements

### Requirement: Answer first with partial information
Health cover tools and guidance SHALL give a useful result from whatever the person has said and state what was assumed or left open.

#### Scenario: Search with nothing given
- **WHEN** `search_health_cover_products` runs with no filters
- **THEN** it returns products and an assumptions line listing the unused inputs

#### Scenario: Rebate with no income
- **WHEN** `estimate_premium_after_rebate` runs with no tier or income
- **THEN** it returns the premium after rebate for every tier, labelled, with an assumptions line

#### Scenario: Surcharge with no income
- **WHEN** `check_levy_surcharge_breakeven` runs without income or household
- **THEN** it works out no figure and points to `get_health_cover_rules`
