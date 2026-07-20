import { useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { PatientStatusBadge } from "@/components/shared/StatusBadge";
import { MOCK_PATIENTS, MOCK_STUDENTS } from "@/lib/mock-data";
import type { Patient } from "@/types";
import { Clock, AlertTriangle, Send, ArrowLeftRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const IDLE_THRESHOLD_HOURS = 72;

export default function IdleCases() {
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);
  const [timeFilter, setTimeFilter] = useState<"72h" | "48h" | "all">("72h");

  const getIdleHours = (patient: Patient): number => {
    const idNum = parseInt(patient.id.replace(/\D/g, "")) || 1;
    return (idNum % 3 + 1) * 36;
  };

  const handleSendReminder = (patientId: string) => {
    setNotifiedIds(prev => [...prev, patientId]);
  };

  const filteredPatients = patients.filter(p => {
    if (p.status !== "assigned") return false;
    const hours = getIdleHours(p);
    if (timeFilter === "72h") return hours >= 72;
    if (timeFilter === "48h") return hours >= 48 && hours < 72;
    return true;
  });

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader 
        title="Idle & Delayed Cases" 
        subtitle="Monitor assigned cases pending treatment start over 72 hours" 
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Banner Alert Header */}
        <div className="rounded-xl border border-red-500/30 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg text-red-500">
              <ShieldAlert size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-red-500">Attention Required: Overdue Clinical Intake</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Cases listed below have been in <span className="text-red-400 font-semibold">Assigned</span> status without clinical procedures initiated by students.
              </p>
            </div>
          </div>

          {/* Time Filter Controls */}
          <div className="flex items-center gap-1.5 bg-card/80 p-1 rounded-lg border border-[hsl(var(--color-border))]">
            <button
              onClick={() => setTimeFilter("72h")}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
                timeFilter === "72h" ? "bg-red-400 text-[#031716]" : "text-muted-foreground hover:text-foreground"
              )}
            >
              &gt; 72 Hours
            </button>
            <button
              onClick={() => setTimeFilter("48h")}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
                timeFilter === "48h" ? "bg-amber-500/10 text-amber-400" : "text-muted-foreground hover:text-foreground"
              )}
            >
              &gt; 48 Hours
            </button>
            <button
              onClick={() => setTimeFilter("all")}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
                timeFilter === "all" ? "bg-green-500/10 text-green-400" : "text-muted-foreground hover:text-foreground"
              )}
            >
              All Assigned
            </button>
          </div>
        </div>

        {/* Patients Queue / Table */}
        {filteredPatients.length === 0 ? (
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center text-muted-foreground text-sm space-y-2">
            <CheckCircle2 size={32} className="mx-auto text-primary" />
            <p className="font-semibold text-foreground">No Idle Cases Found</p>
            <p className="text-xs">All assigned patients are being actively treated within the standard timeframe.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)]">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary">Patient Details</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary">Assigned Student</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary">Idle Duration</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary">Alert Level</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary">Coordinator Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map(p => {
                  const idleHours = getIdleHours(p);
                  const isCritical = idleHours >= 72;
                  const isNotified = notifiedIds.includes(p.id);

                  return (
                    <tr key={p.id} className="border-b border-[hsl(var(--color-border)/0.4)] hover:bg-[hsl(var(--color-muted-bg)/0.08)] transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{p.full_name || "Unknown Patient"}</p>
                        <p className="text-xs text-muted-foreground italic truncate max-w-[200px]">"{p.chiefComplaint}"</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground/90">
                        {p.assignedStudentName || "Assigned Student"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                          <Clock size={13} className={isCritical ? "text-red-400" : "text-amber-400"} />
                          {idleHours} Hours
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                            <AlertTriangle size={11} /> Critical (&gt;72h)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Warning (&gt;48h)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSendReminder(p.id)}
                            disabled={isNotified}
                            className={cn(
                              "flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border transition-all",
                              isNotified
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 cursor-default"
                                : "border-amber-500/30 text-amber-400 bg-amber-500/10 hover:bg-amber-500/20"
                            )}
                          >
                            {isNotified ? (
                              <> <CheckCircle2 size={12} /> Reminder Sent </>
                            ) : (
                              <> <Send size={12} /> Notify Student </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}