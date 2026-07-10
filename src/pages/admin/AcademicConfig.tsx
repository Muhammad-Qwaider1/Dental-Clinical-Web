import { useState, useEffect, useRef } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getSubjects } from "@/services/api"; 
import type { AcademicSubject } from "@/types";
import { Plus, Pencil, Trash2, X, BookOpen, Hash, Users, ChevronDown, FlaskConical, Stethoscope, CalendarDays } from "lucide-react";

// تعريف نوع الـ Procedure محلياً لتجنب مشاكل الـ Types الخارجية
interface LocalProcedure {
  id: string;
  name: string;
  category: string;
  description?: string;
}

interface LocalAcademicYear {
  id: string;
  label: string;
  isCurrent: boolean;
}

// ── الإعدادات الافتراضية للفورم بعد التحديث ───────────────────────────────────────────────────
const BLANK_SUBJECT = {
  name: "", 
  code: "", 
  academicYear: 4,
  requiredCases: 10,     // عدد الحالات المطلوبة
  totalSessions: 12,     // 🆕 عدد الحصص الكلية المضافة حديثاً
  enrolledStudents: 25,  // الطلاب المسجلين
  procedures: [] as string[],
};

const BLANK_PROCEDURE = { name: "", category: "", description: "" };

export default function AcademicConfig() {
  // States البيانات الأساسية
  const [subjects, setSubjects] = useState<any[]>([]); // استعملنا any مؤقتاً لدعم الحقل الجديد بسلاسة
  const [loading, setLoading] = useState(true);
  const [selectedYearId, setSelectedYearId] = useState<string>("year-2026");

  // بيانات افتراضية محلياً للسنوات والإجراءات لتفادي أخطاء الـ API
  const [academicYears, setAcademicYears] = useState<LocalAcademicYear[]>([
    { id: "year-2026", label: "Academic Year 2026/2027", isCurrent: true },
    { id: "year-2025", label: "Academic Year 2025/2026", isCurrent: false }
  ]);

  const [procedures, setProcedures] = useState<LocalProcedure[]>([
    { id: "p1", name: "Composite Filling", category: "Operative Dentistry", description: "Standard light-cured composite restoration" },
    { id: "p2", name: "Root Canal Treatment", category: "Endodontics", description: "Single or multi-rooted canal obturation" },
    { id: "p3", name: "Scaling & Root Planing", category: "Periodontics", description: "Full mouth ultrasonic debridement" }
  ]);

  // States المودالات والتحكم بالمواد (Subjects)
  const [showAddSub, setShowAddSub] = useState(false);
  const [editingSub, setEditingSub] = useState<any | null>(null);
  const [deletingSub, setDeletingSub] = useState<any | null>(null);
  const [subForm, setSubForm] = useState(BLANK_SUBJECT);
  const [procInput, setProcInput] = useState("");

  // States المودالات والتحكم بالإجراءات العالمية (Procedures)
  const [showAddProc, setShowAddProc] = useState(false);
  const [editingProc, setEditingProc] = useState<LocalProcedure | null>(null);
  const [deletingProc, setDeletingProc] = useState<LocalProcedure | null>(null);
  const [procForm, setProcForm] = useState(BLANK_PROCEDURE);
  const [newCategoryName, setNewCategoryName] = useState("");

  const procInputRef = useRef<HTMLInputElement>(null);

  // جلب البيانات من الـ API
  useEffect(() => {
    getSubjects()
      .then((data) => {
        if (Array.isArray(data)) {
          // دمج قيم افتراضية للحقل الجديد للمواد القادمة من السيرفر حتى لا تظهر فارغة
          const updatedData = data.map(s => ({ ...s, totalSessions: s.totalSessions ?? 14 }));
          setSubjects(updatedData);
        } else if (data) {
          const updatedData = Object.values(data).map((s: any) => ({ ...s, totalSessions: s.totalSessions ?? 14 }));
          setSubjects(updatedData);
        }
      })
      .catch((err) => console.error("Error fetching subjects:", err))
      .finally(() => setLoading(false));
  }, []);

  // ── مساعدات السنوات الدراسية ─────────────────────────────────────
  function setCurrentYear(id: string) {
    setAcademicYears(ys => ys.map(y => ({ ...y, isCurrent: y.id === id })));
    setSelectedYearId(id);
  }

  const selectedYear = academicYears.find(y => y.id === selectedYearId);

  // ── مساعدات التحكم بالمواد (Subjects) ───────────────────────────
  function openAddSub() { 
    setSubForm(BLANK_SUBJECT); 
    setProcInput("");
    setShowAddSub(true); 
  }

  // تفعيل التعديل مع جلب كافة البيانات القديمة للفورم
  function openEditSub(s: any) {
    setSubForm({ 
      name: s.name, 
      code: s.code, 
      academicYear: s.academicYear, 
      requiredCases: s.requiredCases ?? 10, 
      totalSessions: s.totalSessions ?? 12, // جلب عدد الحصص
      enrolledStudents: s.enrolledStudents ?? 25, 
      procedures: [...(s.procedures ?? [])] 
    });
    setProcInput("");
    setEditingSub(s);
  }

  function addProcToSub() {
    const p = procInput.trim();
    if (!p || subForm.procedures.includes(p)) return;
    setSubForm(f => ({ ...f, procedures: [...f.procedures, p] }));
    setProcInput("");
    procInputRef.current?.focus();
  }

  function removeProcFromSub(indexToRemove: number) {
    setSubForm(f => ({ 
      ...f, 
      procedures: f.procedures.filter((_, idx) => idx !== indexToRemove) 
    }));
  }

  function saveAddSub() {
    if (!subForm.name || !subForm.code) return;
    const newSub = { 
      id: `sub-${Date.now()}`, 
      ...subForm,
      procedures: subForm.procedures.length > 0 ? subForm.procedures : ["General Diagnosis"]
    };
    setSubjects(prev => [newSub, ...prev]);
    setShowAddSub(false);
  }

  function saveEditSub() {
    if (!editingSub) return;
    // هنا يتم حفظ التعديلات الخاصة بالحقول المحددة فقط وتحديث الواجهة
    setSubjects(prev => prev.map(s => s.id === editingSub.id ? { ...s, ...subForm } : s));
    setEditingSub(null);
  }

  function confirmDeleteSub() {
    if (!deletingSub) return;
    setSubjects(prev => prev.filter(s => s.id !== deletingSub.id));
    setDeletingSub(null);
  }

  // ── مساعدات التحكم بالإجراءات (Procedures) ──────────────────────
  function openAddProc() { setProcForm(BLANK_PROCEDURE); setNewCategoryName(""); setShowAddProc(true); }
  function openEditProc(p: LocalProcedure) { setProcForm({ name: p.name, category: p.category, description: p.description ?? "" }); setNewCategoryName(""); setEditingProc(p); }
  function resolvedCategory() { return procForm.category === "__new" ? newCategoryName : procForm.category; }
  
  function saveAddProc() {
    if (!procForm.name || (!procForm.category && !newCategoryName)) return;
    const newP: LocalProcedure = { id: `p-${Date.now()}`, ...procForm, category: resolvedCategory() };
    setProcedures(prev => [...prev, newP]);
    setShowAddProc(false);
  }

  function saveEditProc() {
    if (!editingProc) return;
    setProcedures(prev => prev.map(p => p.id === editingProc.id ? { ...p, ...procForm, category: resolvedCategory() } : p));
    setEditingProc(null);
  }

  function confirmDeleteProc() {
    if (!deletingProc) return;
    setProcedures(prev => prev.filter(p => p.id !== deletingProc.id));
    setDeletingProc(null);
  }

  // فرز المواد حسب السنوات الدراسية
  const byYear = (subjects || []).reduce<Record<number, any[]>>((acc, s) => {
    (acc[s.academicYear] ??= []).push(s);
    return acc;
  }, {});

  const categories = Array.from(new Set(procedures.map(p => p.category)));

  return (
    <div className="flex flex-col">
      <AppHeader title="Academic Configuration" subtitle="Configure courses, clinic requirements, and allowed clinical procedures" />

      <div className="p-6 space-y-8 animate-fade-in-up">
        
        {/* بنر السنة الدراسية الحالية */}
        <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">Current Academic Year</div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">{selectedYear?.label ?? "—"}</span>
              {selectedYear?.isCurrent && <StatusBadge variant="success" label="Current" dot />}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={selectedYearId}
                onChange={e => setSelectedYearId(e.target.value)}
                className="appearance-none bg-[hsl(var(--color-raised))] border border-[hsl(var(--color-border))] rounded-lg pl-3 pr-8 py-2 text-xs text-foreground focus:outline-none focus:border-primary cursor-pointer min-w-[140px]"
              >
                {academicYears.map(y => (
                  <option key={y.id} value={y.id}>{y.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>
            {!selectedYear?.isCurrent && (
              <button
                onClick={() => selectedYearId && setCurrentYear(selectedYearId)}
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-primary/30 text-primary hover:bg-primary/5 transition-colors"
              >
                Set as Current
              </button>
            )}
          </div>
        </div>

        {/* شريط الإجراءات العلوي */}
        <div className="flex justify-between items-center bg-card p-4 rounded-xl border border-[hsl(var(--color-border))] shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Dental Curriculum Map</h2>
            <p className="text-xs text-muted-foreground">Define mandatory requirements per clinical subject.</p>
          </div>
          <button
            onClick={openAddSub}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <Plus size={14} /> Add Clinical Subject
          </button>
        </div>

        {/* تقسيم المواد بحسب السنوات الدراسية */}
        {[4, 5].map((year) => {
          const items = byYear[year] || [];
          return (
            <div key={year} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[hsl(var(--color-border)/0.6)] pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-bold">
                  {year}
                </span>
                <h2 className="text-sm font-bold text-foreground">
                  {year === 4 ? "Fourth Year Clinics (السنة الرابعة)" : "Fifth Year Clinics (السنة الخامسة)"}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-[hsl(var(--color-border))] bg-card h-44 animate-pulse" />
                  ))
                ) : items.length === 0 ? (
                  <div className="col-span-full rounded-xl border border-dashed border-[hsl(var(--color-border))] p-6 text-center text-xs text-muted-foreground">
                    No clinical subjects configured for this academic group.
                  </div>
                ) : (
                  items.map((sub) => (
                    <div
                      key={sub.id}
                      className="group rounded-xl border border-[hsl(var(--color-border))] bg-card p-5 hover:border-primary/40 transition-all shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1 text-sm">
                              {sub.name}
                            </h3>
                            <p className="text-xs font-mono text-muted-foreground mt-0.5">{sub.code}</p>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                            <button 
                              onClick={() => openEditSub(sub)}
                              className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                            >
                              <Pencil size={12} />
                            </button>
                            <button 
                              onClick={() => setDeletingSub(sub)}
                              className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/5 transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>

                        {/* عرض تفاصيل الحصص والحالات والطلاب المسجلين */}
                        <div className="grid grid-cols-3 gap-1.5 my-4 bg-[hsl(var(--color-raised))] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)]">
                          <div className="flex flex-col items-center justify-center border-r border-[hsl(var(--color-border)/0.3)]">
                            <CalendarDays size={12} className="text-primary mb-1" />
                            <p className="text-[9px] text-muted-foreground leading-none">Sessions</p>
                            <p className="text-xs font-bold text-foreground mt-1">{sub.totalSessions ?? 12}</p>
                          </div>
                          <div className="flex flex-col items-center justify-center border-r border-[hsl(var(--color-border)/0.3)]">
                            <Hash size={12} className="text-primary mb-1" />
                            <p className="text-[9px] text-muted-foreground leading-none">Req. Cases</p>
                            <p className="text-xs font-bold text-foreground mt-1">{sub.requiredCases} Cases</p>
                          </div>
                          <div className="flex flex-col items-center justify-center">
                            <Users size={12} className="text-[#6BA3BE] mb-1" />
                            <p className="text-[9px] text-muted-foreground leading-none">Enrolled</p>
                            <p className="text-xs font-bold text-foreground mt-1">{sub.enrolledStudents ?? 0}</p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                            <Stethoscope size={10} /> Authorized Mobile Procedures
                          </p>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {sub.procedures?.map((proc: string, i: number) => (
                              <span
                                key={i}
                                className="text-[10px] bg-primary/5 border border-primary/20 text-primary px-2 py-0.5 rounded-md"
                              >
                                {proc}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}

        {/* مكتبة الإجراءات الطبية العالمية الشاملة */}
        <section className="pt-2 animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FlaskConical size={14} className="text-primary" />
              Global Procedures Library
              <span className="text-xs font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded">{procedures.length}</span>
            </h2>
            <button 
              onClick={openAddProc} 
              className="flex items-center gap-1 text-xs border border-primary/30 text-primary hover:bg-primary/5 px-2.5 py-1.5 rounded-lg transition-colors font-medium"
            >
              <Plus size={12} /> Add Procedure
            </button>
          </div>
          
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl divide-y divide-[hsl(var(--color-border))] overflow-hidden shadow-sm">
            {categories.map(cat => {
              const catProcs = procedures.filter(p => p.category === cat);
              return (
                <div key={cat}>
                  <div className="px-4 py-2 bg-[hsl(var(--color-muted-bg)/0.15)] flex items-center gap-2 border-b border-[hsl(var(--color-border)/0.5)]">
                    <span className="text-[10px] font-bold text-foreground uppercase tracking-wide">{cat}</span>
                    <span className="text-[10px] font-mono text-muted-foreground bg-[hsl(var(--color-raised))] px-1.5 py-0.2 rounded">{catProcs.length}</span>
                  </div>
                  <div className="divide-y divide-[hsl(var(--color-border)/0.5)]">
                    {catProcs.map(p => (
                      <div key={p.id} className="flex items-center justify-between px-4 py-3 hover:bg-[hsl(var(--color-muted-bg)/0.08)] group transition-colors">
                        <div>
                          <div className="text-xs font-medium text-foreground">{p.name}</div>
                          {p.description && <div className="text-[11px] text-muted-foreground mt-0.5">{p.description}</div>}
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                          <button 
                            onClick={() => openEditProc(p)}
                            className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
                          >
                            <Pencil size={12} />
                          </button>
                          <button 
                            onClick={() => setDeletingProc(p)}
                            className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/5 transition-colors"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── مودال إضافة وتعديل المواد ── */}
      {(showAddSub || editingSub) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <BookOpen size={18} className="text-primary" /> {showAddSub ? "Setup New Clinical Subject" : `Modify: ${editingSub?.name}`}
              </h3>
              <button onClick={() => { setShowAddSub(false); setEditingSub(null); }} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              
              {/* 🟢 حالة الإضافة: تظهر كافة الخانات المطلوبة */}
              {showAddSub && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">Subject Title</label>
                      <input
                        type="text"
                        value={subForm.name}
                        onChange={e => setSubForm(f => ({ ...f, name: e.target.value }))}
                        className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                        placeholder="e.g., Endodontics II"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">Course Code</label>
                      <input
                        type="text"
                        value={subForm.code}
                        onChange={e => setSubForm(f => ({ ...f, code: e.target.value }))}
                        className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary font-mono text-foreground"
                        placeholder="e.g., DENT-402"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">Academic Group</label>
                      <select
                        value={subForm.academicYear}
                        onChange={e => setSubForm(f => ({ ...f, academicYear: Number(e.target.value) }))}
                        className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      >
                        <option value={4}>4th Year (السنة الرابعة)</option>
                        <option value={5}>5th Year (السنة الخامسة)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">Total Sessions</label>
                      <input
                        type="number"
                        min={1}
                        value={subForm.totalSessions}
                        onChange={e => setSubForm(f => ({ ...f, totalSessions: Number(e.target.value) }))}
                        className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1.5">Required Cases</label>
                      <input
                        type="number"
                        min={1}
                        value={subForm.requiredCases}
                        onChange={e => setSubForm(f => ({ ...f, requiredCases: Number(e.target.value) }))}
                        className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Enrolled Students</label>
                    <input
                      type="number"
                      min={0}
                      value={subForm.enrolledStudents}
                      onChange={e => setSubForm(f => ({ ...f, enrolledStudents: Number(e.target.value) }))}
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                    />
                  </div>
                </>
              )}

              {/* 🟢 حالة التعديل: تظهر فقط الخانات الثلاثة التي اخترتها أنت */}
              {editingSub && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">Total Sessions</label>
                      <input
                        type="number"
                        min={1}
                        value={subForm.totalSessions}
                        onChange={e => setSubForm(f => ({ ...f, totalSessions: Number(e.target.value) }))}
                        className="w-full rounded-lg border border-primary bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none text-foreground font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">Required Cases</label>
                      <input
                        type="number"
                        min={1}
                        value={subForm.requiredCases}
                        onChange={e => setSubForm(f => ({ ...f, requiredCases: Number(e.target.value) }))}
                        className="w-full rounded-lg border border-primary bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none text-foreground font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* خانة تعديل وإعداد إجراءات العيادة (تظهر في الإضافة والتعديل دائماً) */}
              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3">
                <label className="block text-xs font-semibold text-[#6BA3BE] uppercase mb-1.5">Configure Clinic Procedures</label>
                <div className="flex gap-2">
                  <input
                    ref={procInputRef}
                    type="text"
                    value={procInput}
                    onChange={e => setProcInput(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addProcToSub(); } }}
                    className="flex-1 rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                    placeholder="Type procedure + hit Enter"
                  />
                  <button
                    type="button"
                    onClick={addProcToSub}
                    className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary px-3 rounded-lg text-xs font-bold transition-colors"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3 max-h-24 overflow-y-auto bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)]">
                  {subForm.procedures.map((proc, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 text-[11px] bg-primary text-[#031716] font-semibold px-2.5 py-0.5 rounded-md shadow-sm"
                    >
                      {proc}
                      <button
                        type="button"
                        onClick={() => removeProcFromSub(index)}
                        className="hover:bg-red-500 hover:text-white rounded-full p-0.5 transition-colors"
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => { setShowAddSub(false); setEditingSub(null); }}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={showAddSub ? saveAddSub : saveEditSub}
                disabled={showAddSub && (!subForm.name || !subForm.code)}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                {showAddSub ? "Create Subject" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال حذف مادة */}
      {deletingSub && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel animate-scale-in">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <Trash2 size={18} className="text-red-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground">Delete Clinical Subject</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to delete <span className="font-medium text-foreground">{deletingSub.name}</span>?
            </p>
            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => setDeletingSub(null)} className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground">Cancel</button>
              <button onClick={confirmDeleteSub} className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال إضافة وتعديل إجراء عالمي */}
      {(showAddProc || editingProc) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <FlaskConical size={16} className="text-primary" />
                {showAddProc ? "Add Global Procedure" : "Edit Global Procedure"}
              </h2>
              <button onClick={() => { setShowAddProc(false); setEditingProc(null); }} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">Procedure Name</label>
                <input type="text" value={procForm.name} onChange={e => setProcForm(f => ({ ...f, name: e.target.value }))} className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground" />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">Category</label>
                <select value={procForm.category} onChange={e => setProcForm(f => ({ ...f, category: e.target.value }))} className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground">
                  <option value="">Select category...</option>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  <option value="__new">+ New category</option>
                </select>
                {procForm.category === "__new" && (
                  <input type="text" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} placeholder="New category name" className="mt-1 w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground" />
                )}
              </div>
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">Description</label>
                <textarea value={procForm.description} onChange={e => setProcForm(f => ({ ...f, description: e.target.value }))} rows={2} className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground resize-none" />
              </div>
            </div>
            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => { setShowAddProc(false); setEditingProc(null); }} className="px-3 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground">Cancel</button>
              <button onClick={showAddProc ? saveAddProc : saveEditProc} className="px-3 py-2 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE]">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* مودال حذف إجراء عالمي */}
      {deletingProc && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4"><Trash2 size={18} className="text-red-400" /></div>
            <h2 className="text-base font-semibold text-foreground">Delete Procedure</h2>
            <p className="text-sm text-muted-foreground mt-2">Remove <span className="font-medium text-foreground">{deletingProc.name}</span> from library?</p>
            <div className="flex gap-2 mt-5 justify-end">
              <button onClick={() => setDeletingProc(null)} className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground">Cancel</button>
              <button onClick={confirmDeleteProc} className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}