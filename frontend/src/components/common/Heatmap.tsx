type HeatmapProps = {
  start?: Date;
  end?: Date;
  variant?: "month" | "year";
  color?: string;
  data?: { date: Date | string; total: number }[];
};

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function OykHeatmap({ start, end, variant = "month", color = "accent", data = [] }: HeatmapProps) {
  const today = new Date();
  const firstDay = start ?? new Date(today.getFullYear(), variant === "year" ? 0 : today.getMonth(), 1);
  const lastDay = end ?? new Date(firstDay.getFullYear(), variant === "year" ? 12 : firstDay.getMonth() + 1, 0);
  const totals = new Map<string, number>();

  for (const entry of data) {
    const date = new Date(entry.date);
    if (Number.isNaN(date.getTime()) || !Number.isFinite(entry.total)) continue;
    const key = date.toISOString().slice(0, 10);
    totals.set(key, (totals.get(key) ?? 0) + entry.total);
  }

  const days: { key: string; total: number }[] = [];
  const day = new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate());
  const last = new Date(lastDay.getFullYear(), lastDay.getMonth(), lastDay.getDate());
  while (day <= last) {
    const key = dateKey(day);
    days.push({ key, total: totals.get(key) ?? 0 });
    day.setDate(day.getDate() + 1);
  }

  const values = days.map(({ total }) => total).filter((total) => total > 0);
  const min = Math.min(...values);
  const max = Math.max(...values);

  return (
    <div className="oyk-heatmap">
      {days.map(({ key, total }, index) => {
        const level = total <= 0 ? 0 : min === max ? 4 : Math.floor(((total - min) / (max - min)) * 3) + 1;
        return (
          <div
            key={key}
            className="oyk-heatmap-day"
            title={`${total} actions on ${key}`}
            style={{
              backgroundColor: `color-mix(in srgb, ${level === 0 ? "var(--oyk-card-fg-muted) 10%" : `var(--oyk-c-${color}) ${level * 20}%`}, transparent)`,
              ...(index === 0 ? { gridColumnStart: firstDay.getDay() + 1 } : {}),
            }}
          />
        );
      })}
    </div>
  );
}
