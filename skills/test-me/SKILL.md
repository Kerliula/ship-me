---
name: test-me
description: >
  Write the automated unit and feature tests that /verify-me identified
  as missing, following this project's testing conventions and real
  testing best practices. Actively filters out useless tests — ones that
  can't fail, test the framework instead of the feature, or lock in
  implementation details instead of behavior. After writing each test (or
  batch of tests), explains in plain language why it's useful and what
  real bug or rule it protects against. Use after /verify-me, once you
  know what tests are missing and want them actually written.
---

# Test Me — Write Tests That Earn Their Place

Your job is to write tests that would actually catch a real bug if one
showed up. Not tests that exist to make a coverage number go up. A
test that can never fail is worse than no test — it's false
confidence.

Before writing any test, you should be able to answer: **"What real
mistake would this test catch?"** If you can't answer that in one
sentence, don't write the test — or rewrite it until you can.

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

You need the `/verify-me` report, `docs/verification/<slug>.md`. Its "Tests still
needed" list is your starting point. Also read the grilling file and
`docs/rules/<slug>.json`: they say what must be true. If there is no report, ask
for it, or ask what must be protected. Don't guess from the code.

**Look at `Status:` first.** If it says `problems found`, stop and tell the
developer: a test must not protect a mistake. If they accept a problem, write
`→ Accepted: "<their words>"` under it. When no other problem is left, set `Status:
problems accepted`. Write no test for an accepted problem, or for a request with ❓.

---

## Step 1 — Learn how this project already tests things

Look at the existing tests: the framework, how the database is reset, factories,
names, folders, how a person logs in. Find the closest existing test to the one
you're about to write.

New tests should read as if the same people wrote them. Don't bring in a new way
of testing when the project already has one.

---

## Step 2 — Turn the list into test cases

For each item, write one line: which rule it protects, and which real mistake it
would catch. 

- **The expected result comes from the rule or the approved solution, never from what
  the app returned.** Take the inputs from requests with ✅ in the newest run. For a
  case that nobody could try, take them from the rule.
- **Look for what the list forgot.** Every requirement needs at least one test. Money,
  access and "must always stay true" also need: both sides of each limit and the exact
  limit, the action done two times, an amount that doesn't divide evenly, each old
  feature that shows or changes the same data, each list (every page, and its count),
  each person and each value that must be refused (more than she bought, a wrong
  type), and "nothing changed" after a refusal or a failure.
- A fixed problem always gets a test. It already happened once.

---

## Step 3 — Drop the useless ones

Rewrite or drop a test that:

- **Can't fail.** Almost any change to the code would still pass.
- **Tests the framework.** A model saves a field, and none of our code decides the
  value. But a check of the database after a real request is not this. It's often
  the best check.
- **Tests how, not what.** A private method was called, a query ran, a step came
  first. It breaks when somebody cleans up the code, and proves nothing.
- **Only repeats the code with a mock.** Use the real database and real objects. For
  email, payments and files, use the framework's fake, and check the result: how many,
  to whom, how much, what it says, and none when the action fails. For a file: in
  which storage, and private or public. Run a job for real, and check what it made.
  "The job was sent" proves nothing.
- **Proves the same thing twice.** But the other side of a limit, another role or
  another person is not the same thing.
- **Pretends to test a race.** Two requests one after the other don't prove it. Test
  the unique rule in the database, or the check that refuses the second request. A
  normal test can't prove a lock: write "no test", and why. If nothing protects the
  case, tell the developer.

---

## Step 4 — Write the tests

- Set up real data, do one thing, check the real result: the response **and** what
  changed in the database, the mailbox or the balance.
- **Make the normal test data rich, and use it in every test:** an order with two
  products, two pieces of one, a discount, and a second customer. With one product at
  full price, wrong money and a second email look right. Use simpler data only when the
  rule is about it.
- The name says the situation and the result: "a customer gets nothing back 11
  hours before the class", not "test cancel 2".
- One test, one behavior. No test needs another test to run first.
- Set the time in the test. A test that uses the real clock fails one day a year.

**First check which database the tests use.** If it's the app's own database, stop and
tell the developer: the tests can empty it.

After each group of tests, run it. After the last group, run the whole test suite
once, and report everything that fails, also tests you didn't write.

---

## Step 5 — Prove that the important tests can fail

Do this for every rule about money, access, lost data or "must always stay true",
and for every fixed problem: break the code on purpose (change `>=` to `>`, remove
the check), run the test, and see it fail **on the expected result**, not on a crash.
Then put the code back, and see it pass. If the test still passes with broken code, it's
useless. Fix it.

**Never use `git checkout`, `git restore` or `git stash` to undo your edit:** the
feature may not be committed yet, and they would delete it. Before you break a file,
copy it to a folder outside the project, and write both paths in the verification file.
Afterwards put the copy back, compare the two files, and remove that line. If such a
line is already there when you start, put that copy back first.

---

## Step 6 — Report and write it down

Add `## Tests written` to `docs/verification/<slug>.md`, and show the same list to
the developer:

- each test file, with one sentence for each test: which rule it protects (R<n>) and
  what would go wrong without it,
- each test you dropped, and why,
- each requirement that has no test, and why,
- the result of the whole suite.

**If a test finds a real bug**, don't change the app's code. Leave the failing test
in place: it's the proof. In the verification file, add the bug as the next numbered
request with `Result: ❌`, and to "Problems found" and "Requirements". Add it to the
rules file as an example with `"found": true` (see `rules.md`), set `Status: problems
found`, and name your section `## Tests, not finished`. Tell the developer first.

---

## Done means

- Every requirement has a test, or a reason why not.
- You saw every important test fail when the code was broken, and the app's code is
  exactly as it was before you started.
