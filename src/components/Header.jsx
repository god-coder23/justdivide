function Header({ timerLabel, onPause, onHelp }) {
  return (
    <header className="mb-4 flex items-center justify-between">
      <RoundIconButton icon="II" onClick={onPause} />
      <div className="hidden rounded-full border-4 border-white bg-white/85 px-6 py-3 shadow-sm sm:flex sm:items-center sm:gap-4">
        <span className="text-3xl" aria-hidden="true">
          ⏳
        </span>
        <span className="text-2xl font-black tracking-wide text-[#4b1d31]">
          {timerLabel}
        </span>
      </div>
      <RoundIconButton icon="?" color="green" onClick={onHelp} />
    </header>
  );
}

function RoundIconButton({ icon, color = "purple", onClick }) {
  const colorClass =
    color === "green"
      ? "bg-[linear-gradient(180deg,#1fd96c_0%,#05b749_100%)] shadow-[0_10px_18px_rgba(5,183,73,0.25)]"
      : "bg-[linear-gradient(180deg,#9b63ff_0%,#6e26dc_100%)] shadow-[0_10px_18px_rgba(110,38,220,0.28)]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/80 text-[2rem] font-black text-white ${colorClass}`}
    >
      {icon}
    </button>
  );
}

export default Header;
