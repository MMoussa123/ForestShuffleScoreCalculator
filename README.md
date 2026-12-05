# 🌳 Forest Shuffle Score Calculator

**Free score calculator for the board game Forest Shuffle, for 1 to 5 players.**

👉 **[Open the calculator](https://mmoussa123.github.io/ForestShuffleScoreCalculator/)**: works on phones, tablets and computers. No account or download needed.

![Forest Shuffle Score Calculator home screen](web/public/og-image.png)

## What it does

Counting Forest Shuffle scores by hand takes a while: every card scores differently, and many depend on other cards in your forest or in other players' forests. This website does the math for you:

1. **Choose the players.** Spin the wheel to pick 1 to 5 players and enter their names.
2. **Rebuild each forest.** Add your trees, then drag animal, plant, insect and mushroom cards to the top, bottom, left or right of each tree (or tap a card, then tap a slot). Cards that share a spot can be stacked.
3. **Add the cave.** Enter how many cards are in each player's cave (1 point each).
4. **See the results.** Get each player's total score and the winner, including ties. Expand any score to see trees, animals and cave separately, plus a card-by-card breakdown.

Made a mistake? Go back, fix any forest, and the scores update.

## What it scores

- Every card in the **Forest Shuffle base game**. Expansions are not included yet.
- Cards that compare forests between players, such as **Linden** and **Great Spotted Woodpecker**.
- Special cases like **Roe Deer** (3 points per card with its tree symbol) and **Violet Carpenter Bee** (its tree counts as an extra tree of that species).
- **Cave cards**: 1 point each.

## How it's built

- **Scoring engine:** C++17, using inheritance, polymorphism and the Strategy and Factory design patterns. Each card has its own scoring rule.
- **Website:** React and TypeScript, built with Vite.
- **Connection:** the C++ engine is compiled to WebAssembly with Emscripten, so all scoring runs in your browser. There's no server, and nothing is uploaded or stored.
- **Tests:** the original C++ tests, bridge tests, and website tests all check the same expected scores.

See [WEB_README.md](WEB_README.md) for how to run, test, build and deploy the project.

### Run it locally

```bash
cd web
npm install
npm run dev
```

Then open http://localhost:5173.

## Disclaimer

This is an unofficial fan project and is not affiliated with Lookout Games, the publisher of Forest Shuffle. Card images belong to their respective owners.
