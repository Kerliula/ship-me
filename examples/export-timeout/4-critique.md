# Critique — export-timeout

> The critic wrote this file in Part 3 of `/grill-me`. It runs in its own session,
> separate from the solver. Real path in a project:
> `docs/critique/export-timeout.md`

Solution: `examples/export-timeout/2-solutions.md`
Problem:  `examples/export-timeout/1-grilling.md`

## Verdict

OK — no must-fix findings

## Round 1

### Sub-problem 1 — How does a person get a file that takes a long time to make?

**OK.** The project already does the same for contact imports, in
`app/Jobs/ImportContacts.php`.

### Sub-problem 2 — What happens when a person clicks two times?

- **Must fix:** The app checks for an export first and saves the new one later. Two
  clicks at the same moment both find nothing. Then the app makes two exports.
  - **Evidence:** R3, and the known problem "check first, save later"
  - **Suggested change:** Do the check and the save in one step.

### Sub-problem 3 — Who can download the file, and for how long?

- **Ask the developer:** Anna and Ben share a list. Anna exports it. Can Ben download
  the file?
  - **Choices:** A — No, only Anna / B — Yes, both
  - **Evidence:** R4 says "the account that asked". In `app/Models/ContactList.php`,
    more than one person can use the same list.

### Across the whole solution

None.

**Verdict for round 1:** Needs changes — 2 open

## Round 2

- **Two clicks at the same moment** → Resolved. The check and the save are one step. I
  tried the case again, and the second click finds the first export.
- **Shared list** → Decided by the developer: only the person who asked. The solution
  follows it, and R4 now says "the person", not "the account".

**New findings:** none

**Verdict for round 2:** OK
