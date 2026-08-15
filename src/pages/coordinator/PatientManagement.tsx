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
  AlertCircle,
  User,
  Activity,
  Pill,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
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

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // 1. View & Edit Patient
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Patient>>({});

  // 2. Register Walk-in Patient State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    full_name: "",
    phone: "",
    dateOfBirth: "1990-01-01",
    gender: "female" as "male" | "female",
    medical_history: "",
    current_medications: "",
    allergies: "",
    symptoms: "",
    chiefComplaint: "",
  });

  useEffect(() => {
    getPatients().then(setPatients);
  }, []);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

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
      const payload: RegisterWalkInPayload = {
        patientInfo: {
          full_name: registerForm.full_name || "Unknown Patient",
          phone: registerForm.phone || "",
          dateOfBirth: registerForm.dateOfBirth || "1990-01-01",
          gender: registerForm.gender,
          medical_history: registerForm.medical_history,
          current_medications: registerForm.current_medications,
          allergies: registerForm.allergies,
        },
        symptoms: registerForm.symptoms,
        chiefComplaint: registerForm.chiefComplaint,
      };

      await registerWalkInPatient(payload);

      const updatedPatients = await getPatients();
      setPatients(updatedPatients);

      setIsRegisterModalOpen(false);
      setRegisterForm({
        full_name: "",
        phone: "",
        dateOfBirth: "1990-01-01",
        gender: "female",
        medical_history: "",
        current_medications: "",
        allergies: "",
        symptoms: "",
        chiefComplaint: "",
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
      (p.medical_history ?? "").toLowerCase().includes(q) ||
      (p.chiefComplaint ?? "").toLowerCase().includes(q) ||
      (p.symptoms ?? "").toLowerCase().includes(q)
    );
  });

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedPatients = filtered.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="flex flex-col relative min-h-screen">
      <AppHeader
        title="Patient Management"
        subtitle="Intake, profile management, and directory"
        actions={
          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors shadow-sm"
          >
            <UserPlus size={15} /> Register Patient
          </button>
        }
      />

      <div className="p-6 space-y-4 animate-fade-in-up">
        {/* Search & View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative flex-1 min-w-[240px] max-w-sm">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, complaints, symptoms, history..."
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
          /* TABLE VIEW */
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.6)]">
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    Patient Info
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    Source
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary min-w-[200px]">
                    Chief Complaint & Symptoms
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary min-w-[220px]">
                    Medical History & Meds
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary">
                    Assigned To
                  </th>
                  <th className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-primary text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--color-border)/0.4)]">
                {paginatedPatients.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-[hsl(var(--color-muted-bg)/0.12)] transition-colors"
                  >
                    {/* 1. Patient Info */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-xs font-bold flex-shrink-0 border border-[hsl(var(--color-primary)/0.25)]">
                          {(p.full_name || "P").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground text-sm leading-snug">
                            {p.full_name || "Unknown Patient"}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <span>{p.phone || "—"}</span>
                            <span>•</span>
                            <span className="capitalize">
                              {p.age > 0 ? `${p.age}y` : ""} {p.gender}
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* 2. Source Badge */}
                    <td className="px-4 py-3 align-middle">
                      {p.is_walkin ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                          <UserCheck size={12} /> Walk-in
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 whitespace-nowrap">
                          <Smartphone size={12} /> Mobile App
                        </span>
                      )}
                    </td>

                    {/* 3. Chief Complaint & Symptoms */}
                    <td className="px-4 py-3 align-middle">
                      <div className="space-y-1 max-w-xs">
                        <p
                          className="text-xs text-foreground/90 font-medium line-clamp-2 leading-relaxed"
                          title={p.chiefComplaint || p.symptoms || "No chief complaint recorded"}
                        >
                          {p.chiefComplaint || p.symptoms || (
                            <span className="text-muted-foreground italic">No complaint recorded</span>
                          )}
                        </p>
                      </div>
                    </td>

                    {/* 4. Medical Records (History, Meds, Allergies) */}
                    <td className="px-4 py-3 align-middle">
                      <div className="space-y-1 text-xs max-w-xs">
                        {p.medical_history && (
                          <div className="flex items-start gap-1 text-muted-foreground truncate" title={p.medical_history}>
                            <Activity size={12} className="mt-0.5 text-primary flex-shrink-0" />
                            <span className="truncate">{p.medical_history}</span>
                          </div>
                        )}
                        {p.current_medications && (
                          <div className="flex items-start gap-1 text-muted-foreground truncate" title={p.current_medications}>
                            <Pill size={12} className="mt-0.5 text-cyan-400 flex-shrink-0" />
                            <span className="truncate">{p.current_medications}</span>
                          </div>
                        )}
                        {p.allergies && p.allergies.toLowerCase() !== "none" && (
                          <div className="flex items-start gap-1 text-red-400 font-medium truncate" title={p.allergies}>
                            <ShieldAlert size={12} className="mt-0.5 flex-shrink-0" />
                            <span className="truncate">{p.allergies}</span>
                          </div>
                        )}
                        {!p.medical_history && !p.current_medications && (!p.allergies || p.allergies.toLowerCase() === "none") && (
                          <span className="text-muted-foreground/60 text-xs">—</span>
                        )}
                      </div>
                    </td>

                    {/* 5. Assigned To */}
                    <td className="px-4 py-3 align-middle whitespace-nowrap">
                      {p.assignedStudentName ? (
                        <span className="inline-flex items-center gap-1 text-xs text-foreground bg-[hsl(var(--color-raised))] px-2.5 py-1 rounded-md border border-[hsl(var(--color-border))]">
                          <User size={12} className="text-primary" />
                          {p.assignedStudentName}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground/70 italic">Unassigned</span>
                      )}
                    </td>

                    {/* 6. Actions */}
                    <td className="px-4 py-3 align-middle text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenProfile(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[hsl(var(--color-border))] text-primary hover:bg-[hsl(var(--color-primary)/0.12)] hover:border-primary/40 transition-all shadow-sm"
                      >
                        <Edit3 size={13} /> View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* GRID VIEW */
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedPatients.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 flex flex-col justify-between space-y-3 hover:border-primary/50 transition-all shadow-sm hover:shadow-md"
              >
                {/* Header */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--color-primary)/0.15)] text-primary text-sm font-bold flex-shrink-0 border border-[hsl(var(--color-primary)/0.2)]">
                        {(p.full_name || "P").charAt(0).toUpperCase()}
                      </div>
                      <div className="overflow-hidden">
                        <h4
                          className="text-sm font-bold text-foreground truncate"
                          title={p.full_name}
                        >
                          {p.full_name || "Unknown Patient"}
                        </h4>
                        <p className="text-xs text-muted-foreground truncate">
                          {p.phone}
                        </p>
                      </div>
                    </div>

                    {/* Source Badge */}
                    {p.is_walkin ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 flex-shrink-0">
                        Walk-in
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex-shrink-0">
                        Mobile
                      </span>
                    )}
                  </div>

                  {/* Details Pill */}
                  <div className="text-[11px] text-muted-foreground bg-[hsl(var(--color-raised)/0.5)] px-2.5 py-1 rounded-md flex items-center justify-between">
                    <span>Age: <strong className="text-foreground">{p.age > 0 ? `${p.age}y` : "—"}</strong></span>
                    <span>Gender: <strong className="text-foreground capitalize">{p.gender}</strong></span>
                  </div>

                  {/* Complaint & Medical History */}
                  <div className="space-y-2 pt-2 border-t border-[hsl(var(--color-border)/0.5)] text-xs">
                    <div>
                      <span className="text-[11px] font-semibold text-primary block mb-0.5">
                        Chief Complaint
                      </span>
                      <p className="text-foreground/90 line-clamp-2 text-xs leading-snug">
                        {p.chiefComplaint || p.symptoms || "No complaint recorded"}
                      </p>
                    </div>

                    {p.allergies && p.allergies.toLowerCase() !== "none" && (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-md p-1.5 flex items-center gap-1.5 text-red-400 text-[11px]">
                        <AlertCircle size={13} className="flex-shrink-0" />
                        <span className="truncate font-medium">Allergies: {p.allergies}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-[hsl(var(--color-border)/0.5)] space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Assigned To:</span>
                    <span className="font-semibold text-foreground truncate max-w-[120px]">
                      {p.assignedStudentName || "Unassigned"}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenProfile(p)}
                    className="w-full text-center py-2 text-xs font-semibold rounded-lg bg-[hsl(var(--color-primary)/0.12)] text-primary hover:bg-primary hover:text-[#031716] transition-all"
                  >
                    View Profile →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-card p-3 rounded-xl border border-[hsl(var(--color-border))] mt-4 text-xs shadow-sm">
            <span className="text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {indexOfFirstItem + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-foreground">
                {Math.min(indexOfLastItem, filtered.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {filtered.length}
              </span>{" "}
              patients
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-raised))] transition-colors disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      "w-7 h-7 font-medium rounded-md transition-colors",
                      currentPage === page
                        ? "bg-primary text-[#031716] font-bold"
                        : "text-muted-foreground hover:bg-[hsl(var(--color-raised)]",
                    )}
                  >
                    {page}
                  </button>
                ),
              )}
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-raised))] transition-colors disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: VIEW & EDIT PATIENT PROFILE */}
      {isModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-lg rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="text-base font-bold text-primary">
                  Patient Medical Profile
                </h3>
                <p className="text-xs text-muted-foreground">
                  {selectedPatient.full_name} ({selectedPatient.gender},{" "}
                  {selectedPatient.dateOfBirth || selectedPatient.age + "y"})
                </p>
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

      {/* MODAL 2: REGISTER NEW WALK-IN PATIENT */}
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
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">
                  Patient Information
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="Jane Doe"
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
                      placeholder="963912345678"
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
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      value={registerForm.dateOfBirth}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          dateOfBirth: e.target.value,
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
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">
                  Complaint & Symptoms
                </h4>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Chief Complaint
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Patient reports severe pain in the upper left molar."
                    value={registerForm.chiefComplaint}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        chiefComplaint: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Symptoms
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Patient complains of toothache and sensitivity."
                    value={registerForm.symptoms}
                    onChange={(e) =>
                      setRegisterForm((prev) => ({
                        ...prev,
                        symptoms: e.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                  />
                </div>
              </div>

              <div className="border-t border-[hsl(var(--color-border)/0.6)] pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#6BA3BE]">
                  Medical History Intake
                </h4>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Medical History
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Diabetes, High blood pressure"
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
                      placeholder="Penicillin, Aspirin"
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
                      placeholder="Metformin 500mg"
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
                  className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-[#6BA3BE] hover:text-foreground transition-colors"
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