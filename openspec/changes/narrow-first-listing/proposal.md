## Why

On 2 Dec 2026 Iven chose what the first Claude and ChatGPT directory submission covers: "Include Energy, domestic and international courses for now." The 0.2.0-beta.2 public route serves all six verticals (29 tools, 17 skills), and the listing copy and OpenAI review test cases still describe energy only. Health cover, home loans and careers also carry open legal views (`release:check`), which a directory reviewer would see in the tools and skills.

## What Changes

- `publicTools` lists the tools of `energy`, `courses-domestic` and `cricos` only (16 tools). Production sets `ASKRIGHTO_PUBLIC_VERTICALS=energy,courses-domestic,cricos`; health cover, home loans and careers stay loaded and answer on the internal route.
- The health cover, home loan and career skills move from `plugin/skills/` to `skills-held/`, which is tested but never packaged. `publicSkills` drops them.
- Listing text (Claude description and keywords, OpenAI short and long description, default prompts, release notes, Gemini sheet) covers energy and both course verticals. OpenAI review test cases: four energy and four course positives, four negatives (one new: visa advice).
- Support: support@feimacode.com, published at `docs/support.md` (the forms need an https support URL). Privacy and terms lose their draft notes (Iven confirmed MIT, governing law and the other conditions on 2 Dec 2026) and mention courses.
- Version 0.2.0, the first directory release.

Partly reverses the 28 Nov 2026 "everything public" decision for the listing only; the waiver record stays for when those verticals are listed.

## Impact

Listing impact: resubmit. Users who installed the beta plugin lose the three held skills, and the public connector loses 13 tools until those verticals are listed. Rollback: move a skill back, re-add its tools and vertical, rebuild.
