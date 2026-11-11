## Summary

<!-- What does this PR change, and why? -->

## Type of change

- [ ] New test scenarios
- [ ] Fix for a failing or flaky test
- [ ] Framework change (page objects, fixtures, validations, test data)
- [ ] CI, tooling or documentation

## Scenarios

<!-- One line per scenario added or changed. Delete this section if there are none. -->

| Spec | Scenario | Backend check |
| ---- | -------- | ------------- |
|      |          |               |

## Test data

- [ ] Sessions use `signInAs` and carts use `seedCart`, unless the test is about the login or the add-to-cart UI
- [ ] Expected values come from the catalog in `src/data/products.ts`, not from the screen

## How it was verified

- [ ] `npm run lint`, `npm run typecheck` and `npm run format:check` pass
- [ ] `npm run test:docker` passes on every project
- [ ] New tests pass with `--repeat-each=5 --retries=0` (no flakiness)
- [ ] Visual baselines, if changed, were regenerated with `npm run test:update-snapshots`
- [ ] Defects are covered with `test.fail()` and the `@known-issue` tag, not skipped

**CI run:**

## Flakiness and risks

<!-- Waits added, retries, known unstable areas, anything the reviewer should look at closely. -->

## Screenshots or report

<!-- Allure report link, screenshots or the screen dump of a failure, when relevant. -->
