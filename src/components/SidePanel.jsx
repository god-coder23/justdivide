import Tile from "./Tile";

function SidePanel({
  keepTile,
  queue,
  selectedTileId,
  trashCount,
  onSelectTile,
  onReleaseKeep,
  onKeep,
  onTrash,
}) {
  return (
    <aside className="order-1 flex w-full max-w-[260px] justify-center lg:order-2">
      <div className="flex w-full flex-col gap-4 rounded-[2rem] border-[6px] border-white/80 bg-white/70 p-4 shadow-[0_16px_35px_rgba(192,83,128,0.18)] backdrop-blur-[1px]">
        <PanelTitle label="KEEP" tone="green" />
        <button
          type="button"
          onClick={onReleaseKeep}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            onKeep();
          }}
          className={`mx-auto w-[108px] rounded-[1.5rem] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#28c38a]/30 ${
            keepTile ? "ring-4 ring-[#8ce8b5] shadow-[0_0_0_8px_rgba(140,232,181,0.18)]" : ""
          }`}
        >
          <Tile tile={keepTile} emptyLabel={keepTile ? "" : "SAVE"} />
        </button>

        <div className="border-t-4 border-dashed border-[#f8aab7] pt-3">
          <PanelTitle label="QUEUE" tone="purple" />
          <div className="mt-3 flex flex-col items-center gap-3">
            {queue.map((tile, index) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => onSelectTile(tile.id)}
                draggable={index === 0}
                onDragStart={() => onSelectTile(tile.id)}
                className={`w-[108px] rounded-[1.5rem] transition-transform ${
                  selectedTileId === tile.id
                    ? "scale-105 ring-4 ring-[#fff4a8] shadow-[0_0_0_8px_rgba(255,244,168,0.24)]"
                    : index === 0
                      ? "cursor-grab hover:-translate-y-1"
                      : "opacity-85"
                }`}
              >
                <Tile tile={tile} />
              </button>
            ))}
          </div>
        </div>

        <div className="border-t-4 border-dashed border-[#f8aab7] pt-3">
          <PanelTitle label="TRASH" tone="red" />
          <button
            type="button"
            onClick={onTrash}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              onTrash();
            }}
            className="mt-3 w-full overflow-hidden rounded-[1.2rem] border-[3px] border-white bg-[linear-gradient(180deg,#ff5d6d_0%,#cf2036_100%)] px-4 py-3 text-white shadow-[0_8px_0_rgba(151,20,42,0.35)] transition hover:brightness-105"
          >
            <span className="flex items-center justify-center gap-3 text-[1.9rem] font-black leading-none">
              <span aria-hidden="true">🗑</span>
              <span>x{trashCount}</span>
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}

function PanelTitle({ label, tone }) {
  const colors = {
    green: "text-[#17a663]",
    purple: "text-[#6427d4]",
    red: "text-[#e53144]",
  };

  return <h2 className={`text-center text-[1.5rem] font-black leading-none sm:text-[1.7rem] ${colors[tone]}`}>{label}</h2>;
}

export default SidePanel;
