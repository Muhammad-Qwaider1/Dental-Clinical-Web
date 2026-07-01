import { FileX2, ImageIcon, Calendar, User, Building2, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClinicalCase } from "@/types";
import { CaseStatusBadge } from "./StatusBadge";

interface CaseCardProps {
  case_: ClinicalCase;
  onClick?: () => void;
  compact?: boolean;
}

export function CaseCard({ case_: c, onClick, compact }: CaseCardProps) {
  const isPending = c.status === "pending_review";

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative rounded-xl border bg-card transition-all duration-200",
        "hover:shadow-card hover:-translate-y-0.5 cursor-pointer",
        "border-[hsl(var(--color-border))]",
        isPending && "border-l-[3px] border-l-primary",
        compact ? "p-3" : "p-4",
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-muted-foreground mb-0.5">{c.id.toUpperCase()}</p>
          <h4 className={cn("font-semibold text-foreground truncate", compact ? "text-sm" : "text-base")}>
            {c.patientName}
          </h4>
        </div>
        <CaseStatusBadge status={c.status} />
      </div>

      {/* Procedure tag */}
      <div className="mb-3">
        <span className="inline-block rounded-md bg-[hsl(var(--color-muted-bg)/0.2)] px-2 py-0.5 text-xs font-medium text-[#0C969C]">
          {c.procedure}
        </span>
        {c.subject && (
          <span className="ml-1.5 text-xs text-muted-foreground">{c.subject}</span>
        )}
      </div>

      {/* Meta */}
      {!compact && (
        <div className="space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <User size={11} className="text-[#274D60]" />
            <span>Student: <span className="text-foreground/80">{c.studentName}</span></span>
          </div>
          {c.clinicRoom && (
            <div className="flex items-center gap-1.5">
              <Building2 size={11} className="text-[#274D60]" />
              <span>Room: <span className="text-foreground/80">{c.clinicRoom}</span></span>
            </div>
          )}
          {c.scheduledDate && (
            <div className="flex items-center gap-1.5">
              <Calendar size={11} className="text-[#274D60]" />
              <span>{c.scheduledDate}</span>
            </div>
          )}
        </div>
      )}

      {/* Attachments + action */}
      {!compact && (
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={cn("flex items-center gap-1 text-xs", c.xrayUploaded ? "text-[#0C969C]" : "text-[#274D60]")}>
              <FileX2 size={12} />
              X-Ray
            </span>
            <span className={cn("flex items-center gap-1 text-xs", c.photosUploaded ? "text-[#0C969C]" : "text-[#274D60]")}>
              <ImageIcon size={12} />
              Photos
            </span>
          </div>
          <ExternalLink size={13} className="text-[#274D60] hover:text-[#0C969C] transition-colors" />
        </div>
      )}
    </div>
  );
}