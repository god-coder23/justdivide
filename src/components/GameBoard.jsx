import catImage from "../assets/Cat.png";
import Tile from "./Tile";

function GameBoard({ board, hintCells, selectedTile, onDropToCell }) {
  return (
    <div className="relative w-full rounded-[2rem] border-[10px] border-white/80 bg-[#0b8ea1] p-4 shadow-[0_20px_0_rgba(0,101,113,0.18)] sm:p-6">
      <img
        src={catImage}
        alt="Cute cat decoration"
        className="pointer-events-none absolute left-1/2 top-0 w-[220px] -translate-x-1/2 -translate-y-[68%] sm:w-[320px] lg:w-[370px]"
      />

      <div className="grid grid-cols-4 gap-3 sm:gap-4">
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <button
              key={`${rowIndex}-${colIndex}`}
              type="button"
              onClick={() => onDropToCell(rowIndex, colIndex)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                onDropToCell(rowIndex, colIndex);
              }}
              className={`relative aspect-square rounded-[1.2rem] focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80 ${
                hintCells.includes(`${rowIndex}-${colIndex}`) && !cell
                  ? "scale-[1.01] ring-4 ring-[#fff2b2] ring-offset-2 ring-offset-[#0b8ea1] shadow-[0_0_0_6px_rgba(255,242,178,0.18)]"
                  : ""
              }`}
            >
              <Tile tile={cell} isBoardCell />
              {!cell && selectedTile ? (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-xs font-black tracking-[0.2em] text-white/70">
                  DROP
                </span>
              ) : null}
            </button>
          )),
        )}
      </div>
    </div>
  );
}

export default GameBoard;
