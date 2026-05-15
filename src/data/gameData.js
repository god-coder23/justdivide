import blueTileImage from "../assets/blue.png";
import orangeTileImage from "../assets/orange.png";
import purpleTileImage from "../assets/purpule.png";
import redTileImage from "../assets/red.png";

export const START_SCORE = 40;
export const START_TIMER_SECONDS = 0;
export const BASE_TRASH_COUNT = 10;

function createTileId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `tile-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createTile(value, skin) {
  return {
    id: createTileId(),
    value,
    skin,
  };
}

export function createInitialBoard() {
  return [
    [createTile(8, "orange"), createTile(6, "gold"), null, null],
    [null, createTile(25, "purple"), null, null],
    [null, null, createTile(32, "red"), null],
    [null, null, null, createTile(12, "green")],
  ];
}

export function createInitialQueue() {
  return [
    createTile(32, "red"),
    createTile(12, "stone"),
    createTile(6, "gold"),
  ];
}

const difficultyPools = {
  1: [2, 2, 3, 3, 4, 4, 5, 6, 6, 8, 9, 10, 12],
  2: [3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20, 24, 25, 27, 30, 32],
  3: [4, 5, 6, 8, 9, 10, 12, 15, 18, 24, 27, 32, 36, 40, 45, 48, 54, 64],
};

function getSkinForValue(value) {
  if (value <= 8) {
    return "orange";
  }

  if (value <= 12) {
    return "gold";
  }

  if (value <= 24) {
    return "green";
  }

  if (value <= 36) {
    return "red";
  }

  return "purple";
}

export function generateTile(difficulty = 1) {
  const pool = difficultyPools[difficulty] ?? difficultyPools[1];
  const value = pool[Math.floor(Math.random() * pool.length)];

  return createTile(value, getSkinForValue(value));
}

export const tileSkins = {
  orange: {
    image: orangeTileImage,
    textClass: "text-[#b74200]",
  },
  gold: {
    image: orangeTileImage,
    overlayClass: "bg-[linear-gradient(180deg,rgba(255,241,150,0.95)_0%,rgba(255,198,0,0.88)_100%)]",
    textClass: "text-[#c68200]",
  },
  purple: {
    image: purpleTileImage,
    textClass: "text-[#7a24cc]",
  },
  red: {
    image: redTileImage,
    textClass: "text-[#c4151d]",
  },
  green: {
    image: blueTileImage,
    overlayClass: "bg-[linear-gradient(180deg,rgba(113,255,186,0.92)_0%,rgba(8,215,116,0.92)_100%)]",
    textClass: "text-[#06a851]",
  },
  stone: {
    image: blueTileImage,
    overlayClass: "bg-[linear-gradient(180deg,rgba(233,233,233,0.96)_0%,rgba(147,147,147,0.95)_100%)]",
    textClass: "text-[#4c4c4c]",
  },
  empty: {
    image: blueTileImage,
  },
};
