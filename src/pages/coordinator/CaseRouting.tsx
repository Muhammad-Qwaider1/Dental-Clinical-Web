import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { PatientCard } from "@/components/shared/PatientCard";
import { getUnassignedPatients, getStudents, getClinics } from "@/services/api";
import type { Patient, Student, Clinic } from "@/types";
import { ArrowRight, CheckCircle, Stethoscope, BookOpen, UserCheck, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";


const ACADEMIC_SUBJECTS = [
  { id: "endo_1", name: "Endodontics I (سحب عصب 1)", clinicId: "c1" },
  { id: "endo_2", name: "Endodontics II (سحب عصب 2)", clinicId: "c1" },
  { id: "perio_1", name: "Periodontics I (لثة 1)", clinicId: "c2" },
  { id: "perio_2", name: "Periodontics II (لثة 2)", clinicId: "c2" },
  { id: "fixed_1", name: "Fixed Prosthodontics I (تيجان وجسور 1)", clinicId: "c3" },
  { id: "surgery_1", name: "Oral Surgery I (جراحة 1)", clinicId: "c4" },
];

export default function CaseRouting() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedClinic, setSelectedClinic] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");

  useEffect(() => {
    getUnassignedPatients().then(setPatients);
    getStudents().then(setStudents);
    getClinics().then(c => {
      const activeClinics = c.filter(cl => cl.status === "active");
      setClinics(activeClinics);
      if (activeClinics.length > 0) setSelectedClinic(activeClinics[0].id);
    });
  }, []);

  const availableSubjects = ACADEMIC_SUBJECTS.filter(s => s.clinicId === selectedClinic);

  const handleClinicChange = (clinicId: string) => {
    setSelectedClinic(clinicId);
    const sub = ACADEMIC_SUBJECTS.find(s => s.clinicId === clinicId);
    setSelectedSubject(sub ? sub.id : "");
  };

  const handleConfirmRouting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !selectedStudentId || !selectedClinic || !selectedSubject) return;

    const student = students.find(s => s.id === selectedStudentId);
    const clinic = clinics.find(c => c.id === selectedClinic);
    const subject = ACADEMIC_SUBJECTS.find(s => s.id === selectedSubject);

    if (!student || !clinic || !subject) return;

    setPatients(prev => prev.filter(p => p.id !== selectedPatient.id));
    
    setSelectedPatient(null);
    setSelectedStudentId("");
    setSelectedSubject("");
  };

  return (
    <div className="flex flex-col h-full min-h-screen">
      <AppHeader title="Case Routing & Distribution" subtitle="Assign patients to target clinics, specific subjects, and dental students" />
      
      <div className="flex flex-1 overflow-hidden animate-fade-in-up">
        
        <div className="w-80 flex-shrink-0 border-r border-[hsl(var(--color-border))] overflow-y-auto p-4 space-y-3 bg-[hsl(var(--color-raised)/0.2)]">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 pb-1">
            Intake Queue ({patients.length})
          </p>
          {patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle size={28} className="text-primary mb-2" />
              <p className="text-sm font-semibold text-foreground">All patients routed!</p>
            </div>
          ) : (
            patients.map(p => (
              <div
                key={p.id}
                onClick={() => {
                  setSelectedPatient(p);
                  setSelectedStudentId("");
                }}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedPatient?.id === p.id ? "ring-2 ring-primary rounded-xl scale-[0.99]" : "hover:scale-[0.99]"
                )}
              >
                <PatientCard patient={p} compact />
              </div>
            ))
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-background">
          {!selectedPatient ? (
            <div className="flex h-full items-center justify-center text-center py-20">
              <div>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[hsl(var(--color-muted-bg)/0.15)] mx-auto mb-4">
                  <ArrowRight size={32} className="text-muted-foreground animate-pulse" />
                </div>
                <p className="text-base font-semibold text-foreground/60">Select a patient to route</p>
                <p className="text-sm text-muted-foreground mt-1">Choose from the intake queue on the left to begin clinical assignment</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmRouting} className="max-w-3xl space-y-6">
              
              <div className="border-b border-[hsl(var(--color-border))] pb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">
                    {selectedPatient.is_walkin ? "Walk-in" : "Mobile App"}
                  </span>
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                    selectedPatient.triageLevel === "emergency" ? "bg-red-500/20 text-red-400" :
                    selectedPatient.triageLevel === "urgent" ? "bg-orange-500/20 text-orange-400" : "bg-blue-500/20 text-cyan-400"
                  )}>
                    Triage: {selectedPatient.triageLevel}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-foreground mt-2">{selectedPatient.full_name || selectedPatient.name}</h2>
                <p className="text-sm text-primary mt-1 italic font-medium">"{selectedPatient.chiefComplaint}"</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Age & Gender", value: `${selectedPatient.age}y / ${selectedPatient.gender}` },
                  { label: "Phone Number", value: selectedPatient.phone },
                  { label: "Medical History", value: selectedPatient.medical_history || "None" },
                  { label: "Allergies", value: selectedPatient.allergies || "None" },
                ].map(r => (
                  <div key={r.label} className="rounded-lg border border-[hsl(var(--color-border))] bg-card p-3">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">{r.label}</p>
                    <p className="text-xs font-medium text-foreground truncate">{r.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-[hsl(var(--color-raised)/0.3)] rounded-xl border border-[hsl(var(--color-border))] p-4 space-y-4">
                <h3 className="text-sm font-bold text-primary flex items-center gap-1.5">
                  <Stethoscope size={16} /> 1. Target Clinic & Subject Specification
                </h3>
                
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Select Clinic (العيادة)</label>
                    <select
                      value={selectedClinic}
                      onChange={e => handleClinicChange(e.target.value)}
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                      required
                    >
                      <option value="" disabled>Choose a clinic</option>
                      {clinics.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.activeChairs}/{c.chairs} Chairs)</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-muted-foreground">Select Academic Subject (المادة الأكاديمية)</label>
                    <select
                      value={selectedSubject}
                      onChange={e => setSelectedSubject(e.target.value)}
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                      required
                    >
                      <option value="">-- Choose Subject --</option>
                      {availableSubjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#6BA3BE] flex items-center gap-1.5">
                  <BookOpen size={16} /> 2. Assign to Eligible Student
                </h3>
                
                <div className="grid gap-3 sm:grid-cols-2">
                  {students.map(s => {
                    const pct = Math.round((s.completedCases / s.requiredCases) * 100);
                    const isSelected = selectedStudentId === s.id;
                    
                    return (
                      <div
                        key={s.id}
                        onClick={() => setSelectedStudentId(s.id)}
                        className={cn(
                          "rounded-xl border p-4 cursor-pointer transition-all flex flex-col justify-between space-y-3 bg-card",
                          isSelected 
                            ? "border-primary ring-2 ring-primary/20 bg-[hsl(var(--color-primary)/0.04)]" 
                            : "border-[hsl(var(--color-border))] hover:border-primary/40 hover:bg-[hsl(var(--color-primary)/0.02)]"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                              isSelected ? "bg-primary text-[#031716]" : "bg-[hsl(var(--color-primary)/0.15)] text-primary"
                            )}>
                              {s.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-foreground">{s.name}</p>
                              <p className="text-xs text-muted-foreground">Year {s.academicYear} · Group {s.id.slice(-1)}</p>
                            </div>
                          </div>
                          {isSelected && <UserCheck size={16} className="text-primary" />}
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-muted-foreground">Clinical Requirement Progress</span>
                            <span className="text-primary font-semibold">{s.completedCases}/{s.requiredCases} ({pct}%)</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[hsl(var(--color-muted-bg)/0.2)] overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

<div className="flex items-center justify-end gap-3 border-t border-[hsl(var(--color-border)/0.5)] pt-4 mt-6">
  {selectedStudentId && !selectedSubject && (
    <p className="text-xs text-amber-400 flex items-center gap-1 mr-auto animate-pulse">
      <AlertCircle size={14} /> Please select an academic subject to finalize routing.
    </p>
  )}
  <button
    type="button"
    onClick={() => {
      setSelectedPatient(null);
      setSelectedStudentId("");
    }}
    className="rounded-lg border border-[hsl(var(--color-border))] px-4 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-[hsl(var(--color-raised)/0.3)] transition-colors"
  >
    Cancel
  </button>
  <button
    type="submit"
    disabled={!selectedStudentId || !selectedClinic || !selectedSubject}
    className={cn(
      "flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-all duration-200",
      (!selectedStudentId || !selectedClinic || !selectedSubject)
        ? "bg-transparent border border-[hsl(var(--color-border))] text-muted-foreground/40 cursor-not-allowed"
        : "bg-primary text-[#031716] hover:bg-[#6BA3BE] shadow-lg shadow-primary/10 cursor-pointer"
    )}
  >
    Confirm & Route Case
  </button>
</div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}