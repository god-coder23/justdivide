import { useEffect, useMemo, useState } from "react";
import backgroundImage from "./assets/Desktop_JustDivide_Game_2.png";
import scoreBadgeImage from "./assets/Levels and Score.png";
import ActionButtons from "./components/ActionButtons";
import GameBoard from "./components/GameBoard";
import Header from "./components/Header";
import ScoreBadge from "./components/ScoreBadge";
import SidePanel from "./components/SidePanel";
import {
  BASE_TRASH_COUNT,
  START_SCORE,
  START_TIMER_SECONDS,
  createInitialBoard,
  createInitialQueue,
  generateTile,
} from "./data/gameData";

const BEST_SCORE_KEY = "just-divide-best-score";

function createGameState(bestScore = START_SCORE) {
  return {
    board: createInitialBoard(),
    queue: createInitialQueue(),
    keepTile: null,
    selectedTileId: null,
    score: START_SCORE,
    bestScore,
    level: 1,
    trashCount: BASE_TRASH_COUNT,
    difficulty: 1,
    hintEnabled: true,
    elapsedSeconds: START_TIMER_SECONDS,
    paused: false,
    gameOver: false,
    undoStack: [],
  };
}

function getStoredBestScore() {
  if (typeof window === "undefined") {
    return START_SCORE;
  }

  const savedValue = Number(window.localStorage.getItem(BEST_SCORE_KEY));
  return Number.isFinite(savedValue) && savedValue >= START_SCORE ? savedValue : START_SCORE;
}

