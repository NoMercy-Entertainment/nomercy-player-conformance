# How to write a shared player scenario

A scenario is one promise to a viewer or app maker. Every player runs the same file.

## Steps

1. Pick the part. One file per part, `<part>.json`. The id is `<part>/<short-name>`.
2. Write the promise. One plain sentence. No class names, no engine names.
3. Write what the engine does, at the moment it does it in real life.
4. Write what the viewer can see: events, state, and what must never happen.
5. Run it. Then break the player and see it go red. A scenario that stays green is not a test.

## One full example

```json
{
  "id": "line/short-drop",
  "promise": "When the connection drops for a moment, the player keeps trying and plays on without an error.",
  "players": ["video"],
  "history": ["picture/restart-ridden-out"],
  "queue": ["stream"],
  "steps": [
    { "call": "play" },
    { "engine": "time", "seconds": 12 },
    { "engine": "fails", "what": "piece" },
    { "wait_seconds": 3 }
  ],
  "then": {
    "events": [{ "name": "playing" }],
    "never": ["error", "itemFailed"],
    "state": { "playing": true, "seconds": 12, "item": "stream" }
  }
}
```

## Fields

| Field | Meaning |
|---|---|
| `players` | `video`, `music` or both. |
| `needs` | Skip the scenario unless the runner has every listed ability. With `scripted_engine` the runner controls failures and time. With `real_engine` the engine controls requests and retries. `real_screen` requires a display that draws the picture. |
| `queue` | Names from `items.json`. Add an item there when none fits. Addresses are made up. |
| `history` | The names of the old bugs this guards. |
| `served` on a subtitle in `items.json` | How the server answers that file: `missing`, `never`, `late` (after 5 seconds) or `broken` (not a subtitle file). Without it, the file comes. |
| `setup.signedIn` | The player is set up with a made-up sign-in. |
| `setup.seekStep` | Initial skip distance in seconds. |
| `then.state.seekStep` | The value read from `seekStep()` after the last step. |
| `steps.call` | A method of the public API, with `value` or `items`. |
| `steps.refuse` | A listener says no to this `before` event. |
| `steps.engine` | A fact from the engine. `fails` takes `what` and, for a server answer, `status`. No `status` means no answer at all. |
| `engine: itemFailed` | Wait for the title to fail. Count a failure already heard during this load. Keep listening through the last step. |
| `steps.wait_seconds` | Watch events and requests for this many seconds. After `itemFailed`, start at the event itself. |
| `then.events` | These come in this order. Others may come between them. |
| `then.never` | These never come. |
| `then.state` | How the player stands at the end. |
| `then.state.waiting` | The player shows that it waits for data. |
| `then.state.cues` | How many cues the last `subtitleCue` showed. |
| `then.state.subtitle` | The label of the chosen track, or `off`. |
| `then.state.audio` | The language of the sound track that is on. An item with `sound` has these languages in this order. |
| `then.state.subtitles` | The subtitle rows the player offers, by label, in order. |
| `then.state.chapterTitles` | The chapter entries the player offers, by title, in order. |
| `then.state.fields` | These fields of the current item. Others are not compared. |
| `steps.before_ready` | The call runs after the queue is given and before the player is ready. |
| `then.error` | `code`, `reason` and `part` of the failure. A failed item is told with `itemFailed`, a fatal one also with `error`. |
| `then.warning` | The same, for a problem that playback survives. |
| `then.opened` | The items the engine was asked to open, in order. |
| `then.requests.playlistAtLeast` | Minimum playlist requests the server received for this run of the affected title, including the first attempt and internal retries. Count up to `itemFailed` or the end of a successful run. |
| `then.requests.afterItemFailed` | A value of `0` requires no further requests for the title from `itemFailed` through the observation period. Missing request evidence cannot pass. |
| `then.asked` | Every request the player sent to a server, in order: `address` without the sign-in, and `signedIn` when the sign-in went along. |

`scenario.schema.json` is the full format. Only add to it.

## Rules for a runner

- Events count from the first step. `itemFailed`, `error` and `warning` also count while the item opens.
- The first item is loaded before the first step, unless a step says `engine: ready` or fails the playlist.
- The player settles after each step.
- When a scenario waits for `itemFailed` on a silent playlist, check the elapsed time from the start of the outage against the player's configured `noLineSeconds`. A runner timeout only bounds the wait. An early failure also fails the test.
- For that step, require exactly one each of `backend:error`, `error` and `itemFailed`, in order, through the end of the run. Check the reported failure against `then.error`.
- For a direct load, judge readiness, playback and elapsed media time on the loaded title. The initial queue item cannot satisfy those steps.
- Use only event, method, code, reason and part names that the contract has.

## A player that does not keep the promise

Do not change the scenario. Add its id to `KNOWN_BUGS` in that player's runner test,
with the file and line, and the exact wrong result. The list fails when the bug is gone.

## Run it

1. In the kit, check the files. `npm --prefix scenarios test`
2. In the web player, copy them. `node packages/test-support/src/scenarios/sync.ts <kit folder>`
3. Run them. In `packages/video-player` or `packages/music-player`: `npx vitest run src/__tests__/scenarios.test.ts`

Never edit a copy under `packages/core/scenarios/player/`. A hash lock refuses it.
