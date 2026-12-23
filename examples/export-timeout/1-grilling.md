# Export of a big contact list never finishes

> Part 1 of `/grill-me` wrote this file. Real path in a project:
> `docs/grilling/export-timeout.md`

Status: passed

## What happens now

A person clicks "Export" on the contacts page. The page shows a spinner.
A small account gets a file after a few seconds. A big account gets an
error, and no file.

The person thinks that the click did not work, so they click again. Each
click starts the full export again. This makes the account slower for
everyone who uses it.

## What should happen instead

The page answers immediately: "We are making your file." The app makes the
file in the background. When the file is ready, the person can download it.
If the export fails, the page tells the person.

## Why this matters

People need their contacts for other tools, for reports, and for their
accountant. The export fails for the accounts with the most contacts. These
are our biggest customers. Two of them sent us an email about it.

## Who / what this affects

- Each person who exports contacts, on all plans
- Mostly accounts with more than 20,000 contacts
- The background workers, because repeated clicks keep them busy

## States and how they change

    requested → building → ready → expired
                    ↘ failed

- **requested** — the app saved the request. It did not start the file yet.
- **building** — the app makes the file now.
- **ready** — the file is complete. The person can download it.
- **failed** — something went wrong. The page tells the person.
- **expired** — the file is too old. The app deleted it.

## Rules

- The page always answers immediately, for each size of account.
- One person can have only one export in progress for each list.
- If the person asks again, the app shows the export that is in progress.
- Only the person who asked for the export can download it.
- The person can download the file for 24 hours. After that, they cannot.
- If the export fails, the page tells the person.

## Limits

- Billing and email use the same background workers. An export must not
  block them.
- File storage costs money. The app must not keep old files.
- We cannot change how the app stores contacts.

## Out of scope

- Export of other data: deals, invoices, notes
- A choice of columns
- Exports on a schedule
- An email with the file in it
- A new design for the contacts page
- A faster export. A slow export is fine if it finishes.

## Must always stay true

- A person can never download an export that another person asked for. (R4)
- A person never waits at a spinner with no answer. (R1)
- A file that is "ready" is always complete. (R2)

## Edge cases and what happens

- **The person clicks Export two times** → the app makes one file.
- **The account has no contacts** → the file has only the header row.
- **The export stops in the middle** → the page shows "failed". The person
  cannot download the incomplete file.
- **The person opens the link after 24 hours** → the app refuses, and says
  that the file expired.
- **A person who is not logged in opens the link** → the app refuses.
- **A person from another account opens the link** → the app refuses.
- **A colleague who shares the list opens the link** → the app refuses.

## What else this touches

- **People:** each person who sees the contacts can export them. Support staff cannot
  download a file.
- **One or many:** one export for each list at the same time.
- **Money:** not relevant: an export is free on all plans.
- **Time:** the file is there for 24 hours from the moment when it is ready. The time zone
  changes nothing.
- **Undo:** the person can always start a new export.
- **Messages:** the page tells the person. The app sends no email.
- **Same data:** invoice emails use the same background workers. They must not wait.
- **Old data:** not relevant: the app saved no exports before.
- **Other systems:** the file storage can be full. Then the export fails, and the page says so.
- **Law and contracts:** the file has private data, so the app deletes it.
- **Start:** everybody gets it on the same day.

## Important assumptions

| | We assume | If instead | What would change | Status |
|---|---|---|---|---|
| 🔴 | The person can wait for the file | They need it in the same second | We build about 60% again: no background work and no states | Confirmed by the product manager |
| 🔴 | A file belongs to one person | It belongs to everyone who shares the list | A colleague gets private contacts, or cannot get a file that they need | Confirmed by the developer |
| 🟡 | 24 hours is long enough | People need a week | We change one number, and the storage costs more | Confirmed by the developer |

## Questions that came up during the design

- **Anna and Ben share a list. Anna exports it. Can Ben download the
  file?** → No, only Anna. The critic asked this in round 1.

---

## Requirements (copy-paste ready)

### What we're building

![Every rule with an example](rules/export-timeout-agreed.svg)

- R1 — The page answers immediately when a person asks for an export.
- R2 — The person can download the file when it is complete.
- R3 — If an export is in progress, a second click does not start another one.
- R4 — Only the person who asked for the export can download it.
- R5 — The person cannot download the file after 24 hours.
- R6 — If an export fails, the page shows that it failed.

### What we touch

- The Export button and the contacts page
- A new record for each export request and its state
- The background work
- The place where the app stores files

### What we do NOT touch / out of scope

- Export of other data: deals, invoices, notes
- A choice of columns
- Exports on a schedule
- An email with the file in it
- The design of the contacts page
- The speed of the export

### How we'll know it works

1. R1: Export 50,000 contacts → the page answers in less than one second.
2. R2: Wait until it finishes → the file has 50,000 rows and a header.
3. R3: Click Export two times → the app makes one export.
4. R4: Open the link from a different account → the app refuses.
5. R5: Open the link after 24 hours → the app refuses, and says why.
6. R6: Stop the export in the middle → the page shows "failed", with no file.
