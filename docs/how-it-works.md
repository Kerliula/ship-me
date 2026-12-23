# How it works

## Files

Each step writes its result to `docs/` in your project. The next steps read these files and not the
conversation. You can review them, change them, or continue in a new session.

| Step | Files |
|---|---|
| `/grill-me` | `docs/grilling/`: the problem, the rules and your decisions<br>`docs/solutions/`: the options and the choice<br>`docs/breakers/`: what can break the design<br>`docs/critique/`: what the second agent found<br>`docs/rules/` and `docs/map/`: the two pictures |
| `/build-me` | `docs/build/`: the commit plan, and every decision that you did not approve |
| `/verify-me` | `docs/verification/`: every request, the expected result and the real result |
| `/test-me` | Test files |
| `/ship-me` | `docs/<name>.md`: one summary with both pictures. It then asks if it can delete the working files in `docs/` |

The main files have a `Status:` line that shows if the step is finished. `/ship-me` uses it to
continue a run that stopped.

If `/verify-me` finds a problem in the code, `/build-me` fixes it. If the design is wrong,
the work goes back to `/grill-me`.

## Sessions

`/grill-me` and `/build-me` talk to you, so they run in your session. These run as separate
agents, without your conversation:

- the agent that designs the solution
- the agent that looks for mistakes in it
- `/verify-me` and `/test-me`, when `/ship-me` starts them

They see the files and the code, but not what you and Claude said. If a file is not clear
enough alone, the question comes back to you. With `/ship-me`, the agent that wrote the
code does not decide if the code is right. If you start `/verify-me` yourself, use a new
session for the same reason.

## Questions

`/grill-me` asks a question only if two sensible people could answer differently, and the
answer changes what gets built. It answers everything else itself, and marks its own
choices in the rules picture for you to confirm.

It asks first about mistakes that lose money or data, break a law, show private data, or
change a big part of the design. If you cannot decide one of these, it writes the message
for the person who can.

Everything you read is in simple English, based on
[ASD-STE100](https://www.asd-ste100.org/). The rules are in
[`language.md`](../skills/grill-me/language.md).

## What the pictures check

Scripts draw the pictures from small JSON files. They have no dependencies.

[`rules.mjs`](../skills/grill-me/rules.mjs) refuses to draw the rules if:

- a requirement is missing from the picture or from the problem file
- a result cannot be checked, like "works correctly"
- a rule is marked as working, but its request failed or does not exist
- the place in the code does not exist

[`map.mjs`](../skills/grill-me/map.mjs) refuses code words, long texts, more than 16 boxes,
and a part of the change that no commit builds.

The scripts cannot know if a rule is the right one. That is why every rule has an example
for you to read.

## Why the reports look like this

| Part of the report | Reason | Evidence |
|---|---|---|
| Three places to read first | People find fewer mistakes in the files that they see last. In one experiment, the odds of finding one mistake were [64% lower](https://arxiv.org/abs/2208.04259) in the last file than in the first. For a second mistake there was no difference | Experiment with 106 developers |
| Files that you can skip | Each extra file lowers the odds of a review comment by [about 8.7%](https://arxiv.org/abs/2609.22610) | 330,343 pull requests. A link, not a cause |
| Commits of 200 lines, 400 at most | Reviewers find fewer problems [above 200 to 400 lines](https://smartbear.com/learn/code-review/best-practices-for-peer-code-review/) | One company study, from a tool vendor |
| One question after a risky commit | People who only delegated to AI scored lower on a quiz than people who [asked for explanations](https://www.anthropic.com/research/AI-assistance-coding-skills) | Trial with 52 developers. The groups were small |
| "I decided this without you" | Developers name [written reasons and small changes](https://arxiv.org/abs/2610.37888) as ways to keep control | Review of articles by practitioners |
| Rules with examples | Example tables made requirements [easier to understand](https://profs.scienze.univr.it/ceccato/papers/2009/ist2009.html) | Two experiments with students |

The form of the rules comes from
[Example Mapping](https://cucumber.io/blog/bdd/example-mapping-introduction/). The map
follows the [C4 advice on diagrams](https://c4model.com/diagrams/notation).
