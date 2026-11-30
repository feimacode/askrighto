## Context

All searchable data fits in memory: about 13k international courses, 1.2k domestic courses, about 1k ANZSCO unit groups. The server is a single bundled Node file on a small VM (the health load already ran out of memory there), so anything heavy at run time is a risk.

## Decisions

1. **Satisfy every content word, rank by quality.** Each content word must be satisfied by some field of the record. A word is satisfied by an exact word (score 3), a word start or plural stem (2), a curated synonym (2) or a one-letter typo fix on words of five or more letters (1), multiplied by the field weight: course or occupation name 3, field of education 2, provider 1, campus 1. Results are ordered by total score, then name. This keeps the old precision (an unmatched content word still means no result, so "chief astronaut" does not return Chief Executives) while removing the failures that came from filler words, place words, synonyms and typos. We first planned to return partial matches below full ones; reading the existing tests and the "astronaut" case showed that adds wrong records, so a partial match appears only as a near match in the empty-result help.
2. **Filler words** are removed from the term list only when other terms remain, so "degree" alone still searches. List is short and reviewed (in, of, at, a, the, for, course(s), degree, study, uni, university, bachelor? no: bachelor stays, it is in names).
3. **`keywords`** is the host-expansion route and the cheapest accuracy gain: the host model already knows "doctor" means medicine. Flat `string[]` input (no nested objects, per the flat-schema rule). Each keyword is a term of equal weight to the query's own terms but marked `viaKeyword` in the evidence.
4. **Synonym table** is data in a JSON file, groups of equivalent terms, each group with a `source` note. It exists because connector-only installs and some hosts will not expand. It is not meant to be complete.
5. **Evidence.** Each row gets `matched: [{term, field, how}]` where `how` is `exact | prefix | synonym | typo | keyword`. Hosts can then say why a row appeared, and the grounded-answer rules are kept (the row's own name and fields are what is shown).
6. **Place words.** If a term matches no name but matches a campus, city or provider, it becomes a soft filter ranked above no-campus matches. It never empties the result.
7. **Empty results** list terms that matched nothing and up to 8 nearest names by the same scorer on a relaxed threshold, labelled as near matches.
8. **Where the code lives:** one module `src/core/search/` exporting `compileQuery(query, keywords)` and `scoreRecord(compiled, fields)`; the three tools keep their own filters (level, state, fee) and call the scorer for the text part. The intl `thinHelp` relax logic keeps working because the text part is just another filter.
9. **Performance:** scoring 13k records is a few milliseconds; precompute tokens per record once when the dataset loads.

## Decision gate: embeddings

We do not add embeddings now. After this change, run the miss set and the 20-prompt host evals. If recall on the miss set stays below the floor (proposed: 90% of expected records in the top 10), open `add-semantic-search`. That change would use vectors computed at build time and shipped as a static file, with only the query embedded at run time, and would be checked against the VM memory limit first. pgvector is not preferred: it needs the extension on the shared Azure Postgres and puts course data in the database, which the index-only decision avoids. Hybrid ranking (keyword score plus vector similarity, merged by reciprocal rank) would only be built on top of that.

## Risks

- More results means more rows for the host to read. Mitigation: keep the default page size, report `matchAll` count, show evidence compactly.
- Typo and prefix rules can add noise for short words. Mitigation: edit distance only for five or more letters; the miss set also holds queries that must not match.
- Synonym groups can overreach (nurse and nursing assistant). Mitigation: groups are small, sourced and reviewed; evidence shows `synonym` so the host can say it.

## Open questions

1. Which searches felt worst, and can Iven share 10 to 20 real failed queries for the miss set?
2. Should `query` itself also accept natural sentences, or is `keywords` plus filler removal enough?
3. Recall floor: is 90% in the top 10 right?
