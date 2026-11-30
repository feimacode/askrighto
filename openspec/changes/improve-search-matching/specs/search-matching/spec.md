# Spec Delta

## ADDED Requirements

### Requirement: Scored matching
Course and occupation search SHALL require every content word of the query to be satisfied, by an exact word, a word start, a synonym or a one-letter typo fix, SHALL ignore filler words and treat place words as ranking only, and SHALL order results by match score, then name.

#### Scenario: Filler and place words do not empty the result
- **WHEN** a course search is given the query "nursing degree in Melbourne"
- **THEN** nursing courses are returned, those at a Melbourne campus rank first, and no course is excluded only because "degree" or "Melbourne" is not in its name

#### Scenario: An unmatched content word still returns nothing
- **WHEN** the query is "nursing astronaut"
- **THEN** no course is returned, and the result names "astronaut" as unmatched and lists near matches

#### Scenario: Exact matches stay first
- **WHEN** a query matches some courses by exact word and others only by prefix or synonym
- **THEN** the exact matches come first

### Requirement: Keywords from the host
The course and occupation search tools SHALL accept an optional `keywords` list of up to 8 strings, matched as alternatives to the query terms, and each match through a keyword SHALL be marked.

#### Scenario: Host expands a term
- **WHEN** `keywords` is `["medicine","medical"]` and the query is "doctor"
- **THEN** Medicine courses are returned and each row shows the match came via a keyword

### Requirement: Synonyms and typos
The matcher SHALL apply a curated synonym table and edit distance 1 for words of five or more letters, and SHALL mark each such match as `synonym` or `typo`.

#### Scenario: Typo
- **WHEN** the query is "nusing"
- **THEN** nursing courses are returned and marked `typo`

#### Scenario: Short word is not fuzzed
- **WHEN** the query holds a word of four letters or fewer with no exact or prefix match
- **THEN** no typo match is made for it

### Requirement: Evidence per row
Each result row SHALL list which terms matched, in which field, and how (`exact`, `prefix`, `synonym`, `typo`, `keyword`). The row SHALL show only fields the record holds.

#### Scenario: Synonym shown
- **WHEN** "software developer" finds "Software and Applications Programmers"
- **THEN** the row says which words matched and that the match was by synonym or prefix, and quotes the published occupation name

### Requirement: Helpful empty results
When nothing matches, the result SHALL name the terms that matched nothing, list up to 8 near-match names from the data labelled as near matches, and say what to try. It SHALL NOT return an empty list with no hint.

#### Scenario: Nothing matches
- **WHEN** no record matches any term
- **THEN** the not-found message lists the unmatched terms and the nearest names, or says none are close

### Requirement: Measured recall
A test SHALL run the queries in `test/search/misses.json` and fail if recall of the expected records in the top 10 is below the agreed floor, and SHALL also check that listed "must not match" queries return nothing.

#### Scenario: Regression
- **WHEN** a change to the matcher drops a listed query below the floor
- **THEN** the test fails and names the query
