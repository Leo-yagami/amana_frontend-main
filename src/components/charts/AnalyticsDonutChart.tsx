import { Chart as ChartJS, ArcElement, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import { cn } from "@/lib/utils";

ChartJS.register(ArcElement, Tooltip);

export type DonutItem = {
  label: string;
  value: number;
  color: string;
};

type Props = {
  items: DonutItem[];
  height?: number | string;
  size?: number;
  className?: string;
  legendClassName?: string;
};

export default function AnalyticsDonutChart({
  items,
  height,
  size = 100,
  className,
  legendClassName,
}: Props) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  const data = {
    labels: items.map((i) => i.label),
    datasets: [
      {
        data: items.map((i) => i.value),
        backgroundColor: items.map((i) => i.color),
        borderWidth: 0,
        cutout: "70%",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#053D35",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 12,
        cornerRadius: 10,
      },
    },
  };

  return (
    <div
      className={cn("flex flex-col gap-2 min-h-0 w-full flex-1", className)}
      style={height ? { height } : undefined}
    >
      {/* Donut Canvas */}
      <div className="flex items-center justify-center shrink-0">
        <div style={{ width: size, height: size }} className="relative flex items-center justify-center">
          <Doughnut data={data} options={options} />
        </div>
      </div>

      {/* Legend / Breakdown — scrollable container */}
      <div
        className={cn(
          "flex-1 min-h-0 overflow-y-auto px-1 pr-2 space-y-0.5 scrollbar-thin",
          legendClassName
        )}
        data-lenis-prevent
      >
        {items.map((item) => {
          const percent = total ? Math.round((item.value / total) * 100) : 0;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between text-xs py-0.5 px-1.5 rounded [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/40 transition-colors duration-150"
            >
              {/* Left: dot + label */}
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-foreground/90 truncate font-medium text-xs" title={item.label}>
                  {item.label}
                </span>
              </div>

              {/* Right: percentage */}
              <span className="text-muted-foreground font-mono font-medium shrink-0 tabular-nums text-xs">
                {percent}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
