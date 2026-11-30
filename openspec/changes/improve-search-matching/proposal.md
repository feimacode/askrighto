# Proposal

## Why

Iven (30 Nov 2026): search results often miss the records people want, and users cannot be expected to type exact keywords. Reading the code shows why. There is no database search. Each search loads a dataset in memory and filters it with an all-words substring test:

| Tool | Rule today | Typical miss |
| --- | --- | --- |
| `search_domestic_courses` (`src/courses/catalogue.ts`) | every query word must be a substring of the course name | "nursing degree in Melbourne" finds nothing ("degree", "melbourne" are not in the name); "doctor" does not find Medicine |
| `search_international_courses` (`src/tools/intl-tools.ts`) | every word must start a word in the course or provider name (4+ letters prefix) | same; no synonyms, no typo tolerance, results ordered A to Z |
| `find_occupations` (`src/tools/career-tools.ts`) | every word a substring of the ANZSCO name | "software developer" misses "Software and Applications Programmers" |
| `search_energy_plans` | no feature input at all | "free power", "Solar Sharer" and "Midday Power Saver" all mean free hours, nothing links them. Covered by `add-energy-plan-search` (planned 25 Nov, not built) |

One extra word makes the whole result empty, and nothing is ranked. The host model understands the user, but the tools give it no way to hand that understanding over.

## What Changes

- **A shared matcher** (`src/core/search/`) replaces the three copies: normalise text, tokenise, light plural and prefix matching, edit distance 1 for words of five or more letters, drop filler words ("degree", "course", "in", "uni"), then **score** each record. Every content word must still be satisfied (a result never silently drops a word the user typed), but a word can be satisfied by an exact word, a word start, a synonym, a one-letter typo fix or a keyword. Better matches (exact over prefix over synonym over typo, name over provider) rank first.
- **A `keywords` input** (flat `string[]`, up to 8) on the three search tools. The host model puts synonyms and related terms here ("doctor" becomes `["medicine","medical"]`). Matching is OR across keywords, and `query` keeps its meaning. The tool descriptions tell the host to expand.
- **A small curated synonym table** (`src/core/search/synonyms.json`, reviewed by hand, each group sourced from a classification title or an ANZSCO/ASCED field name) as a safety net for hosts that do not expand.
- **Evidence in each row:** which terms matched, in which field, and whether a synonym or a typo fix was used. Nothing is claimed that the record does not show (rule 1).
- **Better empty results:** name the terms that matched nothing, give the nearest names from the data, and say what to try. Never an empty list with no hint.
- **Place words** ("Melbourne", "Clayton") that match a campus or city are applied as a soft campus match and ranked, not required in the name.
- **A miss set and measurement:** `test/search/misses.json` holds real queries that failed (Iven's examples first), each with the records that should be found. A test reports recall before and after and fails below an agreed floor.
- **Energy:** no new work here. The free-hours alias and zero-rate detection stay in `add-energy-plan-search`. This change only adds the retailer and plan-name use of the shared matcher where that change needs fuzzy text, and recommends building that change next.

## Not in this change

- Embeddings or any vector search (see design, "Decision gate"). We measure first.
- Health insurer and home loan lender name matching (small closed lists, substring is adequate).
- Any new stored data. The 27 Nov index-only decision still holds: we match on the CRICOS fields we already index (name, provider, level, field, campus).
- Ranking by fit or quality. Ranking here means "how well the words match", and the result says so.

## Capabilities

### New Capabilities
- `search-matching`: shared scored matching, `keywords`, synonyms, evidence and empty-result help for course and occupation search.

### Modified Capabilities
None (earlier changes are not archived into `openspec/specs/`, so this adds its own spec).

## Impact

- Changed: `src/courses/catalogue.ts`, `src/tools/course-tools.ts`, `src/tools/intl-tools.ts`, `src/tools/career-tools.ts`, tool descriptions, `plugin/skills` wording that tells the host how to search, `docs/areas/*`, eval prompts.
- New: `src/core/search/` (matcher, synonyms, tests), `test/search/misses.json`.
- No migration, no new dependency, no change to the bundled single file or the Docker image.
- Hosts affected: Claude, ChatGPT, Gemini (one new optional input on three tools).
