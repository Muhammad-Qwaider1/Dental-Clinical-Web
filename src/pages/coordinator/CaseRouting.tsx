import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { PatientCard } from "@/components/shared/PatientCard";
import { getUnassignedPatients, getStudents, getClinics } from "@/services/api";
import type { Patient, Student, Clinic } from "@/types";
import { ArrowRight, CheckCircle } from "lucide-react";

export default function CaseRouting() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [assigned, setAssigned] = useState<Set<string>>(new Set());

  useEffect(() => {
    getUnassignedPatients().then(setPatients);
    getStudents().then(setStudents);
    getClinics().then(c => setClinics(c.filter(cl => cl.status === "active")));
  }, []);

  const handleAssign = (studentId: string, clinicId: string) => {
    if (!selectedPatient) return;
    const student = students.find(s => s.id === studentId);
    const clinic = clinics.find(c => c.id === clinicId);
    if (!student || !clinic) return;
    setAssigned(prev => new Set([...prev, selectedPatient.id]));
    setPatients(prev => prev.filter(p => p.id !== selectedPatient.id));
    setSelectedPatient(null);
  };

  return (
    <div className="flex flex-col h-full">
      <AppHeader title="Case Routing" subtitle="Assign unassigned patients to students and clinics" />
      <div className="flex flex-1 overflow-hidden animate-fade-in-up">
        {/* Patient queue */}
        <div className="w-80 flex-shrink-0 border-r border-[hsl(var(--color-border))] overflow-y-auto p-4 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 pb-1">
            Intake Queue ({patients.length})
          </p>
          {patients.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle size={28} className="text-primary mb-2" />
              <p className="text-sm font-semibold text-foreground">All patients routed!</p>
            </div>
          )}
          {patients.map(p => (
            <div
              key={p.id}
              onClick={() => setSelectedPatient(p)}
              className={selectedPatient?.id === p.id ? "ring-2 ring-primary/50 rounded-xl" : ""}
            >
              <PatientCard patient={p} compact />
            </div>
          ))}
        </div>

        {/* Assignment panel */}
        <div className="flex-1 overflow-y-auto p-6">
          {!selectedPatient ? (
            <div className="flex h-full items-center justify-center text-center">
              <div>
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[hsl(var(--color-muted-bg)/0.15)] mx-auto mb-4">
                  <ArrowRight size={32} className="text-muted-foreground" />
                </div>
                <p className="text-base font-semibold text-foreground/60">Select a patient to assign</p>
                <p className="text-sm text-muted-foreground mt-1">Choose from the intake queue on the left</p>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl space-y-6">
              <div>
                <h2 className="text-xl font-bold text-foreground">{selectedPatient.name}</h2>
                <p className="text-sm text-muted-foreground mt-0.5 italic">"{selectedPatient.chiefComplaint}"</p>
              </div>

              {/* Patient info */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Age",   value: `${selectedPatient.age} years` },
                  { label: "Gender", value: selectedPatient.gender },
                  { label: "Phone",  value: selectedPatient.phone },
                  { label: "Triage", value: selectedPatient.triageLevel.toUpperCase() },
                ].map(r => (
                  <div key={r.label} className="rounded-lg border border-[hsl(var(--color-border))] bg-card px-4 py-3">
                    <p className="text-xs text-muted-foreground mb-0.5">{r.label}</p>
                    <p className="text-sm font-medium text-foreground">{r.value}</p>
                  </div>
                ))}
              </div>

              {/* Assign to student */}
              <div>
                <p className="text-sm font-semibold text-[#6BA3BE] mb-3">Assign to Student</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {students.map(s => {
                    const pct = Math.round((s.completedCases / s.requiredCases) * 100);
                    return (
                      <div
                        key={s.id}
                        className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 cursor-pointer hover:border-primary/50 hover:bg-[hsl(var(--color-primary)/0.05)] transition-all"
                        onClick={() => handleAssign(s.id, clinics[0]?.id ?? "")}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-foreground">{s.name}</p>
                            <p className="text-xs text-muted-foreground">Year {s.academicYear}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Case load</span>
                          <span className="text-primary font-semibold">{pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[hsl(var(--color-muted-bg)/0.2)]">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Clinics */}
              <div>
                <p className="text-sm font-semibold text-[#6BA3BE] mb-3">Target Clinic</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {clinics.slice(0, 4).map(c => (
                    <div key={c.id} className="flex items-center gap-3 rounded-xl border border-[hsl(var(--color-border))] bg-card px-4 py-3 hover:border-primary/50 transition-colors">
                      <span className="h-2 w-2 rounded-full bg-[#0C969C] flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.activeChairs}/{c.chairs} chairs available</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}