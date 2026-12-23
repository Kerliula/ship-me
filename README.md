# ship-me

Skills for [Claude Code](https://claude.com/claude-code) that take a change from a rough
idea to tested code. Claude asks before it designs, and you approve before it builds.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/pipeline-dark.svg">
  <img alt="Four steps: grill-me, build-me, verify-me and test-me. Each step shows what Claude does, what you do, and the result. Code problems go back to build-me, and design problems go back to grill-me. ship-me runs all four." src="assets/pipeline-light.svg">
</picture>

## Install

```bash
git clone https://github.com/Kerliula/ship-me.git
cd ship-me && ./install.sh
```

Restart Claude Code. Then describe a change:

```
/ship-me the export of a big contact list never finishes
```

The installer links the skills into `~/.claude/skills/`, so `git pull` updates them. Run
it again when a new version adds or removes a skill.

| Option | Effect |
|---|---|
| `--project <path>` | Install for one project only |
| `--copy` | Copy the files, without links. `git pull` does not update them |
| `--force` | Replace other skills with the same names. The old ones move to `skills-backup/` |

## The skills

**`/grill-me`** reads your code first. Then it asks what only you can decide, three
questions at a time: "Ben works with Anna. Can Ben download her file?" It designs a
solution, and a second agent looks for mistakes in it.

**`/build-me`** splits the solution into small commits, about 200 lines or fewer. After
each commit it shows what changed, which lines to read first, and what it decided without
you.

**`/verify-me`** uses the running app with test data. It tries every rule, every limit,
other users, two requests at once, and failures. It lists what it could not try. It does
not change your code.

**`/test-me`** writes the tests that are still missing.

**`/ship-me`** runs all four. If you stop in the middle, run it again and it continues.
At the end you get one summary of the change in `docs/`.

You can also run the skills one at a time. Start with `/grill-me`: each of the others
needs the files from the step before it.

## Two pictures

**The rules.** Each requirement has an example. You confirm them before the design starts.
After `/verify-me`, the last column shows what the app really did. Here, one rule fails:

![Six rules of a contact export. Each row shows what happens, what must happen, and what the app did. Rule 5 fails.](examples/export-timeout/rules/export-timeout-run-1.svg)

**The map.** One picture shows the whole change. After each commit, the new part is
highlighted:

![A map of the contact export after commit 2 of 5. The parts from this commit are highlighted.](examples/export-timeout/map/export-timeout-commit-2.svg)

The [example](examples/README.md) shows the files from each step.

## Requirements

- Claude Code.
- Node 18 or newer, for the two pictures. Without Node, you get text.
- `/build-me` and `/verify-me` are written with Laravel in mind. You can use them with other
  stacks, but their example commands are from Laravel.

## More

- [How it works](docs/how-it-works.md): files, sessions, checks, and the research behind
  the reports.
- [Example](examples/README.md): one feature, from the first question to the last check.

Issues and pull requests are welcome, especially support for other stacks, and cases where
a skill missed a mistake.

## License

[MIT](LICENSE)
