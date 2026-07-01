import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import { getAdminStats, getClinics, getSubjects } from "@/services/api";
import type { Clinic, AcademicSubject } from "@/types";
import { Users, Building2, BookOpen, Activity, AlertTriangle, GraduationCap } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MOCK_LOGS } from "@/lib/mock-data";

export default function AdminDashboard() {
  const [stats, setStats] = useState<Awaited<ReturnType<typeof getAdminStats>> | null>(null);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [subjects, setSubjects] = useState<AcademicSubject[]>([]);

  useEffect(() => {
    getAdminStats().then(setStats);
    getClinics().then(c => setClinics(c.slice(0, 5)));
    getSubjects().then(s => setSubjects(s.slice(0, 5)));
  }, []);

  const recentLogs = MOCK_LOGS.slice(0, 6);

  return (
    <div className="flex flex-col">
      <AppHeader title="Admin Dashboard" subtitle="System overview and management" />
      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          <StatsCard label="Total Users"    value={stats?.totalUsers ?? "—"}    icon={Users} accent />
          <StatsCard label="Students"       value={stats?.totalStudents ?? "—"} icon={GraduationCap} />
          <StatsCard label="Active Clinics" value={stats?.activeClinics ?? "—"} icon={Building2} />
          <StatsCard label="Subjects"       value={stats?.totalSubjects ?? "—"} icon={BookOpen} />
          <StatsCard label="Patients"       value={stats?.totalPatients ?? "—"} icon={Activity} />
          <StatsCard label="System Alerts"  value={stats?.systemAlerts ?? "—"}  icon={AlertTriangle} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Clinics */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">Clinic Overview</h2>
              <a href="/admin/clinics" className="text-xs text-primary hover:underline">Manage</a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {clinics.map((c, i) => (
                <div key={c.id} className={`px-4 py-3 flex items-center justify-between ${i !== 0 ? "border-t border-[hsl(var(--color-border)/0.4)]" : ""}`}>
                  <div>
                    <p className="text-sm font-medium text-foreground">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.activeChairs}/{c.chairs} chairs active</p>
                  </div>
                  <StatusBadge
                    variant={c.status === "active" ? "success" : c.status === "maintenance" ? "warning" : "muted"}
                    label={c.status}
                    dot
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Subjects */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">Academic Subjects</h2>
              <a href="/admin/academic" className="text-xs text-primary hover:underline">Manage</a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {subjects.map((s, i) => (
                <div key={s.id} className={`px-4 py-3 flex items-center justify-between ${i !== 0 ? "border-t border-[hsl(var(--color-border)/0.4)]" : ""}`}>
                  <div>
                    <p className="text-sm font-medium text-foreground">{s.name}</p>
                    <p className="text-xs text-muted-foreground">Year {s.academicYear} · {s.enrolledStudents} students</p>
                  </div>
                  <span className="text-xs font-semibold text-primary">{s.requiredCases} cases</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent logs */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">Recent Activity</h2>
              <a href="/admin/settings" className="text-xs text-primary hover:underline">View logs</a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {recentLogs.map((log, i) => (
                <div key={log.id} className={`px-4 py-3 ${i !== 0 ? "border-t border-[hsl(var(--color-border)/0.4)]" : ""}`}>
                  <div className="flex items-start gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0 ${log.level === "error" ? "bg-red-400" : log.level === "warning" ? "bg-amber-400" : "bg-[#0C969C]"}`} />
                    <div className="min-w-0">
                      <p className="text-xs text-foreground/80 leading-snug">{log.action}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{log.userName} · {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
