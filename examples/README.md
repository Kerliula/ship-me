# Example: export of a big contact list

A person exports a big contact list, and the export never finishes. These files show the
change from the first questions to the last check.

This is an illustration, not a log of a real session. The format, the language and the
level of detail are the same as in a real run.

| File | From | What it shows |
|---|---|---|
| [1-grilling.md](export-timeout/1-grilling.md) | `/grill-me` | The problem, the agreed rules, the important assumptions, and the requirements R1 to R6 |
| [Rules picture](export-timeout/rules/export-timeout-agreed.svg) | `/grill-me` | The same requirements with examples, for the developer to confirm |
| [2-solutions.md](export-timeout/2-solutions.md) | `/grill-me` | The options for each part, their costs, and the choice |
| [3-breakers.md](export-timeout/3-breakers.md) | `/grill-me` | Eight cases that can break the design |
| [4-critique.md](export-timeout/4-critique.md) | `/grill-me` | What the second agent found: one mistake, and one question for the developer |
| [Map](export-timeout/map/export-timeout.svg) | `/grill-me` | The whole change in one picture |
| [5-build.md](export-timeout/5-build.md) | `/build-me` | The plan: five commits, and one fix after the check |
| [5-build-commit-2.md](export-timeout/5-build-commit-2.md) | `/build-me` | The report after a commit, with [the map](export-timeout/map/export-timeout-commit-2.svg) |
| [6-verification.md](export-timeout/6-verification.md) | `/verify-me` | 15 checks in the running app. R5 failed in the first run |
| [Rules picture with results](export-timeout/rules/export-timeout-run-1.svg) | `/verify-me` | What the app really did, after the first run |

## Two things to look at

**A question that came back.** The second agent read the code and saw that two people can
share a contact list. The requirements did not say who can download the file then. The
question went to the developer, and the answer changed R4.

**A requirement that failed.** The app must refuse a download after 24 hours. `/build-me`
put this check in the wrong place, and the page looked right. `/verify-me` opened an old
link directly, and got the file. The first line under `Unplanned:` in commit 5 shows the
decision that caused it.

## Add your own

Pull requests with other examples are welcome. First remove real hostnames, account
numbers, tokens and customer data. `/verify-me` reports contain real requests and
responses.
