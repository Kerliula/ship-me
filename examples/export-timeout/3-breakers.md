# What can break it — export-timeout

> The solver wrote this file in Part 2 of `/grill-me`. `/build-me` must handle each
> case, and `/verify-me` tries each one. Real path in a project:
> `docs/breakers/export-timeout.md`

Solution: `examples/export-timeout/2-solutions.md`
Problem:  `examples/export-timeout/1-grilling.md`

## Input

- **B1 — Special characters:** a contact name contains a comma, a quote, or a new line.
  - **Would break:** R2
  - **Handled by:** sub-problem 1, option C — the worker marks where each value starts and ends
  - **Risk:** 🟡 medium
- **B2 — Unknown export:** a person asks for an export number that does not exist.
  - **Would break:** R4
  - **Handled by:** sub-problem 3, option C — there is no person to match, so the app refuses
  - **Risk:** 🟢 low

## Data

- **B3 — No contacts:** the list is empty.
  - **Would break:** R2
  - **Handled by:** sub-problem 1, option C — the file has only the header row
  - **Risk:** 🟢 low
- **B4 — Very big list:** the list has 50,000 contacts.
  - **Would break:** R1, R2
  - **Handled by:** sub-problem 1, option C — the background work has no page that waits for it
  - **Risk:** 🔴 high

## Scenarios

- **B5 — Two clicks at the same moment:** two requests arrive before the app saves the first one.
  - **Would break:** R3
  - **Handled by:** sub-problem 2, option C — the check and the save are one step
  - **Risk:** 🟡 medium
- **B6 — Stop in the middle:** the worker stops when the file is half complete.
  - **Would break:** R6, and "a ready file is always complete"
  - **Handled by:** sub-problem 1, option C — the state is "failed", and there is no download link
  - **Risk:** 🔴 high
- **B7 — Old link:** a person saved the download link and opens it after 24 hours.
  - **Would break:** R5
  - **Handled by:** sub-problem 3, option C — the app checks the age on each download
  - **Risk:** 🔴 high
- **B8 — Shared list:** a colleague who shares the list opens the link.
  - **Would break:** R4
  - **Handled by:** sub-problem 3, option C — the app checks who asked, not who shares the list
  - **Risk:** 🔴 high
