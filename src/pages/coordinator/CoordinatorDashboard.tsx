import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import { PatientCard } from "@/components/shared/PatientCard";
import { getCoordinatorStats, getUnassignedPatients } from "@/services/api";
import type { Patient } from "@/types";
import { Users, AlertTriangle, Activity, CheckCircle, Clock, UserPlus } from "lucide-react";
import { MOCK_PATIENT_FLOW } from "@/lib/mock-data";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function CoordinatorDashboard() {
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getCoordinatorStats>> | null>(null);
  const [unassigned, setUnassigned] = useState<Patient[]>([]);

  useEffect(() => {
    getCoordinatorStats().then(setStats);
    getUnassignedPatients().then(p => setUnassigned(p.slice(0, 4)));
  }, []);

  return (
    <div className="flex flex-col">
      <AppHeader title="Coordinator Dashboard" subtitle="Patient intake, routing, and case flow" />
      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatsCard label="Total Patients"  value={stats?.totalPatients ?? "—"} icon={Users} accent className="col-span-2 sm:col-span-1" />
          <StatsCard label="Unassigned"      value={stats?.unassigned ?? "—"}    icon={UserPlus} />
          <StatsCard label="In Treatment"    value={stats?.inTreatment ?? "—"}   icon={Activity} />
          <StatsCard label="Completed"       value={stats?.completed ?? "—"}     icon={CheckCircle} />
          <StatsCard label="Emergencies"     value={stats?.emergency ?? "—"}     icon={AlertTriangle} />
          <StatsCard label="Avg Wait (days)" value={stats?.avgWaitDays ?? "—"}   icon={Clock} delta={-8} deltaLabel="vs last week" />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Unassigned patients queue */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">Unassigned Patients</h2>
              <a href="/coordinator/patients" className="text-xs text-primary hover:underline">View all</a>
            </div>
            {unassigned.length === 0 ? (
              <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-10 text-center">
                <p className="text-sm text-muted-foreground">No unassigned patients</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {unassigned.map(p => (
                  <PatientCard key={p.id} patient={p} actionLabel="Assign Patient" onAction={() => {}} />
                ))}
              </div>
            )}
          </div>

          {/* Daily flow chart */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <h2 className="text-base font-semibold text-[#6BA3BE] mb-4">Daily Patient Flow</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MOCK_PATIENT_FLOW} barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(203 42% 27% / 0.3)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#274D60", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#274D60", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#032F30", border: "1px solid #274D60", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "#6BA3BE" }}
                  itemStyle={{ color: "#0C969C" }}
                />
                <Bar dataKey="value" fill="#0C969C" radius={[4, 4, 0, 0]} name="Patients" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}