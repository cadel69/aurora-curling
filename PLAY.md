# Bend the Ice: Last Stone Curling

Open **game/index.html** in desktop Edge or Chrome. No installation, build or connection is needed. The game also works with game/ as the root of a static server.

## Your first throw

The game opens on the deciding stone of a tied match. You play red (Ember) with the hammer. Left alone, the opening aim curls into the yellow guard. Press and hold **Throw**, or hold Space, and the sweep bends the stone past the guard to stop closer to the snowflake than Solar. Select **Play** to change the puzzle or start a new match against the AI or another player at the same keyboard.

1. Drag on the ice to aim. The arrows fine-tune the target by 1 cm. Hold Shift for 10 cm. Throws travel left to right.
2. Choose Q, W or E for left curl, straight or right curl.
3. At minimum weight an unswept stone stops at the target on clear ice. Aim short for a guard. To raise a stone or clear a rival, aim at it and increase weight with the slider or + and −.
4. Press **Throw** or Space to deliver, and keep holding to sweep. You can also hold the mouse on the ice during travel. Enter delivers without brushing. The brush comes down 35 cm after release, so a quick tap never sweeps. Sweeping closes on contact or at the tee line.

### The two lines

While you aim, the ice shows both limits of the throw. Each is a full run of the game's own physics, so the stone will do exactly what its line shows.

- **Pale dots, "no sweep":** the throw left alone.
- **Solid mint, "swept":** the same throw brushed all the way. Swept ice has 36% less curl and 17% less friction.
- **Faded stones** mark where each throw stops. Brush for part of the run to finish between them.
- **Gold arrows** show where struck stones will go: dotted without the sweep, solid with it.

Each line ends at its first contact. The AI does not sweep, so its plan has only the dotted line.

### While the stone travels

The no-sweep line stays on the ice beside a swept stone, with a tape across the gap. The side panel counts what the brush has done:

- **Line bent** is the gap between the stone and the no-sweep line at the same distance down the ice. It holds its last value once that line ends.
- **Reach** is how much further the stone will run than it would have without sweeping.

The chip beside the score names the shot stone and the score if the end stopped on that frame. It includes the moving stone while that is in the house.

When the thrown stone hits another, the game slows for a moment so you can see the contact. Players who ask their system for reduced motion get no slow motion, shake or moving sparkles.

### Keyboard and mouse

Use **Tab** or **Shift+Tab** to move the yellow focus ring. Enter and Space activate the selected button. On the weight slider, the arrow keys change weight and neither Enter nor Space releases a stone. Tab to Throw to deliver, then hold Space on the sweep button to brush. Clicking the ice or choosing a setting with the mouse returns Enter and Space to the usual game shortcuts.

| Key | Action |
| --- | --- |
| Space | Throw, and sweep while held |
| C | Switch between overhead and ice camera |
| M | Measure distances from the pin in centimetres |
| R | Replay the last delivery at half speed |
| Enter | Throw, leave replay or continue after an end |
| Esc | Pause, choose a game, toggle sound effects or resume |
| ? | Show controls |

## Scoring

Each match lasts three ends, with four stones per team per end. The hammer team delivers last. A stone touching the outside of the house counts. Only the closest team scores, one point per stone closer than the nearest opposing stone. Mint outlines mark the scoring stones. The margin is the gap between the last scoring stone and the nearest opponent. After a score the other team gets the hammer. A blank end leaves it in place. A tied match continues into extra ends.

Last Stone challenges start on the eighth delivery of end three. Score the required one, two or three points to win outright. Open **Play** to see a green ✓ beside each challenge won and your total out of three. A retry, replay or match cannot erase a win or add it twice. Progress lasts for this tab session, including reloads when the browser allows session storage. With storage blocked, it lasts until the page reloads.

### Shot grades

Every stone, yours or the AI's, is graded when it stops. The grade compares the ice before and after the throw, so the same draw is worth more when it steals the end. The recap repeats the last grade and lists every mark in the end.

| Grade | Typical reason |
| --- | --- |
| S | Shot stone, buried behind the guard. Double take-out and stay |
| A | Take-out and stay. Guard that covers the shot stone |
| B | In the rings but not counting. Take-out, but the shooter rolled out |
| C | Heavy, through the house. Caught the guard |

On the last stone the scoreboard decides. A tidy shot that still loses the end gets a B at best.

## Screenshot scenes

Add `?shot=` to the address to open a fixed scene at 1280 × 800. Each one plays the opening delivery through the real game and holds still until the first click or key, then play continues from there. Without the parameter nothing changes.

| Address | Scene |
| --- | --- |
| `index.html?shot=1` | Aiming the last stone, with both lines, their labels and the forecast |
| `index.html?shot=2` | Sweeping past the guard, with the brush trail and the bent-line readout |
| `index.html?shot=3` | Ice camera on the house as the stone settles |
| `index.html?shot=4` | The recap with the grade and the measure |

## Credits

This game revisits the northern lights setting of the player's earlier MIT entry **Aurora Curling** (01a2c76a-698b-7087-b89e-e15a3d39a516). The former game and its screenshots served as references. This version has new game code, art, puzzles and browser captures. The output format and limits follow the make.fun curling starter. The supplied make.fun dossier library is included unchanged.
