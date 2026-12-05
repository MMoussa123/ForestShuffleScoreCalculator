# Forest Shuffle Score Calculator — Website

A React website that runs the **existing C++ scoring engine in the browser** via
WebAssembly. Every score you see is calculated by the same C++ classes as the
terminal program (`CardFactory`, `Forest`, `ScoreCalculator`, all `Scoring` rules).

## Architecture

```
React UI (web/src)  ──text request──▶  forestEngine.js (WebAssembly)  ──JSON──▶  React UI
                                        └─ bridge/ScoringBridge.cpp
                                            └─ existing engine: Game, Forest, Tree, Card,
                                               CardFactory, ScoreCalculator, *Rule.h
```

**Why WebAssembly instead of a C++ HTTP server?** The engine is small, pure
computation with no I/O, so it can run directly in the browser. That means no
server to host, no network latency, and the site works as plain static files
(GitHub Pages, Netlify, Vercel...). An HTTP backend would need a hosted C++
server, CORS and request handling, with no benefit for this app.

**Pointer safety.** The bridge is *stateless*. Each call builds a fresh `Game`
with every player, then a `CardFactory` (so Linden and Woodpecker see all
forests), then every `Card`. It scores them and destroys everything before
returning. The UI only keeps plain data (species IDs and positions), so editing
or removing cards can never leave dangling pointers or stale scores.

### What changed in the existing C++ code

| File | Change | Why |
|---|---|---|
| `Forest.h` | `<bits/stdc++.h>` → `<algorithm>`, `<string>`, `<vector>` | `bits/stdc++.h` exists only in GCC; Emscripten (clang) can't compile it. No behaviour change. |

Every other existing file is unchanged. `main.cpp`, `InputHandler.h` and
`Tests.cpp` still build and run as before.

### New files

```
bridge/
  ScoringBridge.h/.cpp   Stateless request → JSON API over the engine (replaces InputHandler for the web)
  wasm_exports.cpp       C functions exported to JavaScript (fs_score, fs_catalog)
  bridge_tests.cpp       Native tests: Tests.cpp scenarios replayed through the bridge + input validation
  build-wasm.ps1 / .sh   Compile the engine to web/src/engine/forestEngine.js
web/
  public/cards/          Card sheets (cards are cropped from them on the fly)
  src/engine/            engine.ts (the only file that talks to C++), generated forestEngine.js, tests
  src/state/             UI data model + pure edit helpers
  src/components/        Wheel, card menu, drag & drop, tree plot, modal, stepper
  src/screens/           Home, player count, names, tree count, forest, cave, results
  src/data/cardArt.ts    Which sheet cell shows which species (visual only)
  src/styles/app.css     Pastel forest theme, responsive layout
```

## Running it

Prerequisites: Node.js 18+ (`node -v`), and to rebuild the engine, the
[Emscripten SDK](https://emscripten.org/docs/getting_started/downloads.html)
(installed at `C:\Users\mahmo\emsdk`).

```powershell
cd web
npm install          # once
npm run dev          # open http://localhost:5173
```

The compiled engine (`web/src/engine/forestEngine.js`) is committed, so you only
need Emscripten after changing C++ code:

```powershell
cd web
npm run build:engine   # runs ../bridge/build-wasm.ps1 (finds ~/emsdk automatically)
```

## Testing

```powershell
# 1. Original engine tests (unchanged)
g++ -std=c++17 Tests.cpp CardFactory.cpp Card.cpp Tree.cpp -o build/tests.exe; ./build/tests.exe
# 2. Bridge tests: the same scenarios through the web API + input validation
g++ -std=c++17 bridge/bridge_tests.cpp bridge/ScoringBridge.cpp CardFactory.cpp Card.cpp Tree.cpp -o build/bridge_tests.exe; ./build/bridge_tests.exe
# 3. Frontend → WebAssembly tests (same expected values as Tests.cpp)
cd web; npm test
```

(Create the `build` folder first with `mkdir build` if it doesn't exist.)

## Deploying

```powershell
cd web
npm run build        # output in web/dist
```

`web/dist` is a static site, so upload it anywhere:

- **Netlify / Vercel:** set the base directory to `web`, build command `npm run build`, publish directory `dist`.
- **GitHub Pages:** push the contents of `web/dist` to a `gh-pages` branch. Asset paths are relative (`base: './'`), so sub-paths work.

The card pictures come from your scans of the physical cards. They're fine for
personal use, but think about the publisher's copyright before deploying the
site publicly.

## Using the site

1. **Start Scoring** → spin the wheel to choose 1–5 players → enter names.
2. For each player: choose how many trees they planted → drag cards from the top
   menu onto the "+" slots (or tap a card, then tap a slot). Each tree gets
   top/bottom/left/right slots. When all four are filled, holding another card
   shows extra slots so cards can share a spot. You can also drop a card onto a
   placed card to stack it.
3. Tap any placed card to remove it (or edit a Roe Deer's count). Tap a tree to
   chop it. Drop a different tree onto a tree to swap its species.
4. **Roe Deer** asks how many cards in the whole forest share its tree symbol.
5. Enter the cave count → next player → results (total, with ▼ for
   tree/animal/cave subtotals and a card-by-card breakdown).
6. **Oops — fix a forest** returns to the forests (player tabs at the top);
   **Back to results** re-scores everything.
