## 1. Repo
- [x] 1.1 Move the health cover, home loan and career skills to `skills-held/`; narrow `publicSkills` and `publicTools`
- [x] 1.2 Rewrite the listing text, OpenAI review test cases and Gemini sheet for energy and courses
- [x] 1.3 Add `docs/support.md` with support@feimacode.com; finalise privacy and terms
- [x] 1.4 Update tests, the listing kit, plugin README, deploying and the checklist
- [x] 1.5 Changelog and version 0.2.0

## 2. Release and submit (Iven)
- [ ] 2.1 Tag v0.2.0 (`npm run release:bump -- 0.2.0` after merge, or run `release.yml` by hand)
- [ ] 2.2 feima-infra: `ASKRIGHTO_PUBLIC_VERTICALS=energy,courses-domestic,cricos`, deploy `askrighto_version=0.2.0`, `npm run release:smoke`
- [ ] 2.3 Submit to the Claude directory (plugin and connector) and upload the ChatGPT zip
