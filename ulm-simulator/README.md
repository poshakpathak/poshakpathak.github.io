# ULM Simulator

A text game about four years at ULM. Lives at `/ulm-simulator/`.

- `index.html` is the page and its styles.
- `game.js` is the engine. You should rarely need to touch it.
- `events.js` holds all of the writing: majors, hometowns, weekly activities, events, finals, summers and endings.

## How a game goes

Eight semesters of five weeks. Each week the player picks an activity, then an event usually happens. After week five come finals and a report card. Summers are one choice. The game ends at graduation, or early if the player transfers, drops out, runs out of money, or lands on academic probation twice in a row.

Stats: Energy, Happiness, Social and Money are the bars. `study` is the hidden "Coursework" score for the current semester, and it decides grades at finals.

## Adding an event

Add an object to the `events` list in `events.js`:

```js
{ id: "my_event",              // unique
  title: "Shown as the heading",
  text: "What happens. You can mention {roommate}, {bestie}, {crush}, {prof}, {rival}, {name}, {major}.",
  choices: [
    { label: "First option",
      effects: { happy: 5, money: -10 },
      result: "What the player reads after picking it." },
    { label: "A gamble",
      outcomes: [
        { chance: 0.6, effects: { social: 8 }, result: "It went well." },
        { chance: 0.4, effects: { happy: -5 }, result: "It did not." }
      ] }
  ] }
```

Optional fields on an event:

| Field | What it does |
| --- | --- |
| `fixed: { year: 1, sem: "fall", week: 4 }` | Always happens at that point. Leave out `year` for every year. |
| `repeat: true` | Can happen more than once (gets rarer each time). |
| `weight: 2` | How likely it is next to other events. Default 1. |
| `req: { ... }` | Only happens when the conditions are true (see below). |

Optional fields on a choice or an outcome:

| Field | What it does |
| --- | --- |
| `set: ["flag"]` / `unset: ["flag"]` | Remember something for later events and the ending. |
| `memory: "..."` | Adds a line to "What you will remember" on the final card. |
| `ending: "id"` | Ends the game with that entry from `endings`. |
| `req: { min: { money: 50 } }` | Greys the choice out unless the player qualifies. |

Conditions you can use in `req`:

```js
req: {
  year: [1, 2],            // freshman or sophomore
  sem: "fall",             // or "spring"
  minWeek: 2, maxWeek: 4,
  minSemester: 3, maxSemester: 6,   // semesters are numbered 1 to 8
  major: ["cs", "pharm"],
  flags: ["club"], notFlags: ["dating"], anyFlags: ["intern", "applied"],
  min: { gpa: 3.0, money: 100 }, max: { happy: 40 }
}
```

Effect sizes that feel right: 3 to 12 for the bars, 1 to 3 for `study`, and $10 to $250 for money.
