import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { PatientStatusBadge } from "@/components/shared/StatusBadge";
import { getPatients } from "@/services/api";
import type { Patient, PatientStatus } from "@/types";
import { Search, Filter, UserPlus, LayoutGrid, List, Smartphone, UserCheck, X, Save, Edit3, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_FILTERS: { label: string; value: PatientStatus | "all" }[] = [
  { label: "All",          value: "all"          },
  { label: "Unassigned",   value: "unassigned"   },
  { label: "Assigned",     value: "assigned"     },
  { label: "In Treatment", value: "in_treatment" },
  { label: "Completed",    value: "completed"    },
];

const MOCK_STUDENTS = [
  { id: "st-1", name: "جعفر غانم", academicYear: 5, completedCases: 8, requiredCases: 12 },
  { id: "st-2", name: "رشا الملا", academicYear: 5, completedCases: 11, requiredCases: 12 },
  { id: "st-3", name: "فادي حمود", academicYear: 4, completedCases: 4, requiredCases: 8 },
];

export default function PatientManagement() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filter, setFilter] = useState<PatientStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "table">("table");
  
  // 1. view Patients
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Patient>>({});

  // 2. (Walk-in)
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState<Partial<Patient>>({
    full_name: "",
    phone: "",
    age: 20,
    gender: "male",
    chiefComplaint: "",
    medical_history: "None",
    allergies: "None",
    current_medications: "None"
  });

  // 3. (Re-assignment)
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [patientToReassign, setPatientToReassign] = useState<Patient | null>(null);

  useEffect(() => { 
    getPatients().then(setPatients); 
  }, []);

  const handleOpenProfile = (patient: Patient) => {
    setSelectedPatient(patient);
    setEditForm({ ...patient });
    setIsModalOpen(true);
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    setPatients(prev => prev.map(p => p.id === selectedPatient.id ? { ...p, ...editForm } as Patient : p));
    setIsModalOpen(false);
    setSelectedPatient(null);
  };

  const handleRegisterPatient = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newPatient: Patient = {
      id: `p-${Math.floor(Math.random() * 900) + 100}`,
      full_name: registerForm.full_name || "Unknown Patient",
      phone: registerForm.phone || "",
      is_walkin: true,
      medical_history: registerForm.medical_history || "None",
      allergies: registerForm.allergies || "None",
      current_medications: registerForm.current_medications || "None",
      created_at: new Date().toISOString(),
      age: Number(registerForm.age) || 20,
      gender: registerForm.gender as "male" | "female",
      chiefComplaint: registerForm.chiefComplaint || "",
      status: "unassigned",
      triageLevel: "routine"
    };

    setPatients(prev => [newPatient, ...prev]);
    setIsRegisterModalOpen(false);
    
    setRegisterForm({
      full_name: "",
      phone: "",
      age: 20,
      gender: "male",
      chiefComplaint: "",
      medical_history: "None",
      allergies: "None",
      current_medications: "None"
    });
  };

  const handleConfirmReassign = (studentId: string, reason: string) => {
    if (!patientToReassign) return;
    
    const selectedStudent = MOCK_STUDENTS.find(s => s.id === studentId);
    
    setPatients(prev => prev.map(p => {
      if (p.id === patientToReassign.id) {
        return {
          ...p,
          assignedStudentName: selectedStudent ? selectedStudent.name : "New Student",
        };
      }
      return p;
    }));

    setIsReassignOpen(false);
    setPatientToReassign(null);
  };

  const filtered = patients.filter(p => {
    const matchStatus = filter === "all" || p.status === filter;
    const q = search.toLowerCase();
    
    const matchSearch = !q || 
      (p.full_name ?? "").toLowerCase().includes(q) || 
      (p.chiefComplaint ?? "").toLowerCase().includes(q) || 
      (p.assignedStudentName ?? "").toLowerCase().includes(q) ||
      (p.medical_history ?? "").toLowerCase().includes(q);
      
    return matchStatus && matchSearch;
  });

  return (
    <div className="flex flex-col relative min-h-screen">
      <AppHeader
        title="Patient Management"
        subtitle="Intake, profile management, and assignment"
        actions={
          <button 
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <UserPlus size={14} /> Register Patient
          </button>
        }
      />
      
      <div className="p-6 space-y-4 animate-fade-in-up">
        {/* Filters & View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, complaints, history..."
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Filter size={14} className="text-muted-foreground" />
              {STATUS_FILTERS.map(f => (
                <button
                  key={f.value}
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                    filter === f.value
                      ? "bg-primary text-[#031716]"
                      : "border border-[hsl(var(--color-border))] text-muted-foreground hover:border-primary hover:text-primary",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* View Toggler */}
          <div className="flex items-center gap-1 rounded-lg border border-[hsl(var(--color-border))] bg-card p-1">
            <button
              onClick={() => setView("table")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "table" ? "bg-[hsl(var(--color-primary)/0.15)] text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              title="Table View"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "grid" ? "bg-[hsl(var(--color-primary)/0.15)] text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>

        {/* Dynamic View Presentation */}
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center text-muted-foreground text-sm">
            No patients found.
          </div>
        ) : view === "table" ? (
          /* Table View Mode */
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)]">
                  {["Patient", "Source", "Medical History & Allergies", "Assigned To", "Status", "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr
                    key={p.id}
                    className="border-b border-[hsl(var(--color-border)/0.4)] hover:bg-[hsl(var(--color-muted-bg)/0.08)] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold flex-shrink-0">
                          {(p.full_name || "P").charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{p.full_name || "Unknown Patient"}</p>
                          <p className="text-xs text-muted-foreground">{p.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.is_walkin ? (
                        <span className="flex items-center gap-1 text-xs text-amber-500 font-medium">
                          <UserCheck size={13} /> Walk-in
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-cyan-400 font-medium">
                          <Smartphone size={13} /> Mobile App
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-[240px]">
                      <p className="text-xs text-foreground/90 truncate">
                        <span className="text-muted-foreground font-medium">Med:</span> {p.medical_history || "None"}
                      </p>
                      <p className="text-xs text-red-400/90 truncate mt-0.5">
                        <span className="text-muted-foreground font-medium">Allergy:</span> {p.allergies || "None"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-foreground/80 text-sm">
                      {p.assignedStudentName ?? <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-3"><PatientStatusBadge status={p.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleOpenProfile(p)}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-[hsl(var(--color-border))] text-primary hover:bg-[hsl(var(--color-primary)/0.1)] transition-colors"
                        >
                          <Edit3 size={12} /> View Profile
                        </button>
                        
                        {/* زر إعادة التوزيع الذكي داخل الجدول */}
                        {(p.status === "assigned" || p.status === "in_treatment") && (
                          <button
                            onClick={() => {
                              setPatientToReassign(p);
                              setIsReassignOpen(true);
                            }}
                            className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 border border-amber-500/20 px-2.5 py-1 rounded-md bg-amber-500/5 transition-colors"
                            title="Re-assign to another student"
                          >
                            <ArrowLeftRight size={12} /> Re-assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Grid View Mode */
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map(p => (
              <div 
                key={p.id} 
                className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 flex flex-col justify-between space-y-4 hover:border-primary/40 transition-all shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold">
                        {(p.full_name || "P").charAt(0)}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-foreground truncate max-w-[120px]">{p.full_name}</h4>
                        <p className="text-[11px] text-muted-foreground">{p.age}y · {p.gender}</p>
                      </div>
                    </div>
                    <PatientStatusBadge status={p.status} />
                  </div>
                  
                  <p className="text-xs text-foreground/80 italic line-clamp-2">"{p.chiefComplaint}"</p>
                  
                  <div className="space-y-1.5 pt-1 border-t border-[hsl(var(--color-border)/0.5)]">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="font-medium text-foreground/70">Phone:</span> {p.phone}
                    </p>
                    {p.assignedStudentName && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/70">Student:</span> <span className="text-primary">{p.assignedStudentName}</span>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="font-medium text-foreground/70">Source:</span> 
                      {p.is_walkin ? "Walk-in" : "Mobile App"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-auto">
                  <button 
                    onClick={() => handleOpenProfile(p)}
                    className="w-full text-center py-1.5 text-xs font-semibold rounded-lg bg-[hsl(var(--color-primary)/0.1)] text-primary hover:bg-[hsl(var(--color-primary)/0.2)] transition-colors"
                  >
                    View Profile →
                  </button>

                  {/* زر إعادة التوزيع الذكي داخل الكارد */}
                  {(p.status === "assigned" || p.status === "in_treatment") && (
                    <button
                      onClick={() => {
                        setPatientToReassign(p);
                        setIsReassignOpen(true);
                      }}
                      className="w-full flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-lg border border-amber-500/30 text-amber-400 bg-amber-500/5 hover:bg-amber-500/10 transition-colors"
                    >
                      <ArrowLeftRight size={12} /> Re-assign Case
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Stats Counter */}
        <div className="px-4 py-2 text-xs text-muted-foreground">
          Showing {filtered.length} of {patients.length} patients
        </div>
      </div>

      {/* ── MODAL 1: VIEW & EDIT PATIENT PROFILE ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="text-base font-bold text-primary">Patient Medical Profile</h3>
                <p className="text-xs text-muted-foreground">Review and complete database registration fields</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveChanges} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                  <input type="text" value={editForm.full_name || ""} onChange={e => setEditForm(prev => ({ ...prev, full_name: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                  <input type="text" value={editForm.phone || ""} onChange={e => setEditForm(prev => ({ ...prev, phone: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary" required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Chief Complaint</label>
                <textarea rows={2} value={editForm.chiefComplaint || ""} onChange={e => setEditForm(prev => ({ ...prev, chiefComplaint: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-none" required />
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">Database Clinical Fields</h4>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Medical History</label>
                  <input type="text" value={editForm.medical_history || ""} onChange={e => setEditForm(prev => ({ ...prev, medical_history: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Allergies</label>
                    <input type="text" value={editForm.allergies || ""} onChange={e => setEditForm(prev => ({ ...prev, allergies: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Current Medications</label>
                    <input type="text" value={editForm.current_medications || ""} onChange={e => setEditForm(prev => ({ ...prev, current_medications: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"><Save size={14} /> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: REGISTER NEW WALK-IN PATIENT ── */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="text-base font-bold text-primary">Register New Walk-in Patient</h3>
                <p className="text-xs text-muted-foreground">Add patient arriving directly at the clinic admission office</p>
              </div>
              <button onClick={() => setIsRegisterModalOpen(false)} className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleRegisterPatient} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                  <input type="text" placeholder="First & Last Name" value={registerForm.full_name} onChange={e => setRegisterForm(prev => ({ ...prev, full_name: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                  <input type="text" placeholder="+9639..." value={registerForm.phone} onChange={e => setRegisterForm(prev => ({ ...prev, phone: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Age</label>
                  <input type="number" value={registerForm.age} onChange={e => setRegisterForm(prev => ({ ...prev, age: Number(e.target.value) }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Gender</label>
                  <select value={registerForm.gender} onChange={e => setRegisterForm(prev => ({ ...prev, gender: e.target.value as "male" | "female" }))} className="w-full rounded-md border border-[hsl(var(--color-raised))] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Chief Complaint</label>
                <textarea rows={2} placeholder="Describe the main dental problem/pain..." value={registerForm.chiefComplaint} onChange={e => setRegisterForm(prev => ({ ...prev, chiefComplaint: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-none" required />
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">Medical History Intake</h4>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Medical History / Chronic Diseases</label>
                  <input type="text" value={registerForm.medical_history} onChange={e => setRegisterForm(prev => ({ ...prev, medical_history: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Allergies</label>
                    <input type="text" value={registerForm.allergies} onChange={e => setRegisterForm(prev => ({ ...prev, allergies: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Current Medications</label>
                    <input type="text" value={registerForm.current_medications} onChange={e => setRegisterForm(prev => ({ ...prev, current_medications: e.target.value }))} className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
                <button type="button" onClick={() => setIsRegisterModalOpen(false)} className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
                <button type="submit" className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"><UserPlus size={14} /> Register</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 3: RE-ASSIGN CASE TO ANOTHER STUDENT ── */}
      <ReassignModal
        isOpen={isReassignOpen}
        patient={patientToReassign}
        students={MOCK_STUDENTS}
        onClose={() => {
          setIsReassignOpen(false);
          setPatientToReassign(null);
        }}
        onConfirm={handleConfirmReassign}
      />
    </div>
  );
}

interface ReassignModalProps {
  isOpen: boolean;
  patient: Patient | null;
  onClose: () => void;
  onConfirm: (studentId: string, reason: string) => void;
  students: any[];
}

function ReassignModal({ isOpen, patient, onClose, onConfirm, students }: ReassignModalProps) {
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedStudentId("");
      setReason("");
    }
  }, [isOpen]);

  if (!isOpen || !patient) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in">
        <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-2">
          <div>
            <h3 className="text-base font-bold text-foreground">Re-assign Patient Case</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Transfer <span className="text-primary font-semibold">{patient.full_name}</span> to another clinical student
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="rounded-lg bg-[hsl(var(--color-raised)/0.3)] p-3 border border-[hsl(var(--color-border)/0.5)] text-xs space-y-1">
          <span className="text-muted-foreground">Current Assignment:</span>{" "}
          <span className="text-amber-400 font-medium">{patient.assignedStudentName || "Unspecified Student"}</span>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Select New Student</label>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)] px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary"
            required
          >
            <option value="">-- Choose Eligible Student --</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Year {s.academicYear} · Progress: {s.completedCases}/{s.requiredCases})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Reason for Re-assignment</label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Student absence, case complexity exceeded student level..."
            className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)] px-3 py-1.5 text-xs text-foreground resize-none focus:outline-none focus:border-primary"
            required
          />
        </div>

        
        <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedStudentId || !reason}
            onClick={() => onConfirm(selectedStudentId, reason)}
            className={cn(
              "rounded-lg px-4 py-2 text-xs font-semibold transition-all",
              (!selectedStudentId || !reason)
                ? "bg-transparent border border-[hsl(var(--color-border))] text-muted-foreground/30 cursor-not-allowed"
                : "bg-primary text-[#031716] hover:bg-[#6BA3BE]"
            )}
          >
            Confirm Re-assignment
          </button>
        </div>
      </div>
    </div>
  );
}