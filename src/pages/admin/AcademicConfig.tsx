import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { getSubjects } from "@/services/api";
import type { AcademicSubject } from "@/types";
import { Plus, BookOpen, Users, Hash, X, Stethoscope } from "lucide-react";

export default function AcademicConfig() {
  const [subjects, setSubjects] = useState<AcademicSubject[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // حقل مؤقت لإدخال الإجراء الفردي قبل ضغط الـ Enter أو زر الإضافة
  const [procedureInput, setProcedureInput] = useState("");

  // Form State
  const [newSubject, setNewSubject] = useState({
    name: "",
    code: "",
    academicYear: 4,
    requiredCases: 10,
    enrolledStudents: 25,
    procedures: [] as string[],
  });

  useEffect(() => {
    getSubjects().then(setSubjects);
  }, []);

  const byYear = subjects.reduce<Record<number, AcademicSubject[]>>((acc, s) => {
    (acc[s.academicYear] ??= []).push(s);
    return acc;
  }, {});

  const handleAddProcedure = () => {
    const trimmed = procedureInput.trim();
    if (trimmed && !newSubject.procedures.includes(trimmed)) {
      setNewSubject({
        ...newSubject,
        procedures: [...newSubject.procedures, trimmed],
      });
      setProcedureInput("");
    }
  };

  const handleRemoveProcedure = (indexToRemove: number) => {
    setNewSubject({
      ...newSubject,
      procedures: newSubject.procedures.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const handleAddSubject = () => {
    if (!newSubject.name || !newSubject.code) return;

    const subjectToAdd: AcademicSubject = {
      id: `sub-${Date.now()}`,
      name: newSubject.name,
      code: newSubject.code,
      academicYear: newSubject.academicYear,
      requiredCases: newSubject.requiredCases,
      enrolledStudents: newSubject.enrolledStudents,
      procedures: newSubject.procedures.length > 0 ? newSubject.procedures : ["General Diagnosis"],
    };

    setSubjects([subjectToAdd, ...subjects]);
    setShowAddModal(false);
    
    // إعادة تصفير الفورم
    setNewSubject({
      name: "",
      code: "",
      academicYear: 4,
      requiredCases: 10,
      enrolledStudents: 25,
      procedures: [],
    });
    setProcedureInput("");
  };

  return (
    <div className="flex flex-col">
      <AppHeader title="Academic Configuration" subtitle="Configure courses, clinic requirements, and allowed clinical procedures" />

      <div className="p-6 space-y-8 animate-fade-in-up">
        {/* شريط الإجراءات العلوي */}
        <div className="flex justify-between items-center bg-card p-4 rounded-xl border border-[hsl(var(--color-border))] shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Dental Curriculum Map</h2>
            <p className="text-xs text-muted-foreground">Define mandatory requirements per clinical subject.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <Plus size={14} /> Add Clinical Subject
          </button>
        </div>

        {/* تقسيم المواد بحسب السنوات الدراسية (الرابعة والخامسة) */}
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
                {items.map((sub) => (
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
                      </div>

                      {/* مؤشرات الأرقام والمتطلبات الأكاديمية */}
                      <div className="grid grid-cols-2 gap-2 my-4 bg-[hsl(var(--color-raised))] p-2.5 rounded-lg border border-[hsl(var(--color-border)/0.4)]">
                        <div className="flex items-center gap-2">
                          <Hash size={13} className="text-primary" />
                          <div>
                            <p className="text-[10px] text-muted-foreground leading-none">Quota Goal</p>
                            <p className="text-xs font-bold text-foreground mt-0.5">{sub.requiredCases} Cases</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users size={13} className="text-[#6BA3BE]" />
                          <div>
                            <p className="text-[10px] text-muted-foreground leading-none">Enrolled</p>
                            <p className="text-xs font-bold text-foreground mt-0.5">{sub.enrolledStudents} Students</p>
                          </div>
                        </div>
                      </div>

                      {/* قائمة الإجراءات العلاجية المسموح تقديمها */}
                      <div className="space-y-1">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                          <Stethoscope size={10} /> Authorized Mobile Procedures
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {sub.procedures?.map((proc, i) => (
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
                ))}
                
                {items.length === 0 && (
                  <div className="col-span-full rounded-xl border border-dashed border-[hsl(var(--color-border))] p-6 text-center text-xs text-muted-foreground">
                    No clinical subjects configured for this academic group.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* مودال الإضافة وتخصيص الإجراءات بشكل ديناميكي كامل */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <BookOpen size={18} className="text-primary" /> Setup New Clinical Subject
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Subject Title</label>
                  <input
                    type="text"
                    value={newSubject.name}
                    onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                    placeholder="e.g., Endodontics II (مداواة الأسنان)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Course Code</label>
                  <input
                    type="text"
                    value={newSubject.code}
                    onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary font-mono"
                    placeholder="e.g., DENT-402"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Academic Group</label>
                  <select
                    value={newSubject.academicYear}
                    onChange={(e) => setNewSubject({ ...newSubject, academicYear: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  >
                    <option value={4}>4th Year (السنة الرابعة)</option>
                    <option value={5}>5th Year (السنة الخامسة)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Required Quota per Student</label>
                  <input
                    type="number"
                    value={newSubject.requiredCases}
                    onChange={(e) => setNewSubject({ ...newSubject, requiredCases: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Enrolled Student Count</label>
                  <input
                    type="number"
                    value={newSubject.enrolledStudents}
                    onChange={(e) => setNewSubject({ ...newSubject, enrolledStudents: Number(e.target.value) })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>


              {/* بناء وإدخال الإجراءات الطبية ديناميكياً بدلاً من التثبيت الاستاتيكي */}
              <div className="border-t border-border/60 pt-3">
                <label className="block text-xs font-semibold text-[#6BA3BE] uppercase mb-1.5">Configure Clinic Procedures</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={procedureInput}
                    onChange={(e) => setProcedureInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddProcedure(); } }}
                    className="flex-1 rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2 text-xs focus:outline-none focus:border-primary"
                    placeholder="Type procedure (e.g., Composite Filling) + hit Enter"
                  />
                  <button
                    type="button"
                    onClick={handleAddProcedure}
                    className="bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary px-3 rounded-lg text-xs font-bold transition-colors"
                  >
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3 max-h-24 overflow-y-auto bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-border/40">
                  {newSubject.procedures.map((proc, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 text-[11px] bg-primary text-[#031716] font-semibold px-2.5 py-0.5 rounded-md shadow-sm"
                    >
                      {proc}
                      <button
                        type="button"
                        onClick={() => handleRemoveProcedure(index)}
                        className="hover:bg-red-500 hover:text-white rounded-full p-0.5 transition-colors"
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  {newSubject.procedures.length === 0 && (
                    <p className="text-[11px] text-muted-foreground italic p-1">No custom procedures added yet.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)]"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSubject}
                disabled={!newSubject.name || !newSubject.code}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                Save Subject Map
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}