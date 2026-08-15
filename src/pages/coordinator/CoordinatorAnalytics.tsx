import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { getPatients } from "@/services/api";
import type { Patient } from "@/types";
import { Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const tooltipStyle = {
  contentStyle: {
    background: "#032F30",
    border: "1px solid #274D60",
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { color: "#6BA3BE" },
  itemStyle: { color: "#0C969C" },
};

export default function CoordinatorAnalytics() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getPatients();
        setPatients(data);
      } catch (err) {
        console.error("Failed to load analytics data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <AppHeader
          title="Flow Analytics"
          subtitle="Patient throughput, wait times, and capacity metrics"
        />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const totalRegistered = patients.length;
  const unassignedCount = patients.filter(
    (p) => p.status === "unassigned",
  ).length;
  const assignedCount = patients.filter((p) => p.status === "assigned").length;
  const inTreatmentCount = patients.filter(
    (p) => p.status === "in_treatment",
  ).length;
  const completedCount = patients.filter(
    (p) => p.status === "completed",
  ).length;

  const assignmentRate =
    totalRegistered > 0
      ? Math.round(
          ((totalRegistered - unassignedCount) / totalRegistered) * 100,
        )
      : 0;
  const completionRate =
    totalRegistered > 0
      ? Math.round((completedCount / totalRegistered) * 100)
      : 0;

  const totalWaitMs = patients.reduce((acc, p) => {
    const created = new Date(p.created_at).getTime();
    return acc + (isNaN(created) ? 0 : Date.now() - created);
  }, 0);
  const avgWaitDays =
    totalRegistered > 0
      ? (totalWaitMs / totalRegistered / (1000 * 60 * 60 * 24)).toFixed(1)
      : "0.0";

  const statusDist = [
    { name: "Unassigned", value: unassignedCount, color: "#0A7075" },
    { name: "Assigned", value: assignedCount, color: "#6BA3BE" },
    { name: "In Treatment", value: inTreatmentCount, color: "#0C969C" },
    { name: "Completed", value: completedCount, color: "#274D60" },
  ];

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const intakeByDay: Record<string, number> = {
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
    Sun: 0,
  };

  patients.forEach((p) => {
    const d = new Date(p.created_at);
    if (!isNaN(d.getTime())) {
      const dayName = daysOfWeek[d.getDay()];
      if (intakeByDay[dayName] !== undefined) {
        intakeByDay[dayName]++;
      }
    }
  });

  const patientFlowData = [
    { label: "Mon", value: intakeByDay.Mon },
    { label: "Tue", value: intakeByDay.Tue },
    { label: "Wed", value: intakeByDay.Wed },
    { label: "Thu", value: intakeByDay.Thu },
    { label: "Fri", value: intakeByDay.Fri },
    { label: "Sat", value: intakeByDay.Sat },
    { label: "Sun", value: intakeByDay.Sun },
  ];

  const triageDist = [
    {
      name: "Routine",
      value: patients.filter((p) => p.triageLevel === "routine").length,
      fill: "#274D60",
    },
    {
      name: "Urgent",
      value: patients.filter((p) => p.triageLevel === "urgent").length,
      fill: "#6BA3BE",
    },
    {
      name: "Emergency",
      value: patients.filter((p) => p.triageLevel === "emergency").length,
      fill: "#0C969C",
    },
  ];

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Flow Analytics"
        subtitle="Patient throughput, wait times, and capacity metrics"
      />
      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Registered", value: totalRegistered },
            { label: "Avg Wait (days)", value: avgWaitDays },
            { label: "Assignment Rate", value: `${assignmentRate}%` },
            { label: "Completion Rate", value: `${completionRate}%` },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 text-center"
            >
              <p className="text-2xl font-bold text-primary mb-1">{k.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                {k.label}
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Daily flow */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">
              Daily Patient Intake
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={patientFlowData} barSize={18}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(203 42% 27% / 0.3)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#274D60", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#274D60", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip {...tooltipStyle} />
                <Bar
                  dataKey="value"
                  fill="#0C969C"
                  radius={[4, 4, 0, 0]}
                  name="Patients"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status distribution */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">
              Case Status Distribution
            </h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie
                    data={statusDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {statusDist.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#032F30",
                      border: "1px solid #274D60",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5 flex-1">
                {statusDist.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: s.color }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {s.name}
                      </span>
                    </div>
                    <span
                      className="text-xs font-bold"
                      style={{ color: s.color }}
                    >
                      {s.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Triage breakdown */}
        <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
          <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">
            Triage Level Breakdown
          </h3>
          <div className="flex gap-6 items-center flex-wrap">
            {triageDist.map((t) => (
              <div
                key={t.name}
                className="flex-1 min-w-[120px] rounded-xl border border-[hsl(var(--color-border))] p-4 text-center"
                style={{ borderColor: t.fill + "55" }}
              >
                <p
                  className="text-3xl font-bold mb-1"
                  style={{ color: t.fill }}
                >
                  {t.value}
                </p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {t.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
