const SKELETON_PATTERN: Array<{ align: "left" | "right"; width: number }> = [
  { align: "right", width: 260 },
  { align: "left", width: 180 },
  { align: "right", width: 320 },
  { align: "left", width: 140 },
  { align: "right", width: 280 },
];

export default function ChatMessagesSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-1">
      {SKELETON_PATTERN.map((item, i) => (
        <div
          key={i}
          className={`flex ${item.align === "right" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`flex flex-col gap-1.5 ${item.align === "right" ? "items-end" : "items-start"}`}
          >
            {/* Sender label */}
            <div className="w-8 h-2 rounded-full bg-slate-200 animate-pulse" />
            {/* Bubble */}
            <div
              className="h-9 rounded-lg animate-pulse"
              style={{
                width: item.width,
                background:
                  item.align === "right"
                    ? "color-mix(in srgb, var(--primary) 20%, transparent)"
                    : "#f1f5f9",
                animationDelay: `${i * 80}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
