import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import {
  getUsers,
  getStudentsList,
  getClinics,
  getSubjects,
  getAdminPatients,
  getSystemLogs,
} from "@/services/api";
import type { Clinic } from "@/types";
import {
  Users,
  Building2,
  BookOpen,
  Activity,
  UserCheck,
  GraduationCap,
  UserCog,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";

interface AdminStats {
  totalCoordinators: number;
  totalStudents: number;
  activeClinics: number;
  totalSubjects: number;
  totalPatients: number;
  totalSupervisors: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalCoordinators: 0,
    totalStudents: 0,
    activeClinics: 0,
    totalSubjects: 0,
    totalPatients: 0,
    totalSupervisors: 0,
  });
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [
          usersRes,
          studentsList,
          clinicsList,
          subjectsList,
          patientsList,
          logsList,
        ] = await Promise.all([
          getUsers({ limit: 100 }).catch(() => []),
          getStudentsList().catch(() => []),
          getClinics().catch(() => []),
          getSubjects().catch(() => []),
          getAdminPatients().catch(() => []),
          getSystemLogs().catch(() => []),
        ]);

        const usersArray: any[] = Array.isArray(usersRes)
          ? usersRes
          : Array.isArray(usersRes?.data)
            ? usersRes.data
            : Array.isArray(usersRes?.data?.data)
              ? usersRes.data.data
              : [];

        const supervisorsCount = usersArray.filter(
          (u) => u.role === "supervisor",
        ).length;
        const studentsCount =
          studentsList.length ||
          usersArray.filter((u) => u.role === "student").length;
        const patientsCount =
          patientsList.length ||
          usersArray.filter((u) => u.role === "patient").length;

        const coordinatorsCount = usersArray.filter(
          (u) => u.role === "coordinator" || u.role === "patient_coordinator",
        ).length;

        setStats({
          totalCoordinators: coordinatorsCount,
          totalStudents: studentsCount,
          activeClinics: clinicsList.length || 0,
          totalSubjects: subjectsList.length || 0,
          totalPatients: patientsCount,
          totalSupervisors: supervisorsCount,
        });

        setClinics(clinicsList.slice(0, 5));
        setSubjects(subjectsList.slice(0, 5));
        setRecentLogs(logsList.slice(0, 6));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Admin Dashboard"
        subtitle="System overview and management"
      />
      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          <StatsCard
            label="Coordinators"
            value={stats.totalCoordinators || 0}
            icon={UserCog}
            accent
          />
          <StatsCard
            label="Students"
            value={stats.totalStudents || 0}
            icon={GraduationCap}
          />
          <StatsCard
            label="Active Clinics"
            value={stats.activeClinics || 0}
            icon={Building2}
          />
          <StatsCard
            label="Subjects"
            value={stats.totalSubjects || 0}
            icon={BookOpen}
          />
          <StatsCard
            label="Patients"
            value={stats.totalPatients || 0}
            icon={Activity}
          />
          <StatsCard
            label="Supervisors"
            value={stats.totalSupervisors || 0}
            icon={UserCheck}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Clinic Overview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">
                Clinic Overview
              </h2>
              <a
                href="/admin/clinics"
                className="text-xs text-primary hover:underline"
              >
                Manage
              </a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {clinics.length === 0 ? (
                <p className="p-4 text-xs text-muted-foreground text-center">
                  No active clinics found
                </p>
              ) : (
                clinics.map((c: any, i) => (
                  <div
                    key={c.id || i}
                    className={`px-4 py-3 flex items-center justify-between ${
                      i !== 0
                        ? "border-t border-[hsl(var(--color-border)/0.4)]"
                        : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {c.description ||
                          (c.activeChairs !== undefined
                            ? `${c.activeChairs}/${c.chairs} chairs active`
                            : "Main teaching clinic")}
                      </p>
                    </div>
                    <StatusBadge
                      variant={
                        c.status === "maintenance"
                          ? "warning"
                          : c.status === "inactive"
                            ? "muted"
                            : "success"
                      }
                      label={c.status || "active"}
                      dot
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Academic Subjects */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">
                Academic Subjects
              </h2>
              <a
                href="/admin/academic"
                className="text-xs text-primary hover:underline"
              >
                Manage
              </a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {subjects.length === 0 ? (
                <p className="p-4 text-xs text-muted-foreground text-center">
                  No subjects found
                </p>
              ) : (
                subjects.map((s: any, i) => (
                  <div
                    key={s.id || i}
                    className={`px-4 py-3 flex items-center justify-between ${
                      i !== 0
                        ? "border-t border-[hsl(var(--color-border)/0.4)]"
                        : ""
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {s.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Year {s.study_year_id || s.academicYear || "—"} ·{" "}
                        {s.enrolledStudents || 0} students
                      </p>
                    </div>
                    {(s.shortName || s.required_cases) && (
                      <span className="text-xs font-semibold text-primary">
                        {s.shortName || `${s.required_cases} cases`}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#6BA3BE]">
                Recent Activity
              </h2>
              <a
                href="/admin/settings"
                className="text-xs text-primary hover:underline"
              >
                View logs
              </a>
            </div>
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
              {recentLogs.length === 0 ? (
                <p className="p-4 text-xs text-muted-foreground text-center">
                  No recent activity
                </p>
              ) : (
                recentLogs.map((log: any, i) => (
                  <div
                    key={log.id || i}
                    className={`px-4 py-3 ${
                      i !== 0
                        ? "border-t border-[hsl(var(--color-border)/0.4)]"
                        : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                          log.level === "error"
                            ? "bg-red-400"
                            : log.level === "warning"
                              ? "bg-amber-400"
                              : "bg-[#0C969C]"
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-foreground/80 leading-snug">
                          {log.action || log.message || "System activity"}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {log.userName || log.user || "System"} ·{" "}
                          {log.timestamp
                            ? new Date(log.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Recently"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
