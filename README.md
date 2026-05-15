# Just Divide - Kid Mode

ReactJS recreation of the "Just Divide - Kid Mode" task from the PDF brief.

## Tech

- React
- JavaScript
- Tailwind CSS
- Vite

## What is implemented

- Responsive 1440 x 1024 inspired layout
- 4 x 4 game grid
- 3-tile queue with active top tile
- KEEP slot with swap support
- TRASH slot with limited uses
- Equal-tile removal rule
- Division merge rule
- Quotient-of-1 removal rule
- Undo stack capped at 10 states
- Hint toggle
- Level progression and trash refill on level-up
- Best score persistence with `localStorage`
- Pause, help tour, restart, and game-over modal
- Keyboard support: `Z`, `R`, `G`, `1`, `2`, `3`

## How to run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Approach

- Kept the app componentized so layout and gameplay are easy to review.
- Stored core gameplay state in `App.jsx` and reused smaller presentational components for the board, side panel, badges, and controls.
- Implemented merge resolution immediately after placement to match the brief.
- Used local assets directly from the provided pack for visual fidelity.
- Used a snapshot-based undo stack so each move can be reversed cleanly, capped to 10 previous states.

## Main files

- `src/App.jsx` - gameplay state and rules
- `src/data/gameData.js` - tile setup and queue generation
- `src/components/` - UI components

## Challenges

- Matching the reference art style while still keeping the code readable
- Handling merge chaining when a tile divides into a new value
- Balancing click/tap usability with the drag-and-drop requirement

## What I would improve next

- Add fuller native touch-drag interactions for mobile devices instead of the current click/tap-first fallback
- Tune spacing and typography even closer to the source artboard
- Add motion polish for merges and score updates

## Notes

- The current interaction model supports desktop drag and click/tap placement, with touch users able to select the active tile and place it using taps.
- The merge resolution continues when division produces a new quotient tile, but equal-value removal ends that local chain because both touching tiles disappear.
