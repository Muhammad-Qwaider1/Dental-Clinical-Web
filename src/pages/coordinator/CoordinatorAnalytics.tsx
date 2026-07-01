import { AppHeader } from "@/components/shared/AppHeader";
import { MOCK_PATIENT_FLOW, MOCK_PATIENTS } from "@/lib/mock-data";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

const STATUS_DIST = [
  { name: "Unassigned",   value: MOCK_PATIENTS.filter(p => p.status === "unassigned").length,   color: "#0A7075" },
  { name: "Assigned",     value: MOCK_PATIENTS.filter(p => p.status === "assigned").length,      color: "#6BA3BE" },
  { name: "In Treatment", value: MOCK_PATIENTS.filter(p => p.status === "in_treatment").length,  color: "#0C969C" },
  { name: "Completed",    value: MOCK_PATIENTS.filter(p => p.status === "completed").length,     color: "#274D60" },
];

const TRIAGE_DIST = [
  { name: "Routine",   value: MOCK_PATIENTS.filter(p => p.triageLevel === "routine").length,   fill: "#274D60" },
  { name: "Urgent",    value: MOCK_PATIENTS.filter(p => p.triageLevel === "urgent").length,    fill: "#6BA3BE" },
  { name: "Emergency", value: MOCK_PATIENTS.filter(p => p.triageLevel === "emergency").length, fill: "#0C969C" },
];

const tooltipStyle = {
  contentStyle: { background: "#032F30", border: "1px solid #274D60", borderRadius: 8, fontSize: 12 },
  labelStyle: { color: "#6BA3BE" },
  itemStyle: { color: "#0C969C" },
};

export default function CoordinatorAnalytics() {
  return (
    <div className="flex flex-col">
      <AppHeader title="Flow Analytics" subtitle="Patient throughput, wait times, and capacity metrics" />
      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Registered",  value: MOCK_PATIENTS.length },
            { label: "Avg Wait (days)",   value: "2.4" },
            { label: "Assignment Rate",   value: `${Math.round((MOCK_PATIENTS.filter(p => p.status !== "unassigned").length / MOCK_PATIENTS.length) * 100)}%` },
            { label: "Completion Rate",   value: `${Math.round((MOCK_PATIENTS.filter(p => p.status === "completed").length / MOCK_PATIENTS.length) * 100)}%` },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 text-center">
              <p className="text-2xl font-bold text-primary mb-1">{k.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{k.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Daily flow */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">Daily Patient Intake</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MOCK_PATIENT_FLOW} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(203 42% 27% / 0.3)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#274D60", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#274D60", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" fill="#0C969C" radius={[4, 4, 0, 0]} name="Patients" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status distribution */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">Case Status Distribution</h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={STATUS_DIST} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" paddingAngle={3}>
                    {STATUS_DIST.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#032F30", border: "1px solid #274D60", borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5 flex-1">
                {STATUS_DIST.map(s => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
                      <span className="text-xs text-muted-foreground">{s.name}</span>
                    </div>
                    <span className="text-xs font-bold" style={{ color: s.color }}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Triage breakdown */}
        <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
          <h3 className="text-base font-semibold text-[#6BA3BE] mb-4">Triage Level Breakdown</h3>
          <div className="flex gap-6 items-center flex-wrap">
            {TRIAGE_DIST.map(t => (
              <div key={t.name} className="flex-1 min-w-[120px] rounded-xl border border-[hsl(var(--color-border))] p-4 text-center" style={{ borderColor: t.fill + "55" }}>
                <p className="text-3xl font-bold mb-1" style={{ color: t.fill }}>{t.value}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}