import { useState, useEffect } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { GraduationCap, TrendingUp, Building2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

// تلوين المقررات بحسب النسبة لتطابق تصميمك
function pctColor(pct: number) {
  if (pct >= 80) return "bg-emerald-500";
  if (pct >= 60) return "bg-amber-500";
  return "bg-red-500";
}

function pctTextColor(pct: number) {
  if (pct >= 80) return "text-emerald-400";
  if (pct >= 60) return "text-amber-400";
  return "text-red-400";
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

  // 🟢 داتا وهمية مطابقة تماماً للهيكل المطلوب للعرض
  const monthlyData = [
    { month: "أيار", newCases: 40, completedCases: 24 },
    { month: "حزيران", newCases: 65, completedCases: 45 },
    { month: "تموز", newCases: 96, completedCases: 72 },
  ];

  const clinicData = [
    { clinicName: "مداواة الأسنان", cases: 45, completed: 32 },
    { clinicName: "جراحة الفم", cases: 30, completed: 25 },
    { clinicName: "تعويضات ثابتة", cases: 50, completed: 38 },
    { clinicName: "تقويم الأسنان", cases: 20, completed: 12 },
  ];

  const subjectData = [
    { subjectName: "مداواة أسنان 1", subjectCode: "DEN301", completed: 32, required: 40, pct: 80 },
    { subjectName: "جراحة فمية 2", subjectCode: "DEN402", completed: 25, required: 30, pct: 83 },
    { subjectName: "تعويضات متحركة", subjectCode: "DEN305", completed: 18, required: 30, pct: 60 },
  ];

  const studentData = [
    { id: "1", name: "أحمد المحمد", universityId: "202210452", academicYear: 4, completedCases: 12, requiredCases: 15, completionPct: 80 },
    { id: "2", name: "نور الهدى العلي", universityId: "202110112", academicYear: 5, completedCases: 14, requiredCases: 15, completionPct: 93 },
    { id: "3", name: "عمر الفاروق", universityId: "202210984", academicYear: 4, completedCases: 9, requiredCases: 15, completionPct: 60 },
  ];

  useEffect(() => {
    // محاكاة تحميل سريع لمدة نصف ثانية
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-background">
        <AppHeader title="التحليلات والإحصائيات" subtitle="الأداء الأكاديمي ومؤشرات العيادات الحالية" />
        <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-screen bg-background text-foreground">
      <AppHeader title="التحليلات والإحصائيات" subtitle="الأداء الأكاديمي ومؤشرات العيادات الحالية" />
      
      <div className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
        {/* صف كروت الإحصائيات الفورية */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          <StatsCard label="الطلاب النشطين" value={studentData.length} icon={GraduationCap} accent />
          <StatsCard label="حالات هذا الشهر" value={96} icon={CheckCircle2} accent />
          <StatsCard label="معدل الإنجاز العام" value="77%" icon={TrendingUp} />
          <StatsCard label="العيادات الفعالة" value={clinicData.length} icon={Building2} />
        </div>

        {/* المخططات البيانية */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* النشاط الشهري */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-right">
              <h3 className="text-sm font-semibold text-foreground">النشاط الشهري العيادي</h3>
              <p className="text-xs text-muted-foreground mt-0.5">مراقبة الحالات المستلمة والمنجزة عبر الأشهر</p>
            </div>
            <div className="dir-ltr h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(190 35% 16%)" />
                  <XAxis dataKey="month" tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="newCases" name="الحالات الجديدة" stroke="hsl(183 83% 33%)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="completedCases" name="المكتملة" stroke="hsl(204 40% 57%)" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* الحالات حسب العيادة */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-right">
              <h3 className="text-sm font-semibold text-foreground">الحالات حسب العيادات</h3>
              <p className="text-xs text-muted-foreground mt-0.5">الحالات الكلية مقابل المكتملة بكل قسم عيادي</p>
            </div>
            <div className="dir-ltr h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clinicData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(190 35% 16%)" />
                  <XAxis dataKey="clinicName" tick={{ fill: "hsl(195 20% 52%)", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(195 20% 52%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={CHART_STYLE} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="cases" name="إجمالي الحالات" fill="hsl(183 83% 33%)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="completed" name="المكتملة" fill="hsl(204 40% 57%)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* نسب إنجاز المواد وجدول تقدم الطلاب */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* كرت نسب إنجاز المقررات */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-right">
              <h3 className="text-sm font-semibold text-foreground">نسبة إنجاز المقررات</h3>
              <p className="text-xs text-muted-foreground mt-0.5">متوسط إنجاز المتطلبات لجميع الطلاب المسجلين</p>
            </div>
            <div className="space-y-3.5">
              {subjectData.map((s) => (
                <div key={s.subjectCode}>
                  <div className="flex items-center justify-between mb-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{s.subjectName}</span>
                      <span className="text-muted-foreground font-mono">{s.subjectCode}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground font-mono">
                      <span>{s.completed}/{s.required}</span>
                      <span className={cn("font-semibold", pctTextColor(s.pct))}>{s.pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-500", pctColor(s.pct))}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* جدول أداء الطلاب */}
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="mb-4 text-right">
              <h3 className="text-sm font-semibold text-foreground">أداء الطلاب بالعيادات</h3>
              <p className="text-xs text-muted-foreground mt-0.5">قائمة الطلاب مرتبة حسب أعلى نسبة إنجاز</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="border-b border-border text-muted-foreground font-medium">
                    <th className="pb-2 text-right">اسم الطالب</th>
                    <th className="pb-2 text-right">الرقم الجامعي</th>
                    <th className="pb-2 text-center">السنة</th>
                    <th className="pb-2 text-left">التقدم</th>
                    <th className="pb-2 text-left">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {studentData.map((st) => (
                    <tr key={st.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-2.5 font-medium text-foreground truncate max-w-[120px]">{st.name}</td>
                      <td className="py-2.5 font-mono text-muted-foreground">{st.universityId}</td>
                      <td className="py-2.5 text-center text-muted-foreground">{st.academicYear}</td>
                      <td className="py-2.5 text-left font-mono text-muted-foreground">{st.completedCases}/{st.requiredCases}</td>
                      <td className={cn("py-2.5 font-semibold text-left font-mono", pctTextColor(st.completionPct))}>
                        {st.completionPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}