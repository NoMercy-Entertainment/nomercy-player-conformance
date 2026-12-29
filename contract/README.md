# The player contract

`source/` is the one place for what both players must say the same way: parts, reasons,
error codes, error scopes, the fields of an error event, and settings with their defaults.

```
yarn generate:code   # write the files into both players and docs/
yarn check:code      # fail when a written file is old, or a player writes a code the source lacks
```

`NM_PLAYER_WEB` and `NM_PLAYER_KMP` point at another checkout of a player, also for `npm test`.
Unset, `src/paths.ts` looks beside this repo in the workspace; set both to run from a worktree.
The written files are committed in the player repos. Change the source, never a written file.

`contract.json` is older and works the other way round: it is read out of the web source
(`yarn generate`, `yarn check`). It still holds the events and the methods.

## Rules for what the two languages write differently

- A code is never renamed and never used again for something else.
- A code with a variable part is listed as `<name>`: `plugin:<name>/service-refused`.
- "web" is the three web packages. "native" is the whole KMP repo, all its targets.
- A side that lacks an entry names the reason in `missing`. No silent absence.
- A time is in seconds in the source. Web keeps a number; Kotlin keeps a `Duration`.
- An error scope is a union with fixed ids on web. Native has one `ScopeKind` enum and an
  id that is text, because a plugin must be able to name itself. A native backend names
  itself with the class name of its engine.
- A code is in the source when a player writes it. An example in a comment does not count.
