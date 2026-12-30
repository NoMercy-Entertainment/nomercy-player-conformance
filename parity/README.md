# player-parity

## Compare the two checkouts

Run `yarn parity` at the conformance repository root after installing its
dependencies. The checkout locations come from `src/paths.ts`. Set
`NM_PLAYER_WEB` and `NM_PLAYER_KMP` to read different worktrees.

The command writes [the comparison](out/comparison.md) and fails for missing
inputs, an empty subject, an unexplained difference or a stale waiver.
It reads the web source and the native source and JVM dumps. Shared methods
appear once under `player`. Each side lists its supported argument counts
or `property`. Different call forms, types and names each occupy one row.
The dedicated subjects take precedence over repeated field declarations.

Event rows check source paths to dispatch, including forwarding helpers.
“Declared but never sent” means the scan found no send site for that side.
Dynamic calls can escape the scan. Playback still needs a runtime check.

Defaults come from declarations, constants, option reads and documented
literal defaults. `unset` means the reader found no concrete value. A slash
between defaults means multiple declarations supplied different values.
Expressions are compared as source. This checks declarations, not playback.

The button table includes visibility settings and named controls.
The text table includes English dictionary keys and public string fields.
The slot table covers replaceable content parameters and slot declarations.

Each key in `waivers.json` contains the side, subject and exact name in the
report. A different default also uses the word `default` after the side.
The value must explain a platform constraint. For example, a browser page
cannot request system audio focus. Review the reason before accepting it.
The gate checks wording and scope. It cannot verify the explanation.
Waived rows remain in the counts. Advice marked for review still fails.

## Baseline reports

Grades the native player trio against the web trio, method by method and group
by group, so "how far along is the port" is a number somebody can check rather
than a feeling.

The web side is the generated contract in this repo's `contract/` — every method
each player exposes, tagged with the mixin that declares it and whether it is a
verb, a stateful noun, or plain data. The native side is each KMP library's
checked-in JVM binary-compatibility dump, which is the surface a desktop
consumer can actually call. Reading the ABI rather than Kotlin source means the
report and the API gate cannot disagree.

```bash
yarn install
yarn report   # writes out/parity.md and out/parity.json
yarn check    # fails if any group lost a method since the baseline
```

`yarn check --write` re-baselines after a genuine gain.

## What the verdicts mean

A stateful noun is a reader and a writer sharing a name — `quality()` reads,
`quality(level)` writes. A port can ship half of that pair and still answer to
its name, so `READER ONLY` and `WRITER ONLY` are their own verdicts rather than
a pass. `RENAMED` is a callable the native side spells as a getter, which the
no-aliases rule bans. `MISSING` is nothing at all.

`waivers.json` holds what the web declares because it is the web — building DOM
nodes, holding an `HTMLVideoElement`. Every waiver carries its reason, none of
them count as parity, and the report prints all of them, because an exemption
nobody reads is how a port ends up grading itself.
