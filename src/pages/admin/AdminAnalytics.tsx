import { useState, useEffect, useMemo } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import { getAdminAnalyticsData } from "@/services/api";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  GraduationCap,
  TrendingUp,
  Building2,
  CheckCircle2,
  Search,
  AlertTriangle,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminAnalyticsData } from "@/types";

function pctColor(pct: number) {
  if (pct >= 75) return "bg-emerald-500";
  if (pct >= 40) return "bg-amber-500";
  return "bg-rose-500";
}

function pctTextColor(pct: number) {
  if (pct >= 75) return "text-emerald-400";
  if (pct >= 40) return "text-amber-400";
  return "text-rose-400";
}

function pctBadgeStyle(pct: number) {
  if (pct >= 75)
    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  if (pct >= 40) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  return "bg-rose-500/10 text-rose-400 border-rose-500/20";
}

const CHART_STYLE = {
  backgroundColor: "hsl(190 35% 16% / 0.95)",
  border: "1px solid hsl(190 35% 25%)",
  borderRadius: "8px",
  padding: "8px 12px",
  color: "hsl(192 18% 88%)",
  fontSize: "12px",
};

export default function AdminAnalytics() {
  const [loading, setLoading] = useState(true);
  const [subjectQuery, setSubjectQuery] = useState("");
  const [studentQuery, setStudentQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");

  const [data, setData] = useState<AdminAnalyticsData>({
    stats: {
      activeStudents: 0,
      currentMonthCases: 0,
      activeClinics: 0,
      overallCompletionRate: 0,
    },
    clinicData: [],
    subjectData: [],
    studentData: [],
    monthlyData: [],
  });

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const res = await getAdminAnalyticsData();
        setData(res);
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  const filteredSubjects = useMemo(() => {
    return data.subjectData.filter(
      (s) =>
        s.subjectName.toLowerCase().includes(subjectQuery.toLowerCase()) ||
        s.subjectCode.toLowerCase().includes(subjectQuery.toLowerCase()),
    );
  }, [data.subjectData, subjectQuery]);

  const criticalSubjectsCount = useMemo(() => {
    return data.subjectData.filter((s) => s.pct < 40).length;
  }, [data.subjectData]);

  const filteredStudents = useMemo(() => {
    return data.studentData.filter((st) => {
      const matchesSearch =
        st.name.toLowerCase().includes(studentQuery.toLowerCase()) ||
        st.universityId.toLowerCase().includes(studentQuery.toLowerCase());
      const matchesYear =
        selectedYear === "all" ||
        String(st.academicYear).toLowerCase() === selectedYear.toLowerCase();
      return matchesSearch && matchesYear;
    });
  }, [data.studentData, studentQuery, selectedYear]);

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-background">
        <AppHeader
          title="Analytics & Statistics"
          subtitle="Academic performance and current clinical indicators"
        />
        <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl h-24 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-background text-foreground">
      <AppHeader
        title="Analytics & Statistics"
        subtitle="Academic performance and current clinical indicators"
      />

      <div className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          <StatsCard
            label="Active Students"
            value={data.stats.activeStudents}
            icon={GraduationCap}
            accent
          />
          <StatsCard
            label="Cases This Month"
            value={data.stats.currentMonthCases}
            icon={CheckCircle2}
            accent
          />
          <StatsCard
            label="Overall Completion Rate"
            value={`${data.stats.overallCompletionRate}%`}
            icon={TrendingUp}
          />
          <StatsCard
            label="Active Clinics"
            value={data.stats.activeClinics}
            icon={Building2}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-left">
              <h3 className="text-sm font-semibold text-foreground">
                Monthly Clinical Activity
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Track new and completed cases over time
              </p>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={
                    data.monthlyData && data.monthlyData.length > 0
                      ? data.monthlyData
                      : [
                          {
                            month: new Date().toLocaleString("en-US", {
                              month: "short",
                            }),
                            newCases: data.stats.currentMonthCases,
                            completedCases: 0,
                          },
                        ]
                  }
                  margin={{ top: 4, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(190 35% 16%)"
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="newCases"
                    name="New Cases"
                    stroke="hsl(183 83% 33%)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="completedCases"
                    name="Completed"
                    stroke="hsl(204 40% 57%)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-left">
              <h3 className="text-sm font-semibold text-foreground">
                Cases by Clinic
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Total vs completed cases per clinical department
              </p>
            </div>
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.clinicData}
                  margin={{ top: 4, right: 8, bottom: 0, left: -20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(190 35% 16%)"
                  />
                  <XAxis
                    dataKey="clinicName"
                    tick={{ fill: "hsl(195 20% 52%)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="cases"
                    name="Total Cases"
                    fill="hsl(183 83% 33%)"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="completed"
                    name="Completed"
                    fill="hsl(204 40% 57%)"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Improved Tables Row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Enhanced Subject Completion Rate Section */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-primary" />
                  Subject Completion Rate
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Requirement progress across all active subjects
                </p>
              </div>

              {criticalSubjectsCount > 0 && (
                <span className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-medium">
                  <AlertTriangle className="w-3 h-3" />
                  {criticalSubjectsCount} At Risk
                </span>
              )}
            </div>

            {/* Quick Search */}
            <div className="relative mb-4">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search subject by name or code..."
                value={subjectQuery}
                onChange={(e) => setSubjectQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-muted/40 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
              />
            </div>

            <div className="space-y-3.5 overflow-y-auto max-h-[380px] pr-1.5 custom-scrollbar flex-1">
              {filteredSubjects.length > 0 ? (
                filteredSubjects.map((s, idx) => (
                  <div
                    key={`${s.subjectCode}-${idx}`}
                    className="p-2.5 rounded-lg border border-border/50 bg-card/60 hover:border-border transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5 text-xs">
                      <div className="flex items-center gap-2 truncate max-w-[70%]">
                        <span className="font-medium text-foreground truncate">
                          {s.subjectName}
                        </span>
                        <span className="text-muted-foreground font-mono text-[10px] px-1.5 py-0.2 rounded bg-muted">
                          {s.subjectCode}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground font-mono text-[11px]">
                          {s.completed}/{s.required}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] px-2 py-0.5 rounded border font-semibold font-mono",
                            pctBadgeStyle(s.pct),
                          )}
                        >
                          {s.pct}%
                        </span>
                      </div>
                    </div>

                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          pctColor(s.pct),
                        )}
                        style={{ width: `${Math.min(s.pct, 100)}%` }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  No subjects match your search query.
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Student Clinical Performance Section */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Student Clinical Performance
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Ordered by highest case completion percentage
                </p>
              </div>
            </div>

            {/* Filters bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search name or University ID..."
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-muted/40 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:border-primary transition-colors"
              >
                <option value="all">All Academic Years</option>
                <option value="Fourth Year">Fourth Year</option>
                <option value="Fifth Year">Fifth Year</option>
              </select>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[380px] custom-scrollbar flex-1">
              <table className="w-full text-xs text-left">
                <thead className="sticky top-0 bg-card z-10">
                  <tr className="border-b border-border text-muted-foreground font-medium">
                    <th className="pb-2.5 text-left">Student</th>
                    <th className="pb-2.5 text-left">University ID</th>
                    <th className="pb-2.5 text-center">Year</th>
                    <th className="pb-2.5 text-right">Cases</th>
                    <th className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((st) => (
                      <tr
                        key={st.id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-2.5 font-medium text-foreground truncate max-w-[130px]">
                          {st.name}
                        </td>
                        <td className="py-2.5 font-mono text-muted-foreground font-medium">
                          {st.universityId}
                        </td>
                        <td className="py-2.5 text-center text-muted-foreground">
                          {st.academicYear}
                        </td>
                        <td className="py-2.5 text-right font-mono text-muted-foreground">
                          {st.completedCases}/{st.requiredCases}
                        </td>
                        <td className="py-2.5 text-right">
                          <span
                            className={cn(
                              "inline-block text-[10px] px-2 py-0.5 rounded border font-semibold font-mono",
                              pctBadgeStyle(st.completionPct),
                            )}
                          >
                            {st.completionPct}%
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-xs text-muted-foreground"
                      >
                        No students found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
