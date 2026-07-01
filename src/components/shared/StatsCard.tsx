import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  delta?: number;
  deltaLabel?: string;
  unit?: string;
  accent?: boolean;
  className?: string;
  progress?: number; // 0-100
}

export function StatsCard({
  label,
  value,
  icon: Icon,
  delta,
  deltaLabel,
  unit,
  accent,
  className,
  progress,
}: StatsCardProps) {
  const isPositive = delta !== undefined && delta >= 0;

  return (
    <div className={cn(
      "relative rounded-xl border bg-card p-5 flex flex-col gap-3 overflow-hidden",
      "transition-all duration-200 hover:shadow-card hover:-translate-y-0.5",
      "border-[hsl(var(--color-border))]",
      accent && "border-[hsl(var(--color-primary)/0.45)]",
      className,
    )}>
      {/* Background glow for accent cards */}
      {accent && (
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[hsl(var(--color-primary)/0.07)]" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        <span className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0",
          accent
            ? "bg-[hsl(var(--color-primary)/0.18)] text-primary"
            : "bg-[hsl(var(--color-muted-bg)/0.2)] text-[#6BA3BE]",
        )}>
          <Icon size={18} />
        </span>
      </div>

      {/* Value */}
      <div className="flex items-end gap-1.5">
        <span className={cn(
          "text-3xl font-bold leading-none tracking-tight",
          accent ? "text-primary" : "text-[#6BA3BE]",
        )}>
          {value}
        </span>
        {unit && (
          <span className="mb-0.5 text-sm text-muted-foreground">{unit}</span>
        )}
      </div>

      {/* Delta / Progress */}
      {progress !== undefined && (
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[hsl(var(--color-muted-bg)/0.2)]">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                progress >= 90
                  ? "bg-[#6BA3BE]"
                  : "bg-[#0C969C]",
              )}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          {deltaLabel && (
            <p className="text-xs text-muted-foreground">{deltaLabel}</p>
          )}
        </div>
      )}

      {delta !== undefined && progress === undefined && (
        <div className={cn(
          "flex items-center gap-1 text-xs font-medium",
          isPositive ? "text-[#0C969C]" : "text-red-400",
        )}>
          {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          <span>{isPositive ? "+" : ""}{delta}%</span>
          {deltaLabel && <span className="text-muted-foreground font-normal">{deltaLabel}</span>}
        </div>
      )}
    </div>
  );
}