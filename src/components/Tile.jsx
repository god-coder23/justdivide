import { tileSkins } from "../data/gameData";

function Tile({ tile, isBoardCell = false, emptyLabel = "" }) {
  const tileSkin = tile ? tileSkins[tile.skin] : tileSkins.empty;

  return (
    <div className="relative overflow-hidden rounded-[1.2rem]">
      <img
        src={tileSkin.image}
        alt=""
        className={`block w-full ${isBoardCell ? "opacity-100" : "opacity-95"}`}
      />
      {tileSkin.overlayClass ? (
        <div className={`absolute inset-[7%] rounded-[0.95rem] ${tileSkin.overlayClass}`} />
      ) : null}
      {tile ? (
        <span
          className={`absolute inset-0 flex items-center justify-center text-center text-[2.8rem] font-black leading-none drop-shadow-[0_2px_0_rgba(255,255,255,0.3)] sm:text-[3.2rem] ${tileSkin.textClass}`}
        >
          {tile.value}
        </span>
      ) : emptyLabel ? (
        <span className="absolute inset-0 flex items-center justify-center text-center text-[0.78rem] font-black tracking-[0.22em] text-white/75 sm:text-[0.86rem]">
          {emptyLabel}
        </span>
      ) : null}
    </div>
  );
}

export default Tile;
