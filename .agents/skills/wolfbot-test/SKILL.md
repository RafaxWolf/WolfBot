---
name: wolfbot-test
description: Add and run focused Node.js tests for WolfBot behavior using the built-in test runner.
---

# WolfBot Test

Use this skill when adding or running automated checks for application behavior.

- Read `AGENTS.md`, `package.json`, and the code being changed before choosing test boundaries.
- Use Node's built-in `node:test` and `node:assert/strict`; put tests in `test/` with names ending in `.test.js`.
- Run all tests with `npm test`, or a focused file with `node --test test/example.test.js`.
- Prefer small unit tests around pure logic. Mock Discord and database boundaries; do not connect to real Discord or MongoDB for routine tests.
- The repository is introducing its test command and has no established test suite yet. State when no tests exist rather than treating an empty run as meaningful coverage.
- Keep tests independent of `.env`, user tokens, and persistent production data.
