# Emberfall — Relics of the Ashen Crown

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nzlafdar/emberfall-ashen-crown/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nzlafdar/emberfall-ashen-crown/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs in desktop Chrome, fully offline.
Climb three acts of branching paths, draft a deck card by card, collect relics,
and take the Ashen Crown from the thing that wears it.

## How to play

Serve the game locally and open it in a browser:

```
node serve.ts
# then open http://localhost:8080
```

- **Start Run** begins a climb. The **seed word** on the title screen makes a run
  reproducible — the same seed always generates the same maps and rewards.
- Each act is a **branching node map**: combat ⚔️, elite 💀, rest 🔥, shop 🪙,
  event ❓, and a boss 👑 at the top. Glowing nodes are open; pick your path.
- Combat is turn-based. You draw **5 cards** and spend **3 Energy** per turn.
  Click a card to play it; if it needs a target, click a foe. Enemy **intents**
  above their heads tell you exactly what they will do next.
- **Block** absorbs damage for one turn. **Ember** 🔥 burns at turn start,
  **Weak** 🌀 cuts damage dealt by 25%, **Vulnerable** 🎯 raises damage taken
  by 50%, and **Strength** 💪 adds to every hit.
- Win fights to draft 1 of 3 cards (or skip — a lean deck beats a fat one),
  earn gold, and sometimes a potion. Elites and bosses drop **relics** with
  passive powers. Rest sites heal or upgrade a card; shops sell cards, relics
  and potions, and will remove a card from your deck for a fee. Events are a
  gamble with teeth.
- Defeat all three bosses — the Slag King, the Mother of Thorns, and the
  Ashen Crown itself — to win. Death ends the run.

### Controls

| Input | Action |
| --- | --- |
| Mouse click | Play cards, choose targets, pick paths and rewards |
| `1`–`9` | Play the card in that hand slot |
| `E` / `Enter` | End turn |
| `D` | View your deck |
| `M` | Mute / unmute sound |
| `Esc` | Cancel targeting / close overlays |

## What's inside

- **32 distinct cards** across attack / skill / power and common / uncommon /
  rare, each upgradeable, with original drawn card art
- **8 relics**, 4 potions, 10 regular foes, 3 elites, 3 bosses with distinct
  move patterns, 4 story events
- Seeded RNG, synthesized WebAudio sound effects (mutable), floating damage
  numbers, screen shake, hit flashes and lunges
- Plain HTML/CSS/ES modules under `game/` — no libraries, no network requests,
  no image or audio files; all art is SVG drawn at runtime

## Layout

- `game/` — the static game (`index.html` + `src/` modules)
- `screenshots/` — cover, map, shop and boss renders of the running game
- `main.ts` — packages `game/` + `screenshots/` and writes the entry dossier
- `serve.ts` — tiny local static server for playing during development
