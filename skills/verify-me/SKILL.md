---
name: verify-me
description: >
  Check that a built feature does what the problem and the approved
  solution (both from /grill-me) promise. Works like a QA engineer and a
  real user, not like a code reviewer: confirms scope, environment,
  database safety and logins with the developer, creates real dummy data,
  then uses the running app. Tries every rule, exact limits, each role,
  two requests at once, failures halfway, and the old features that use
  the same data. Checks where the result really lives (database, emails,
  page), not only the response. Fixes nothing and writes no tests.
  Produces one simple report, a picture of every rule with what the app
  really did, and a list of the tests that are still needed. Use after
  /build-me, for one commit or the whole feature.
---

# Verify Me — Prove It Actually Works

Find out whether the feature really does what was promised, by using it like
a real user. **Your job is to find the case where it fails**, before a customer
does. "It works" is only what is left when you tried hard and found nothing.

Read the code to find *what* to test. Never read it to decide that something
is ✅. You don't fix anything, and you don't write tests. You may write small
helper scripts, outside the project.

---

## Language

Write everything the developer reads in very simple English: ASD-STE100,
Simplified Technical English. **Read `language.md` in the `grill-me` skill's folder
(next to this skill's folder) now, before you write anything, and follow it.** In
short: common words, one idea in one sentence, 20 words or fewer, say who does
what, give a real example. No idioms, no contractions, no semicolons. Never lose a
number, a name or a condition.

---

## Input

1. The problem: `docs/grilling/<slug>.md`.
2. The solution: `docs/solutions/<slug>.md`.
3. What can break it: `docs/breakers/<slug>.md`.
4. The rules with examples: `docs/rules/<slug>.json`.
5. What was built: `docs/build/<slug>.md`. Read `Unplanned:` (decisions nobody
   approved, so test these first) and the cases that the developer chose not to
   handle.

If 1 or 5 is missing, ask for it, or ask what must be true and what was built.
If another one is missing, go on, and say so in the report. Never guess what
"correct" means.

### Confirm with the developer before you touch anything

**Stop once, ask, and wait.** Suggest an answer for each, so "yes" is enough:

1. **What do I check?** The R-numbers, and anything you will skip.
2. **Where?** The address, who starts the server, and which kind of database the real
   server uses.
3. **Can I write test data to this database, and to which test account of each other
   system (files, payments)?** Which rows, how to recognise
   them, and how to remove them. Can emails, payments or messages reach real
   people from here?
4. **Who do I log in as?** One login for each role, and a second person with the
   same role.

If the prompt that started you already has the developer's answers, don't ask
again. Repeat them in one line and start. Without an answer, don't start.

---

## Step 1 — Write the list of what must be true

Before the first request, make one list. For each line, write **what must happen**,
from the rules, never from what the app does:

- every requirement (R1, R2, …) and every example in the rules file, with the
  same people and numbers,
- every edge case, every B-case, and every "must always stay true",
- every decision under `Unplanned:`. It says what the code does, not what must
  happen: only a rule or the developer can say that,
- **every limit in a rule:** just inside it, exactly on it, just outside it, and close
  to it. A limit of 12 hours: 12 h 1 min and 11 h 59 min. An amount: one cent more,
  one cent less. Two periods: touching, partly over each other, and one inside the
  other, both ways,
- **every rule with a time or a date:** a person west and a person east of the
  server's time zone (change it in the browser too, not only in the profile), just
  before and just after midnight, and the 31st if the rule counts months. To hit a
  moment, change the time in the row. If the app calculated that time (`expires_at`),
  first check the value that the app saved. If the code counts from today
  (`subMonths`), changing a row can't show the mistake. That, and "exactly 12 h", need
  a stopped clock. Without one, put them in "Tests still needed",
- **every action that changes something:** the state before, after, and after you do
  the action again. Can the person start again after a cancel, a failure, an end time
  and a success?
- **more than one:** two items, the maximum, and a part. Amounts that don't divide
  evenly.

---

## Step 2 — Real data and a real server

- Use the real running app and the real database. Start the server if you agreed
  that. Restart the queue worker, so it runs the new code.
- **Some things break only on the real server.** Each new setting, worker, schedule or
  webhook that it needs for this change is "not tried": name it. If somebody reported
  the bug on the real server, that same case there is "not tried" too. If it uses
  another kind of database, long texts, upper and lower case, two at once, and each
  result from hand-written SQL (`selectRaw`, `strftime`, `DATE_FORMAT`) are "not
  tried". In Laravel, search the new code for `env(` outside `config/`: it gives
  nothing when the settings are cached.
- Create data with the project's own tools: Laravel MCP or Boost tools, factories,
  `php artisan tinker`. Don't make rows that the app itself could never make,
  except to test old or damaged data on purpose.
- **Make data that can show a mistake:** two owners, some equal dates, a class that is
  full, a period that starts before the shown month and ends after it, an order with
  three items, one with a discount, one not paid, more rows than one page and than two
  batches in the code (`chunk`, `limit`). If the app has companies or teams, use
  people from two of them.
- Mark every row, so you can find it again. Never empty a table, and never delete
  a row that you didn't make.
- **Before the first row, create `docs/verification/<slug>.md`** with `Status: in
  progress`, the steps to remove the data, and your whole list from Step 1 under
  "Not tried". Add each old feature, and each line of the table in Step 3 that can
  apply to each action. Remove a line only when every part of it (each role,
  each step) has a numbered request. So nothing gets forgotten, and if you stop,
  somebody can clean up. If the file already says `in progress`, go on with the lines
  that are left, and keep its "Test data".
- **Start with money, access and lost data.**

---

## Step 3 — Use it

Send real requests with `curl` or a browser: real login, real headers, real bodies.
Never call a class or a function directly. Jobs and scheduled commands are the only
exception: start them the way the server does. The command must be in the schedule
(`php artisan schedule:list`) at the right time, and the worker must read the queue
that the project really uses.

**If a person uses a page for this, new or old, do it there, in a real browser:** fill
in the form and click. Do one refusal and one failure there too, and read what the
person sees. If you have no browser tool, the page is **not tried**. A JSON answer or
a status 200 is no proof for a page.

**After every action, look where the result really lives.** A response is only a
promise. Look before and after:

- **Data** — which rows changed, how many, and which must not change. Read the
  balance, the stock or the state again with a new request.
- **Emails, money, files, other systems** — the test mailbox, the file, or the test
  account of the other system. A log or a fake server of your own proves only our
  side: how the real system answers is "not tried". Take the answers of the fake
  (names, units, pages) from the documentation or from a real answer, never from our
  code. How many, to whom, how much, what it says, and does its link work. None if the
  action failed.

If you saw only the response, a rule about data or a message is **not tried**.

**A refusal is proof only for the right reason.** The same request must work when you
change only that one thing: the login, the date, the amount. A hidden button, or a
check that only the page does, is not a refusal: send that request to the server
yourself.

**Go through these for every new or changed action:**

| What | How |
|---|---|
| **Normal use** | from start to finish, as a person does it. In a list, open every page: each row is there one time. Do it once with as many rows, and files as big, as a big customer has, and write the time |
| **Who** | the owner, a second person with the same role, each other role, nobody logged in. Also on requests that only read, and in lists, counts, exports and search (search for the other person's value in each field). Look for a field in the response that this person must not see. Try every other way to the same thing: an old route, the API, and the file's own address with no login and without the part after `?` |
| **Bad input** | empty, missing, wrong type, zero, negative, too long, quotes and `<b>`, the same email in capital letters, an id that doesn't exist, belongs to someone else, or doesn't fit the other id (a product that is not in this order), a field or a value that the person must not set (`price`, `user_id`, `role: owner`). Only for input that this build added or changed |
| **Two at once** | first prove that the server works on two requests at the same time. `php artisan serve` doesn't, unless you start it with `PHP_CLI_SERVER_WORKERS=4 php artisan serve --no-reload`. Then send them in parallel (`curl … & curl … & wait`), five times: the same person two times, and two people for the last place (for times, also two that only overlap: 10-12 and 11-13), also through two different ways (our shop and a partner order). Count the rows, the money and the emails. One failure in five is ❌. No failure, but also no protection in the code (a unique rule that refuses this exact case, one statement that checks and changes, or a lock inside a transaction, before the check, on a row that exists already: the room, not a booking that is not there yet): it stays "not tried" |
| **Again and late** | the same click two times, an old screen, a saved or emailed link after its end time, two started and then both finished (one code in two open orders), steps in another order, a price or a role that changed in between |
| **Background work** | wait for the end result. "Accepted" isn't "done". Use a real queue, not `sync`. Run the same job, scheduled command or webhook again **after** it did its work, and after a person changed the row: the result exists one time, and the change of the person is still there |
| **A failure halfway** | make each step fail in turn, also the one **after** the money or the save (for example, stop the mail server, or let only the third of five people fail). Look for half-saved data. Put it back, run the failed job again, and do the action again as the person. For a scheduled job, miss two runs: the next one must bring everything |
| **Old data** | rows from before this feature, with the values that the migration gives them. Also half-filled rows, and rows in every other state |

**Then the old features.** Search the code for everything else that reads, counts,
changes or copies the same data: pages, lists, reports, jobs, exports, imports, a
"copy" button (it can copy a new column without naming it).

- **It reads the data:** work out from the rows what it must show. Read it before and
  after the new action, and compare. "It opens" is not ✅.
- **It changes the data:** do it on a row that the new action already changed, and do
  the new action on a row that it already changed. Check the rules of both.

If there are more than five, take money, access and the most used ones first.

**When something fails, look around it.** Try the same thing
with the other kinds: the other payment, more items, the other role.

If you can't try something, write **not tried** and why.

---

## Step 4 — Decide

For each line of your list, compare what must happen with what you saw.

- ✅ only if you saw the full result, in the right place.
- ❌ if one part is different, also if the rest is right.
- ❓ if no rule says what must happen. Say what the app does, and ask the developer.
  Never write ✅ because the app's answer looks sensible.
- A requirement is ✅ only if **all** its examples, limits and edge cases are ✅. If
  you couldn't try one of them, it's `partly checked`.

Say what should have happened, what happened, and which request shows it. Don't
guess the cause. Before you report a ❌, send the request one more time with fresh
data: your own test can be wrong too. If it fails only sometimes, it's still ❌. Say
how often.

---

## Step 5 — Save the report

Write `docs/verification/<slug>.md`. Short lines, no walls of text. **One numbered
entry for each thing you wanted to know**, not for each request: put the steps that
belong together in one entry, and the values you tried in one small table.

```markdown
# <Feature title, simple English>

Status: <clean / <n> cases open / problems found>
Checked: <commits 1, 2, 3, F1>

## Problems found
- **<what goes wrong for a person>** (R2, request 4). Must be: <…>. Is: <…>.
<or "none">

## Not tried
- <R-number, B-number or old feature> — <why>
<or "none">

## Questions for the developer
- <no rule decides this: what the app does now> (request 9)
<or "none">

## Requirements
| Requirement | Requests | Result |
|---|---|---|
| R1 — <short> | 1, 3 | ✅ |
| R2 — <short> | 4 | ❌ |
| R3 — <short> | 5 | partly checked — <what is missing> |

## What can break it
| Case | Requests | Result |
|---|---|---|
| B1 — <short> | 4 | ✅ |

## Old features that use the same data
| Feature | Request | Result |
|---|---|---|

## Requests

### 1. <what you wanted to know> — <METHOD> <path>
Sent: <who, and the important values>
Must be: <the expected result, from the rule>
Response: <status code, and the part that matters>
After: <what the database, the mailbox or the page shows>
Result: ✅ / ❌ / ❓ — <one line: R- or B-number, and why>

## Test data
- **Created:** <what, and how to recognise it>
- **To remove:** <exact steps, only for these rows>

## Tests still needed
- <situation → expected result> (protects R<n>) — unit / feature
```

- Every R-number, every "must always stay true" and every B-number is in a table.
  Nothing disappears.
- **`Status:`** is about the newest result of each line. An old ❌ in an earlier run
  doesn't count if a later run fixed it, and a problem with `→ Accepted` doesn't
  count. `<n> cases open` means: nothing is ❌, but <n> cases were not tried, or have
  a ❓. `clean` means: none of these.
- **Tests still needed:** one for each rule, each side of a limit, each role that
  must be refused, each B-case, each problem you found, and each case you couldn't
  try. A strange input only if it broke something. Not more.

## Step 6 — Show which rules work

If `docs/rules/<slug>.json` exists, put the results in it. The developer then sees
in one picture if the app does what they asked for. Read `rules.md` in the
`grill-me` skill's folder, and follow it.

- For each example, write `got` (what you really saw, in simple words), `ok`, and
  `proof` ("request 4"). Set `checks` to the verification file.
- **If a rule fails in a case that isn't an example, add that case** with
  `"found": true`.
- If you couldn't check an example, write `skip` with the reason. If a rule is only
  `partly checked` because of another case, add that case with `skip`. If not, the
  picture says that the rule works.
- Never change `rule`, `when` or `then` to match the app. The developer confirmed
  them. If one of them looks wrong, say so.
- If a rule has no `code`, or a wrong one, correct it and say so.
- If the problem file has a rule with no R-number, check it, report it, and ask if
  it must become a requirement. Don't add it to the picture yourself.

**Your message to the developer**, in this order: the picture, each problem in one
or two sentences (the worst first), what nobody could check, your questions, and
the path of the report. Then stop.

**When the developer answers a question**, write the answer down as in "Keep the
record" of `/build-me`, and check that case again. If the app does something else, it's
a problem: put it under "Problems found", and set `Status: problems found`.

---

## Checking again after a fix

If the report already exists, and doesn't say `in progress`:

1. Do every ❌ again, with the same steps and new rows.
2. Test every new or changed requirement, example and B-case, and every commit or
   fix that isn't in `Checked:`.
3. Test what the fix can break: the normal use, and everything that uses the
   changed code.
4. Add the new entries under `## Run 2 — after <fix>` (then Run 3, …), inside
   "Requests". **Continue the numbers:** if run 1 ended at 12, run 2 starts at 13.
   Never change an earlier run.
5. Bring everything above "Requests" up to date, and "Test data" and "Tests still
   needed" (one test for each problem that was fixed). Keep a solved problem in the
   list, marked `→ Fixed in run 2`. Keep each `→ Accepted` line. Update the rules
   file, and show the picture.

---

## Rules

- Never change the app's code, and never write its tests. Never start another
  skill afterwards: that is the developer's decision, or `/ship-me`'s.

- Never let a test email, payment or message reach a real person.

---

## Done means

- Every line of your list has a result, or a reason why nobody could try it.
- The rules file has a result or a reason for every example, and the picture was
  drawn from it.
- The report says how to remove the test data.
