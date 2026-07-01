import { User, Phone, Building2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Patient } from "@/types";
import { TriageBadge, PatientStatusBadge } from "./StatusBadge";

interface PatientCardProps {
  patient: Patient;
  onClick?: () => void;
  compact?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

export function PatientCard({ patient: p, onClick, compact, actionLabel, onAction }: PatientCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-xl border bg-card transition-all duration-200",
        "hover:shadow-card hover:-translate-y-0.5",
        onClick && "cursor-pointer",
        "border-[hsl(var(--color-border))]",
        p.triageLevel === "emergency" && "border-l-[3px] border-l-red-500",
        p.triageLevel === "urgent" && "border-l-[3px] border-l-amber-400",
        compact ? "p-3" : "p-4",
      )}
    >
      {/* Avatar + name row */}
      <div className="flex items-start gap-3 mb-2.5">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[hsl(var(--color-muted-bg)/0.25)] text-[#6BA3BE]">
          <User size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className={cn("font-semibold text-foreground truncate", compact ? "text-sm" : "text-base")}>
              {p.name}
            </h4>
            <TriageBadge level={p.triageLevel} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {p.age}y · {p.gender === "male" ? "Male" : "Female"} · {p.id.toUpperCase()}
          </p>
        </div>
        <PatientStatusBadge status={p.status} />
      </div>

      {/* Chief complaint */}
      <p className={cn(
        "text-sm text-foreground/80 italic mb-3 line-clamp-2",
        compact && "line-clamp-1 text-xs",
      )}>
        "{p.chiefComplaint}"
      </p>

      {!compact && (
        <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1.5">
            <Phone size={11} className="text-[#274D60]" />
            <span>{p.phone}</span>
          </div>
          {p.assignedStudentName && (
            <div className="flex items-center gap-1.5">
              <User size={11} className="text-[#274D60]" />
              <span>Student: <span className="text-foreground/80">{p.assignedStudentName}</span></span>
            </div>
          )}
          {p.assignedClinic && (
            <div className="flex items-center gap-1.5">
              <Building2 size={11} className="text-[#274D60]" />
              <span>{p.assignedClinic}</span>
            </div>
          )}
        </div>
      )}

      {onAction && actionLabel && (
        <button
          onClick={e => { e.stopPropagation(); onAction(); }}
          className="flex items-center gap-1.5 rounded-lg bg-[hsl(var(--color-primary)/0.15)] px-3 py-1.5 text-xs font-semibold text-primary hover:bg-[hsl(var(--color-primary)/0.25)] transition-colors w-full justify-center"
        >
          {actionLabel}
          <ArrowRight size={12} />
        </button>
      )}
    </div>
  );
}