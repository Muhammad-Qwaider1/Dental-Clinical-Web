import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { PatientCard } from "@/components/shared/PatientCard";
import { TriageBadge, PatientStatusBadge } from "@/components/shared/StatusBadge";
import { getPatients } from "@/services/api";
import type { Patient, PatientStatus, TriageLevel } from "@/types";
import { Search, Filter, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_FILTERS: { label: string; value: PatientStatus | "all" }[] = [
  { label: "All",          value: "all"          },
  { label: "Unassigned",   value: "unassigned"   },
  { label: "Assigned",     value: "assigned"     },
  { label: "In Treatment", value: "in_treatment" },
  { label: "Completed",    value: "completed"    },
];

export default function PatientManagement() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filter, setFilter] = useState<PatientStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "table">("table");

  useEffect(() => { getPatients().then(setPatients); }, []);

  const filtered = patients.filter(p => {
    const matchStatus = filter === "all" || p.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.chiefComplaint.toLowerCase().includes(q) || (p.assignedStudentName ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Patient Management"
        subtitle="Intake, profile management, and assignment"
        actions={
          <button className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors">
            <UserPlus size={14} /> Register Patient
          </button>
        }
      />
      <div className="p-6 space-y-4 animate-fade-in-up">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search patients, complaints, students..."
              className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter size={14} className="text-muted-foreground" />
            {STATUS_FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                  filter === f.value
                    ? "bg-primary text-[#031716]"
                    : "border border-[hsl(var(--color-border))] text-muted-foreground hover:border-primary hover:text-primary",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)]">
                {["Patient", "Chief Complaint", "Triage", "Assigned To", "Clinic", "Status"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground text-sm">No patients found.</td></tr>
              )}
              {filtered.map(p => (
                <tr
                  key={p.id}
                  className={cn(
                    "border-b border-[hsl(var(--color-border)/0.4)] hover:bg-[hsl(var(--color-muted-bg)/0.08)] transition-colors",
                    p.triageLevel === "emergency" && "border-l-2 border-l-red-500",
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold flex-shrink-0">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.age}y · {p.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground/80 text-sm max-w-[200px]">
                    <p className="truncate italic">"{p.chiefComplaint}"</p>
                  </td>
                  <td className="px-4 py-3"><TriageBadge level={p.triageLevel} /></td>
                  <td className="px-4 py-3 text-foreground/80 text-sm">
                    {p.assignedStudentName ?? <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {p.assignedClinic ?? "—"}
                  </td>
                  <td className="px-4 py-3"><PatientStatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 text-xs text-muted-foreground border-t border-[hsl(var(--color-border))]">
            Showing {filtered.length} of {patients.length} patients
          </div>
        </div>
      </div>
    </div>
  );
}