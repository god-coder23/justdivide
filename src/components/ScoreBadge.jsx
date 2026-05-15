function ScoreBadge({ label, icon, background }) {
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-[2rem] sm:text-[2.2rem]" aria-hidden="true">
        {icon === "star" ? "⭐" : "🏆"}
      </span>
      <div
        className="relative flex min-h-[78px] min-w-[205px] items-center justify-center bg-contain bg-center bg-no-repeat px-5 py-4 sm:min-w-[230px] sm:px-6"
        style={{ backgroundImage: `url(${background})` }}
      >
        <span className="score-label text-center text-[1.25rem] leading-none text-white sm:text-[1.5rem] lg:text-[1.65rem]">
          {label}
        </span>
      </div>
    </div>
  );
}

export default ScoreBadge;
