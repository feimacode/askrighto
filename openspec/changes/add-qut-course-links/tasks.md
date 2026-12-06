# Tasks

## 1. Data and generator

- [x] 1.1 Parse the guide's three pair shapes and add `--active` and `--verified` and name-based conflict resolution to the generator; verify with fixture tests
- [x] 1.2 Cross-check against QUT's active courses list in a real browser; report what is in the list and not the guide and the reverse
- [x] 1.3 Open each row's page in a real browser, 3.3 s apart, and mark `via: page` where both codes show; drop failures; generate `data/course-links/qut.yaml`

## 2. Rule

- [x] 2.1 Add the `qut` rule (slug, view parameter, banner guard, browser-first) and `qutSlug`; verify the URLs and precision per `via`

## 3. Records and checks

- [x] 3.1 Update docs, rights entry and CHANGELOG; verify the rights tests
- [ ] 3.2 Typecheck, lint, guidance, plugin check, full tests; real tool path for two QUT courses; real-browser confirmation of three links
- [ ] 3.3 After the dev host rebuilds, ask an international QUT question on askrighto-next and confirm the host keeps `?international`
