function ActionButtons({ hintEnabled, onUndo, onRestart, onToggleHint }) {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      <ActionButton label="UNDO" helper="GO BACK" shortcut="Z" color="purple" icon="↩" onClick={onUndo} />
      <ActionButton label="RESTART" helper="START OVER" shortcut="R" color="blue" icon="↻" onClick={onRestart} />
      <HintButton enabled={hintEnabled} onToggle={onToggleHint} />
    </div>
  );
}

function ActionButton({ label, helper, shortcut, color, icon, onClick }) {
  const colors = {
    purple:
      "bg-[linear-gradient(180deg,#9b63ff_0%,#6523db_100%)] shadow-[0_8px_0_rgba(88,24,192,0.38)]",
    blue:
      "bg-[linear-gradient(180deg,#4caeff_0%,#0d63dc_100%)] shadow-[0_8px_0_rgba(18,69,180,0.36)]",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-3 rounded-[1.6rem] border-4 border-white/80 px-6 py-4 text-white transition hover:-translate-y-0.5 ${colors[color]}`}
    >
      <span className="text-[2.2rem]" aria-hidden="true">
        {icon}
      </span>
      <span className="score-label text-center text-[1.1rem] leading-tight sm:text-[1.3rem]">
        {label}
        <br />
        <span className="text-[0.78rem] sm:text-[0.88rem]">{helper}</span>
        <br />
        <span className="text-[0.7rem] sm:text-[0.78rem]">({shortcut})</span>
      </span>
    </button>
  );
}

function HintButton({ enabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center justify-between gap-4 rounded-[1.6rem] border-4 border-white/80 bg-[linear-gradient(180deg,#2fe56b_0%,#0aaf3e_100%)] px-5 py-4 text-white shadow-[0_8px_0_rgba(6,122,44,0.35)] transition hover:-translate-y-0.5"
    >
      <span className="text-[2.4rem]" aria-hidden="true">
        💡
      </span>
      <span className="score-label text-left text-[1.05rem] leading-tight sm:text-[1.2rem]">
        HINT
        <br />
        <span className="text-[0.78rem] sm:text-[0.88rem]">SHOW HELP</span>
        <br />
        <span className="text-[0.7rem] sm:text-[0.78rem]">(G)</span>
      </span>
      <span
        className={`relative inline-flex h-11 w-20 rounded-full border-4 border-white/80 transition ${
          enabled ? "bg-[#1ac85a]" : "bg-[#93d6a8]"
        }`}
      >
        <span
          className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition ${
            enabled ? "right-1" : "left-1"
          }`}
        />
        <span className="m-auto text-sm font-black tracking-wide">{enabled ? "ON" : "OFF"}</span>
      </span>
    </button>
  );
}

export default ActionButtons;
