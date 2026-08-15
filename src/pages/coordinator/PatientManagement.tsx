import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import type { Patient } from "@/types";
import {
  Search,
  UserPlus,
  LayoutGrid,
  List,
  Smartphone,
  UserCheck,
  X,
  Save,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getPatients,
  updatePatientMedicalRecords,
  registerWalkInPatient,
  type RegisterWalkInPayload,
} from "@/services/api";

export default function PatientManagement() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "table">("table");

  // 1. View & Edit Patient
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Patient>>({});

  // 2. Register Walk-in Patient
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState<Partial<Patient>>({
    full_name: "",
    phone: "",
    age: 20,
    gender: "male",
    chiefComplaint: "",
    medical_history: "None",
    allergies: "None",
    current_medications: "None",
  });

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  const handleOpenProfile = (patient: Patient) => {
    setSelectedPatient(patient);
    setEditForm({ ...patient });
    setIsModalOpen(true);
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      await updatePatientMedicalRecords(selectedPatient.id, {
        medical_history: editForm.medical_history || "",
        allergies: editForm.allergies || "",
        current_medications: editForm.current_medications || "",
      });

      setPatients((prev) =>
        prev.map((p) =>
          p.id === selectedPatient.id ? ({ ...p, ...editForm } as Patient) : p,
        ),
      );
      setIsModalOpen(false);
      setSelectedPatient(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update medical records. Check Network tab.");
    }
  };

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const calculatedYear =
        new Date().getFullYear() - (Number(registerForm.age) || 20);
      const formattedDob = `${calculatedYear}-01-01`;

      const payload: RegisterWalkInPayload = {
        patientInfo: {
          full_name: registerForm.full_name || "Unknown Patient",
          phone: registerForm.phone || "",
          dateOfBirth: formattedDob,
          gender: (registerForm.gender as "male" | "female") || "male",
          medical_history: registerForm.medical_history || "None",
          current_medications: registerForm.current_medications || "None",
          allergies: registerForm.allergies || "None",
        },
        symptoms:
          registerForm.chiefComplaint || "Patient complains of dental pain",
        chiefComplaint:
          registerForm.chiefComplaint || "Routine walk-in evaluation",
      };

      await registerWalkInPatient(payload);

      const updatedPatients = await getPatients();
      setPatients(updatedPatients);

      setIsRegisterModalOpen(false);
      setRegisterForm({
        full_name: "",
        phone: "",
        age: 20,
        gender: "male",
        chiefComplaint: "",
        medical_history: "None",
        allergies: "None",
        current_medications: "None",
      });
    } catch (err) {
      console.error("Failed to register patient:", err);
      alert(
        "فشل في تسجيل المريض. يرجى التحقق من البيانات المدخلة وطبيعة استجابة السيرفر.",
      );
    }
  };

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      (p.full_name ?? "").toLowerCase().includes(q) ||
      (p.phone ?? "").toLowerCase().includes(q) ||
      (p.medical_history ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col relative min-h-screen">
      <AppHeader
        title="Patient Management"
        subtitle="Intake, profile management, and directory"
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
        {/* Search & View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, complaints, history..."
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[hsl(var(--color-border))] bg-card p-1">
            <button
              onClick={() => setView("table")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "table"
                  ? "bg-[hsl(var(--color-primary)/0.15)] text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
              title="Table View"
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setView("grid")}
              className={cn(
                "p-1.5 rounded-md transition-colors",
                view === "grid"
                  ? "bg-[hsl(var(--color-primary)/0.15)] text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
              title="Grid View"
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center text-muted-foreground text-sm">
            No patients found.
          </div>
        ) : view === "table" ? (
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.5)]">
                  {[
                    "Patient",
                    "Source",
                    "Medical History",
                    "Allergies",
                    "Assigned To",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-primary whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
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
                          <p className="font-medium text-foreground">
                            {p.full_name || "Unknown Patient"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {p.phone}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.is_walkin ? (
                        <span className="flex items-center gap-1 text-xs text-amber-500 font-medium whitespace-nowrap">
                          <UserCheck size={13} /> Walk-in
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-cyan-400 font-medium whitespace-nowrap">
                          <Smartphone size={13} /> Mobile App
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 min-w-[200px] max-w-[280px]">
                      <p
                        className="text-xs text-foreground/90 line-clamp-2 break-words"
                        title={p.medical_history || "None"}
                      >
                        {p.medical_history || "None"}
                      </p>
                    </td>
                    <td className="px-4 py-3 min-w-[200px] max-w-[280px]">
                      <p
                        className="text-xs text-red-400/90 line-clamp-2 break-words font-medium"
                        title={p.allergies || "None"}
                      >
                        {p.allergies || "None"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-foreground/80 text-sm">
                      {p.assignedStudentName ?? (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenProfile(p)}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-[hsl(var(--color-border))] text-primary hover:bg-[hsl(var(--color-primary)/0.1)] transition-colors whitespace-nowrap"
                        >
                          <Edit3 size={12} /> View Profile
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 flex flex-col justify-between space-y-4 hover:border-primary/40 transition-all shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold">
                      {(p.full_name || "P").charAt(0)}
                    </div>
                    <div>
                      <h4
                        className="text-sm font-semibold text-foreground truncate max-w-[150px]"
                        title={p.full_name}
                      >
                        {p.full_name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        {p.age}y · {p.gender}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-foreground/80 italic line-clamp-2">
                    "{p.chiefComplaint}"
                  </p>

                  <div className="space-y-1.5 pt-1 border-t border-[hsl(var(--color-border)/0.5)]">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="font-medium text-foreground/70">
                        Phone:
                      </span>{" "}
                      {p.phone}
                    </p>
                    {p.assignedStudentName && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/70">
                          Student:
                        </span>{" "}
                        <span className="text-primary">
                          {p.assignedStudentName}
                        </span>
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="font-medium text-foreground/70">
                        Source:
                      </span>
                      {p.is_walkin ? "Walk-in" : "Mobile App"}
                    </p>
                  </div>
                  <div className="space-y-1.5 pt-1 border-t border-[hsl(var(--color-border)/0.5)]">
                    <p
                      className="text-xs text-muted-foreground line-clamp-2 break-words"
                      title={p.medical_history || "None"}
                    >
                      <span className="font-medium text-foreground/70">
                        Med:
                      </span>{" "}
                      {p.medical_history || "None"}
                    </p>
                    <p
                      className="text-xs text-red-400/90 line-clamp-2 break-words"
                      title={p.allergies || "None"}
                    >
                      <span className="font-medium text-foreground/70">
                        Allergy:
                      </span>{" "}
                      {p.allergies || "None"}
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
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="px-4 py-2 text-xs text-muted-foreground">
          Showing {filtered.length} of {patients.length} patients
        </div>
      </div>

      {/* ── MODAL 1: VIEW & EDIT PATIENT PROFILE ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="text-base font-bold text-primary">
                  Patient Medical Profile
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveChanges} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editForm.full_name || ""}
                    readOnly
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground opacity-70 cursor-not-allowed"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editForm.phone || ""}
                    readOnly
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground opacity-70 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Medical History
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.medical_history || ""}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        medical_history: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Allergies
                    </label>
                    <textarea
                      rows={2}
                      value={editForm.allergies || ""}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          allergies: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Current Medications
                    </label>
                    <textarea
                      rows={2}
                      value={editForm.current_medications || ""}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          current_medications: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
                >
                  <Save size={14} /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: REGISTER NEW WALK-IN PATIENT ── */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="text-base font-bold text-primary">
                  Register New Walk-in Patient
                </h3>
                <p className="text-xs text-muted-foreground">
                  Add patient arriving directly at the clinic admission office
                </p>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleRegisterPatient} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="First & Last Name"
                    value={registerForm.full_name}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        full_name: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+9639..."
                    value={registerForm.phone}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Age
                  </label>
                  <input
                    type="number"
                    value={registerForm.age}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        age: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Gender
                  </label>
                  <select
                    value={registerForm.gender}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        gender: e.target.value as "male" | "female",
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-raised))] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">
                  Medical History Intake
                </h4>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Medical History / Chronic Diseases
                  </label>
                  <textarea
                    rows={2}
                    value={registerForm.medical_history}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        medical_history: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Allergies
                    </label>
                    <textarea
                      rows={2}
                      value={registerForm.allergies}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          allergies: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Current Medications
                    </label>
                    <textarea
                      rows={2}
                      value={registerForm.current_medications}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          current_medications: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
                >
                  <UserPlus size={14} /> Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}