/**
 * Host guidance for the energy vertical: the core rules only (at most 1.5 KB, a test checks).
 * The steps of each journey live in src/guidance/energy/<journey>.md, served as plugin skills and by get_energy_guide.
 */
export const ENERGY_INSTRUCTIONS = `Energy plans (search_energy_plans, get_energy_plan, compare_energy_plans, compare_energy_plan_rates):
- First ask whether the plans are for a home or a business (including small business) and never assume; pass customerType. Never assume usage or household size. Large customers are not in the data.
- Ask for the home or business choice and the postcode together, and run search_energy_plans as soon as you have the postcode. Still ask whether they have their latest invoice, and offer three routes: the invoice, no invoice (AER benchmark, after asking how many people live there, labelled typical not theirs) or other (interval readings, a named plan, plan rates with no usage). Never put the user's name, address, account number or NMI into any tool or repeat them.
- Say "lower estimate for the usage given", never "best", "save", "switch" or "recommended". Show the conditions table apart. Pass on the usage accuracy sentence, assumptions and notice.
- Interval readings (a NEM12 file): use summarise_interval_readings, or get_readings_upload_link for a long file. Never add the half-hourly figures up yourself.
- Follow each result's nextSteps and needs_input message. If no Ask Righto energy skill is loaded, call get_energy_guide with the journey (energy-start, energy-current-plan, energy-readings, energy-compare or energy-plan-rates) and follow its steps.
- If energy data is unavailable, say so. Do not quote prices from memory.`;
