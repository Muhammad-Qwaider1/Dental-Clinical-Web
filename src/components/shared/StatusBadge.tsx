import { cn } from "@/lib/utils";
import type { CaseStatus, TriageLevel, PatientStatus, CompetencyLevel } from "@/types";

type BadgeVariant = "success" | "pending" | "warning" | "muted" | "critical" | "info";

interface StatusBadgeProps {
  variant?: BadgeVariant;
  label: string;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  success:  "bg-[hsl(183_87%_33%/0.18)] text-[#0C969C] border border-[hsl(183_87%_33%/0.4)]",
  pending:  "bg-[hsl(203_36%_58%/0.18)] text-[#6BA3BE] border border-[hsl(203_36%_58%/0.4)]",
  warning:  "bg-[hsl(38_92%_50%/0.15)] text-amber-400 border border-[hsl(38_92%_50%/0.3)]",
  critical: "bg-[hsl(0_72%_51%/0.15)] text-red-400 border border-[hsl(0_72%_51%/0.3)]",
  muted:    "bg-[hsl(203_42%_27%/0.3)] text-[#274D60] border border-[#274D60]",
  info:     "bg-[hsl(182_84%_24%/0.25)] text-[#6BA3BE] border border-[hsl(182_84%_24%/0.5)]",
};

export function StatusBadge({ variant = "muted", label, dot, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold select-none",
      variantStyles[variant],
      className,
    )}>
      {dot && (
        <span className={cn(
          "inline-block h-1.5 w-1.5 rounded-full",
          variant === "success" ? "bg-[#0C969C]" :
          variant === "pending" ? "bg-[#6BA3BE]" :
          variant === "warning" ? "bg-amber-400" :
          variant === "critical" ? "bg-red-400" :
          variant === "info" ? "bg-[#6BA3BE]" : "bg-[#274D60]",
        )} />
      )}
      {label}
    </span>
  );
}

// ── Domain helpers ─────────────────────────────────────────────────────────────

export function CaseStatusBadge({ status }: { status: CaseStatus }) {
  const map: Record<CaseStatus, { variant: BadgeVariant; label: string }> = {
    pending_review: { variant: "pending", label: "Pending Review" },
    approved:       { variant: "success", label: "Approved" },
    rejected:       { variant: "critical", label: "Rejected" },
    in_progress:    { variant: "info",    label: "In Progress" },
    completed:      { variant: "success", label: "Completed" },
    reassigned:     { variant: "warning", label: "Reassigned" },
  };
  const { variant, label } = map[status];
  return <StatusBadge variant={variant} label={label} dot />;
}

export function TriageBadge({ level }: { level: TriageLevel }) {
  const map: Record<TriageLevel, { variant: BadgeVariant; label: string }> = {
    routine:   { variant: "muted",    label: "Routine" },
    urgent:    { variant: "warning",  label: "Urgent" },
    emergency: { variant: "critical", label: "Emergency" },
  };
  const { variant, label } = map[level];
  return <StatusBadge variant={variant} label={label} dot />;
}

export function PatientStatusBadge({ status }: { status: PatientStatus }) {
  const map: Record<PatientStatus, { variant: BadgeVariant; label: string }> = {
    unassigned:   { variant: "warning",  label: "Unassigned" },
    assigned:     { variant: "pending",  label: "Assigned" },
    in_treatment: { variant: "info",     label: "In Treatment" },
    completed:    { variant: "success",  label: "Completed" },
    follow_up:    { variant: "pending",  label: "Follow-up" },
  };
  const { variant, label } = map[status];
  return <StatusBadge variant={variant} label={label} dot />;
}

export function CompetencyBadge({ level }: { level: CompetencyLevel }) {
  const map: Record<CompetencyLevel, { variant: BadgeVariant; label: string }> = {
    beginner:     { variant: "muted",    label: "Beginner" },
    intermediate: { variant: "pending",  label: "Intermediate" },
    advanced:     { variant: "info",     label: "Advanced" },
    competent:    { variant: "success",  label: "Competent" },
  };
  const { variant, label } = map[level];
  return <StatusBadge variant={variant} label={label} />;
}