function cloneBoard(board) {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function cloneTile(tile) {
  return tile ? { ...tile } : null;
}

function buildSnapshot(game) {
  return {
    board: cloneBoard(game.board),
    queue: game.queue.map((tile) => ({ ...tile })),
    keepTile: cloneTile(game.keepTile),
    score: game.score,
    bestScore: game.bestScore,
    level: game.level,
    trashCount: game.trashCount,
    difficulty: game.difficulty,
    hintEnabled: game.hintEnabled,
    elapsedSeconds: game.elapsedSeconds,
    paused: game.paused,
    gameOver: game.gameOver,
  };
}

function restoreSnapshot(snapshot) {
  return {
    ...snapshot,
    board: cloneBoard(snapshot.board),
    queue: snapshot.queue.map((tile) => ({ ...tile })),
    keepTile: cloneTile(snapshot.keepTile),
    selectedTileId: null,
    undoStack: [],
  };
}

function refillQueue(queue, difficulty) {
  const nextQueue = [...queue];

  while (nextQueue.length < 3) {
    nextQueue.push(generateTile(difficulty));
  }

  return nextQueue;
}

function findNeighbors(rowIndex, colIndex) {
  return [
    [rowIndex - 1, colIndex],
    [rowIndex, colIndex + 1],
    [rowIndex + 1, colIndex],
    [rowIndex, colIndex - 1],
  ];
}

function isInsideBoard(rowIndex, colIndex) {
  return rowIndex >= 0 && rowIndex < 4 && colIndex >= 0 && colIndex < 4;
}

function canMerge(tileA, tileB) {
  if (!tileA || !tileB) {
    return false;
  }

  if (tileA.value === tileB.value) {
    return true;
  }

  const larger = Math.max(tileA.value, tileB.value);
  const smaller = Math.min(tileA.value, tileB.value);

  return larger % smaller === 0;
}

function resolveBoard(board, startRow, startCol) {
  const nextBoard = cloneBoard(board);
  let rowIndex = startRow;
  let colIndex = startCol;
  let points = 0;
  const mergedCells = [];

  while (true) {
    const activeTile = nextBoard[rowIndex]?.[colIndex];

    if (!activeTile) {
      break;
    }

    const equalNeighbor = findNeighbors(rowIndex, colIndex).find(([neighborRow, neighborCol]) => {
      if (!isInsideBoard(neighborRow, neighborCol)) {
        return false;
      }

      const neighborTile = nextBoard[neighborRow][neighborCol];
      return neighborTile && neighborTile.value === activeTile.value;
    });

    if (equalNeighbor) {
      const [neighborRow, neighborCol] = equalNeighbor;
      points += activeTile.value * 2;
      mergedCells.push([rowIndex, colIndex], [neighborRow, neighborCol]);
      nextBoard[rowIndex][colIndex] = null;
      nextBoard[neighborRow][neighborCol] = null;
      break;
    }

    const divisibleNeighbor = findNeighbors(rowIndex, colIndex).find(([neighborRow, neighborCol]) => {
      if (!isInsideBoard(neighborRow, neighborCol)) {
        return false;
      }

      const neighborTile = nextBoard[neighborRow][neighborCol];
      if (!neighborTile) {
        return false;
      }

      const larger = Math.max(activeTile.value, neighborTile.value);
      const smaller = Math.min(activeTile.value, neighborTile.value);

      return larger % smaller === 0;
    });

    if (!divisibleNeighbor) {
      break;
    }

    const [neighborRow, neighborCol] = divisibleNeighbor;
    const neighborTile = nextBoard[neighborRow][neighborCol];
    const activeIsLarger = activeTile.value >= neighborTile.value;
    const largerTile = activeIsLarger ? activeTile : neighborTile;
    const smallerTile = activeIsLarger ? neighborTile : activeTile;
    const quotient = largerTile.value / smallerTile.value;

    points += largerTile.value;
    mergedCells.push([rowIndex, colIndex], [neighborRow, neighborCol]);

    if (activeIsLarger) {
      nextBoard[neighborRow][neighborCol] = null;

      if (quotient === 1) {
        nextBoard[rowIndex][colIndex] = null;
        break;
      }

      nextBoard[rowIndex][colIndex] = {
        ...activeTile,
        value: quotient,
      };
      continue;
    }

    nextBoard[rowIndex][colIndex] = null;

    if (quotient === 1) {
      nextBoard[neighborRow][neighborCol] = null;
      break;
    }

    nextBoard[neighborRow][neighborCol] = {
      ...neighborTile,
      value: quotient,
    };
    rowIndex = neighborRow;
    colIndex = neighborCol;
  }

  return {
    board: nextBoard,
    points,
    mergedCells,
  };
}

function boardHasEmptyCell(board) {
  return board.some((row) => row.some((cell) => !cell));
}

function boardHasAdjacentMerge(board) {
  return board.some((row, rowIndex) =>
    row.some((cell, colIndex) => {
      if (!cell) {
        return false;
      }

      return findNeighbors(rowIndex, colIndex).some(([neighborRow, neighborCol]) => {
        if (!isInsideBoard(neighborRow, neighborCol)) {
          return false;
        }

        return canMerge(cell, board[neighborRow][neighborCol]);
      });
    }),
  );
}

function isGameOverState(board) {
  return !boardHasEmptyCell(board) && !boardHasAdjacentMerge(board);
}

function hasImmediateMerge(board, tile, rowIndex, colIndex) {
  if (!tile || board[rowIndex][colIndex]) {
    return false;
  }

  return findNeighbors(rowIndex, colIndex).some(([neighborRow, neighborCol]) => {
    if (!isInsideBoard(neighborRow, neighborCol)) {
      return false;
    }

    return canMerge(tile, board[neighborRow][neighborCol]);
  });
}

function formatTimer(totalSeconds) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function updateProgress(score, previousLevel, previousTrashCount) {
  const nextLevel = 1 + Math.floor((score - START_SCORE) / 10);

  if (nextLevel <= previousLevel) {
    return {
      level: previousLevel,
      trashCount: previousTrashCount,
    };
  }

  const gainedLevels = nextLevel - previousLevel;

  return {
    level: nextLevel,
    trashCount: previousTrashCount + gainedLevels * 2,
  };
}

function App() {
  const [game, setGame] = useState(() => createGameState(getStoredBestScore()));
  const [showTour, setShowTour] = useState(true);
  const [tourStep, setTourStep] = useState(0);

  const activeTile = game.queue[0] ?? null;
  const selectedTile = game.selectedTileId === activeTile?.id ? activeTile : null;

  const hintCells = useMemo(() => {
    if (!game.hintEnabled || !activeTile || game.gameOver) {
      return [];
    }

    const cells = [];

    game.board.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (hasImmediateMerge(game.board, activeTile, rowIndex, colIndex)) {
          cells.push(`${rowIndex}-${colIndex}`);
        }
      });
    });

    return cells;
  }, [activeTile, game.board, game.gameOver, game.hintEnabled]);

  useEffect(() => {
    if (game.paused || game.gameOver || showTour) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setGame((current) => ({
        ...current,
        elapsedSeconds: current.elapsedSeconds + 1,
      }));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [game.gameOver, game.paused, showTour]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(BEST_SCORE_KEY, String(game.bestScore));
  }, [game.bestScore]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();

      if (key === "z") {
        event.preventDefault();
        handleUndo();
      }

      if (key === "r") {
        event.preventDefault();
        handleRestart();
      }

      if (key === "g") {
        event.preventDefault();
        setGame((current) => ({
          ...current,
          hintEnabled: !current.hintEnabled,
        }));
      }

      if (["1", "2", "3"].includes(key)) {
        event.preventDefault();
        setGame((current) => ({
          ...current,
          difficulty: Number(key),
        }));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const pushUndoSnapshot = (currentGame) => {
    const snapshot = buildSnapshot(currentGame);
    const nextUndoStack = [...currentGame.undoStack, snapshot].slice(-10);

    return nextUndoStack;
  };

  const applyResolvedMove = (moveBuilder) => {
    setGame((current) => {
      if (current.gameOver) {
        return current;
      }

      const nextState = moveBuilder(current);

      if (!nextState) {
        return current;
      }

      const bestScore = Math.max(current.bestScore, nextState.score);
      return {
        ...nextState,
        bestScore,
        gameOver: isGameOverState(nextState.board),
      };
    });
  };

  const handlePlaceActiveTile = (rowIndex, colIndex) => {
    applyResolvedMove((current) => {
      const currentActiveTile = current.queue[0];

      if (!currentActiveTile || current.selectedTileId !== currentActiveTile.id || current.board[rowIndex][colIndex]) {
        return null;
      }

      const boardWithTile = cloneBoard(current.board);
      boardWithTile[rowIndex][colIndex] = { ...currentActiveTile };

      const resolved = resolveBoard(boardWithTile, rowIndex, colIndex);
      const nextQueue = refillQueue(current.queue.slice(1), current.difficulty);
      const gainedPoints = Math.max(1, Math.floor(resolved.points / 4));
      const nextScore = current.score + gainedPoints;
      const progress = updateProgress(nextScore, current.level, current.trashCount);

      return {
        ...current,
        board: resolved.board,
        queue: nextQueue,
        keepTile: current.keepTile ? { ...current.keepTile } : null,
        selectedTileId: null,
        score: nextScore,
        level: progress.level,
        trashCount: progress.trashCount,
        undoStack: pushUndoSnapshot(current),
      };
    });
  };

  const handleKeep = () => {
    applyResolvedMove((current) => {
      const currentActiveTile = current.queue[0];

      if (!currentActiveTile || current.selectedTileId !== currentActiveTile.id) {
        return null;
      }

      if (!current.keepTile) {
        return {
          ...current,
          queue: refillQueue(current.queue.slice(1), current.difficulty),
          keepTile: { ...currentActiveTile },
          selectedTileId: null,
          undoStack: pushUndoSnapshot(current),
        };
      }

      return {
        ...current,
        queue: [{ ...current.keepTile }, ...current.queue.slice(1)],
        keepTile: { ...currentActiveTile },
        selectedTileId: null,
        undoStack: pushUndoSnapshot(current),
      };
    });
  };

  const handleReleaseKeep = () => {
    setGame((current) => {
      if (!current.keepTile || current.gameOver) {
        return current;
      }

      const active = current.queue[0];
      const rest = current.queue.slice(1);
      const swappedQueue = active
        ? [{ ...current.keepTile }, ...rest]
        : refillQueue([{ ...current.keepTile }, ...rest], current.difficulty);

      return {
        ...current,
        queue: swappedQueue,
        keepTile: active ? { ...active } : null,
        selectedTileId: null,
        undoStack: pushUndoSnapshot(current),
      };
    });
  };

  const handleTrash = () => {
    applyResolvedMove((current) => {
      if (!current.queue[0] || current.selectedTileId !== current.queue[0].id || current.trashCount <= 0) {
        return null;
      }

      return {
        ...current,
        queue: refillQueue(current.queue.slice(1), current.difficulty),
        trashCount: current.trashCount - 1,
        selectedTileId: null,
        undoStack: pushUndoSnapshot(current),
      };
    });
  };

  const handleUndo = () => {
    setGame((current) => {
      const previousSnapshot = current.undoStack.at(-1);

      if (!previousSnapshot) {
        return current;
      }

      const restored = restoreSnapshot(previousSnapshot);

      return {
        ...restored,
        undoStack: current.undoStack.slice(0, -1),
      };
    });
  };

  const handleRestart = () => {
    setGame((current) => createGameState(current.bestScore));
  };

  const handleTogglePause = () => {
    setGame((current) => ({
      ...current,
      paused: !current.paused,
    }));
  };

  const handleSelectActiveTile = (tileId) => {
    if (tileId !== activeTile?.id) {
      return;
    }

    setGame((current) => ({
      ...current,
      selectedTileId: tileId,
    }));
  };

  const closeTour = () => {
    setShowTour(false);
    setTourStep(0);
  };

  const tourSteps = [
    "Look at the first tile in the queue. That is the tile you play now.",
    "Put it in any empty box. If it touches the same number, both disappear.",
    "If one touching number can divide the other, the bigger number changes to the answer.",
    "Use KEEP to save one tile, TRASH to throw one away, and HINT to show smart spaces.",
  ];

  return (
    <main
      className="min-h-screen bg-[#ffd6d9] bg-cover bg-center bg-no-repeat text-[#4c213d]"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 py-4 sm:px-6 lg:px-8">
        <Header
          timerLabel={formatTimer(game.elapsedSeconds)}
          onPause={handleTogglePause}
          onHelp={() => setShowTour(true)}
        />

        <section className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center gap-4 lg:gap-5">
          <div className="text-center">
            <h1 className="game-title text-[2rem] leading-none sm:text-[3rem] lg:text-[3.3rem]">
              <span className="text-[#ffa000]">JUST</span>{" "}
              <span className="text-[#ff4f70]">DIVIDE</span>
            </h1>
            <p className="game-subtitle mt-2 text-[0.78rem] sm:text-[1rem] lg:text-[1.15rem]">
              DIVIDE WITH THE NUMBERS TO SOLVE THE ROWS AND COLUMNS.
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-8">
            <div className="order-2 flex w-full max-w-[760px] flex-col items-center gap-4 lg:order-1">
              <div className="flex w-full items-center justify-between gap-3">
                <ScoreBadge label={`LEVEL ${game.level}`} icon="star" background={scoreBadgeImage} />
                <ScoreBadge label={`SCORE ${game.score}`} icon="trophy" background={scoreBadgeImage} />
              </div>

              <GameBoard
                board={game.board}
                hintCells={hintCells}
                selectedTile={selectedTile}
                onDropToCell={handlePlaceActiveTile}
              />

              <ActionButtons
                hintEnabled={game.hintEnabled}
                onUndo={handleUndo}
                onRestart={handleRestart}
                onToggleHint={() =>
                  setGame((current) => ({
                    ...current,
                    hintEnabled: !current.hintEnabled,
                  }))
                }
              />
            </div>

            <SidePanel
              keepTile={game.keepTile}
              queue={game.queue}
              selectedTileId={game.selectedTileId}
              trashCount={game.trashCount}
              onSelectTile={handleSelectActiveTile}
              onReleaseKeep={handleReleaseKeep}
              onKeep={handleKeep}
              onTrash={handleTrash}
            />
          </div>

          {activeTile ? (
            <p className="rounded-full bg-white/70 px-4 py-2 text-center text-sm font-bold text-[#8c4264] shadow-sm">
              {selectedTile
                ? `Place ${selectedTile.value} on the grid, KEEP, or TRASH.`
                : `Select the top queue tile ${activeTile.value} to play.`}
            </p>
          ) : null}
        </section>
      </div>

      {(game.paused || game.gameOver || showTour) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#341129]/45 px-4">
          {game.paused && !game.gameOver && !showTour ? (
            <ModalCard title="Game Paused">
              <p className="text-center text-base text-[#774c62]">
                The timer is paused. Resume when you're ready to keep solving.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <ModalButton label="Resume" onClick={handleTogglePause} />
                <ModalButton
                  label="Tour"
                  onClick={() => {
                    setShowTour(true);
                    setGame((current) => ({ ...current, paused: false }));
                  }}
                  tone="soft"
                />
              </div>
            </ModalCard>
          ) : null}

          {game.gameOver && !showTour ? (
            <ModalCard title="Game Over">
              <p className="text-center text-lg font-bold text-[#774c62]">
                Final Score: {game.score}
              </p>
              <p className="mt-2 text-center text-base text-[#8f5b77]">
                Best Score: {game.bestScore}
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <ModalButton label="Play Again" onClick={handleRestart} />
                <ModalButton label="Tour" onClick={() => setShowTour(true)} tone="soft" />
              </div>
            </ModalCard>
          ) : null}

          {showTour ? (
            <ModalCard title="Quick Tour">
              <p className="text-center text-base leading-7 text-[#774c62]">{tourSteps[tourStep]}</p>
              <div className="mt-4 flex justify-center gap-2">
                {tourSteps.map((_, index) => (
                  <span
                    key={index}
                    className={`h-2.5 w-2.5 rounded-full ${
                      index === tourStep ? "bg-[#ff4f70]" : "bg-[#f3b6c3]"
                    }`}
                  />
                ))}
              </div>
              <div className="mt-5 flex justify-center gap-3">
                <ModalButton
                  label={tourStep === 0 ? "Close" : "Back"}
                  onClick={() => {
                    if (tourStep === 0) {
                      closeTour();
                      return;
                    }

                    setTourStep((current) => current - 1);
                  }}
                  tone="soft"
                />
                <ModalButton
                  label={tourStep === tourSteps.length - 1 ? "Start Game" : "Next"}
                  onClick={() => {
                    if (tourStep === tourSteps.length - 1) {
                      closeTour();
                      return;
                    }

                    setTourStep((current) => current + 1);
                  }}
                />
              </div>
            </ModalCard>
          ) : null}
        </div>
      )}
    </main>
  );
}

function ModalCard({ title, children }) {
  return (
    <div className="w-full max-w-[420px] rounded-[2rem] border-4 border-white/80 bg-[#fff7fa] p-6 shadow-[0_24px_60px_rgba(65,16,38,0.2)]">
      <h2 className="text-center text-3xl font-black text-[#4c213d]">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function ModalButton({ label, onClick, tone = "primary" }) {
  const buttonClass =
    tone === "primary"
      ? "bg-[linear-gradient(180deg,#ff6880_0%,#df2c4d_100%)] text-white shadow-[0_8px_0_rgba(163,29,62,0.32)]"
      : "bg-white text-[#8f4767] shadow-[0_8px_0_rgba(199,163,176,0.28)]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-5 py-3 font-black transition hover:-translate-y-0.5 ${buttonClass}`}
    >
      {label}
    </button>
  );
}

export default App;
