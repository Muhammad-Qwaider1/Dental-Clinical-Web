import { useState, useEffect } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  getSubjects,
  createSubject,
  deleteSubject,
  getStudyYears,
  getClinics,
  getSubjectProcedures,
  createSubjectProcedure,
  deleteSubjectProcedure,
  getSupervisors,
} from "@/services/api";
import {
  Plus,
  Trash2,
  X,
  BookOpen,
  Stethoscope,
  Building2,
  FileSpreadsheet,
  UserCheck,
  Layers,
} from "lucide-react";

interface StudyYear {
  id: number;
  name: string;
  level: number;
}

interface Section {
  id: number;
  name: string;
}

interface Clinic {
  id: number;
  name: string;
  description?: string;
  sections?: Section[];
}

interface SubjectSectionSupervisor {
  id?: number;
  section_id: number;
  supervisor_id: number;
  section?: { id: number; name: string };
  supervisor?: { id: number; full_name: string };
}

interface Subject {
  id: number;
  name: string;
  shortName: string;
  requiresDentalChart?: boolean;
  is_active?: boolean;
  study_year_id?: number;
  studyYear?: StudyYear;
  clinic?: Clinic;
  section_supervisors?: SubjectSectionSupervisor[];
  subjectSections?: SubjectSectionSupervisor[];
  subject_sections?: SubjectSectionSupervisor[];
  sectionSupervisors?: SubjectSectionSupervisor[];
}

interface SubjectProcedure {
  id: number;
  subject_id: number;
  name: string;
  description?: string;
  required_count: number;
  is_active: boolean;
}

interface Supervisor {
  id: number;
  full_name: string;
}

interface SectionSupervisorSelection {
  section_id: number;
  supervisor_id: number;
}

export default function AcademicConfig() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [studyYears, setStudyYears] = useState<StudyYear[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [procedures, setProcedures] = useState<SubjectProcedure[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedYearId, setSelectedYearId] = useState<number | null>(null);

  // Dynamic Multi-Section and Supervisor Form State
  const [showAddSub, setShowAddSub] = useState(false);
  const [deletingSub, setDeletingSub] = useState<Subject | null>(null);
  const [subForm, setSubForm] = useState<{
    name: string;
    shortName: string;
    clinic_id: number;
    study_year_id: number;
    requiresDentalChart: boolean;
    section_supervisors: SectionSupervisorSelection[];
  }>({
    name: "",
    shortName: "",
    clinic_id: 0,
    study_year_id: 0,
    requiresDentalChart: true,
    section_supervisors: [],
  });

  const [showAddProc, setShowAddProc] = useState(false);
  const [deletingProc, setDeletingProc] = useState<SubjectProcedure | null>(
    null,
  );
  const [procForm, setProcForm] = useState({
    subject_id: 0,
    name: "",
    description: "",
    required_count: 1,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [yearsData, clinicsData, procsData, supervisorsList] =
        await Promise.all([
          getStudyYears(),
          getClinics(),
          getSubjectProcedures(),
          getSupervisors().catch(() => []),
        ]);

      setStudyYears(yearsData);
      setClinics(clinicsData);
      setProcedures(procsData);
      setSupervisors(supervisorsList);

      if (yearsData.length > 0 && !selectedYearId) {
        setSelectedYearId(yearsData[0].id);
      }

      if (yearsData.length > 0) {
        const subjectsLists = await Promise.all(
          yearsData.map((y) => getSubjects(y.id)),
        );
        setSubjects(subjectsLists.flat());
      }
    } catch (err) {
      console.error("Error loading academic config data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ── (Subjects Handlers) ───────────────────────────
  function openAddSub() {
    const firstClinic = clinics[0];

    setSubForm({
      name: "",
      shortName: "",
      clinic_id: firstClinic?.id || 0,
      study_year_id: selectedYearId || studyYears[0]?.id || 0,
      requiresDentalChart: true,
      section_supervisors: [],
    });
    setShowAddSub(true);
  }

  const handleClinicChange = (clinicId: number) => {
    setSubForm((prev) => ({
      ...prev,
      clinic_id: clinicId,
      section_supervisors: [], // Reset section supervisors when changing clinic
    }));
  };

  // Toggle selection of a section
  const handleSectionToggle = (sectionId: number, checked: boolean) => {
    setSubForm((prev) => {
      if (checked) {
        const defaultSupervisorId = 0;
        return {
          ...prev,
          section_supervisors: [
            ...prev.section_supervisors,
            { section_id: sectionId, supervisor_id: defaultSupervisorId },
          ],
        };
      } else {
        return {
          ...prev,
          section_supervisors: prev.section_supervisors.filter(
            (item) => item.section_id !== sectionId,
          ),
        };
      }
    });
  };

  // Assign supervisor to a specific section
  const handleSupervisorChangeForSection = (
    sectionId: number,
    supervisorId: number,
  ) => {
    setSubForm((prev) => ({
      ...prev,
      section_supervisors: prev.section_supervisors.map((item) =>
        item.section_id === sectionId
          ? { ...item, supervisor_id: supervisorId }
          : item,
      ),
    }));
  };

  async function handleCreateSubject() {
    if (
      !subForm.name ||
      !subForm.shortName ||
      !subForm.clinic_id ||
      !subForm.study_year_id
    )
      return;

    try {
      const validSectionSupervisors = subForm.section_supervisors.filter(
        (item) => item.section_id > 0 && item.supervisor_id > 0,
      );

      await createSubject({
        name: subForm.name,
        shortName: subForm.shortName,
        clinic_id: Number(subForm.clinic_id),
        study_year_id: Number(subForm.study_year_id),
        requiresDentalChart: subForm.requiresDentalChart,
        is_active: true,
        section_supervisors: validSectionSupervisors,
      });

      setShowAddSub(false);
      loadData();
    } catch (err) {
      console.error("Failed to create subject:", err);
    }
  }

  async function handleDeleteSubject() {
    if (!deletingSub) return;
    try {
      await deleteSubject(deletingSub.id);
      setDeletingSub(null);
      loadData();
    } catch (err) {
      console.error("Failed to delete subject:", err);
    }
  }

  // ── (Subject Procedures) ──────────────
  function openAddProc(subjectId?: number) {
    setProcForm({
      subject_id: subjectId || subjects[0]?.id || 0,
      name: "",
      description: "",
      required_count: 1,
    });
    setShowAddProc(true);
  }

  async function handleCreateProcedure() {
    if (!procForm.name || !procForm.subject_id) return;
    try {
      await createSubjectProcedure({
        subject_id: Number(procForm.subject_id),
        name: procForm.name,
        description: procForm.description,
        required_count: Number(procForm.required_count),
        is_active: true,
      });
      setShowAddProc(false);
      loadData();
    } catch (err) {
      console.error("Failed to create procedure:", err);
    }
  }

  async function handleDeleteProcedure() {
    if (!deletingProc) return;
    try {
      await deleteSubjectProcedure(deletingProc.id);
      setDeletingProc(null);
      loadData();
    } catch (err) {
      console.error("Failed to delete procedure:", err);
    }
  }

  const selectedClinicObj = clinics.find((c) => c.id === subForm.clinic_id);

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Academic Configuration"
        subtitle="Configure clinical courses, study years, clinics, and subject procedures"
      />

      <div className="p-6 space-y-8 animate-fade-in-up">
        <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
              Filter Courses
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                Search Curriculum
              </span>
              <StatusBadge variant="success" label="Filtered" dot />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative min-w-[240px]">
              <input
                type="text"
                placeholder="Search subject by name or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[hsl(var(--color-raised))] border border-[hsl(var(--color-border))] rounded-lg pl-3 pr-8 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center bg-card p-4 rounded-xl border border-[hsl(var(--color-border))] shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Dental Curriculum Map
            </h2>
            <p className="text-xs text-muted-foreground">
              Define mandatory clinical subjects and requirements.
            </p>
          </div>
          <button
            onClick={openAddSub}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <Plus size={14} /> Add Clinical Subject
          </button>
        </div>

        {studyYears.map((year) => {
          const yearSubjects = subjects.filter((s) => {
            const matchesYear = s.study_year_id === year.id;
            const matchesSearch =
              s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              s.shortName?.toLowerCase().includes(searchQuery.toLowerCase());

            return matchesYear && matchesSearch;
          });

          return (
            <div key={year.id} className="space-y-4">
              <div className="flex items-center gap-2 border-b border-[hsl(var(--color-border)/0.6)] pb-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary text-xs font-bold">
                  {year.level}
                </span>
                <h2 className="text-sm font-bold text-foreground">
                  {year.name} Clinics
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[hsl(var(--color-border))] bg-card h-44 animate-pulse"
                    />
                  ))
                ) : yearSubjects.length === 0 ? (
                  <div className="col-span-full rounded-xl border border-dashed border-[hsl(var(--color-border))] p-6 text-center text-xs text-muted-foreground">
                    No clinical subjects configured for {year.name}.
                  </div>
                ) : (
                  yearSubjects.map((sub) => {
                    const subProcs = procedures.filter(
                      (p) => p.subject_id === sub.id,
                    );

                    return (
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
                              <p className="text-xs font-mono text-muted-foreground mt-0.5">
                                {sub.shortName}
                              </p>
                            </div>
                            <button
                              onClick={() => setDeletingSub(sub)}
                              className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-red-500/5 transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="flex items-center gap-3 my-3 text-[11px] text-muted-foreground">
                            {sub.clinic && (
                              <span className="flex items-center gap-1 bg-[hsl(var(--color-raised))] px-2 py-0.5 rounded border border-[hsl(var(--color-border)/0.4)]">
                                <Building2 size={11} className="text-primary" />{" "}
                                {sub.clinic.name}
                              </span>
                            )}
                            {sub.requiresDentalChart && (
                              <span className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded font-medium">
                                <FileSpreadsheet size={11} /> Dental Chart
                              </span>
                            )}
                          </div>

                          {((sub.section_supervisors &&
                            sub.section_supervisors.length > 0) ||
                            (sub.subjectSections &&
                              sub.subjectSections.length > 0)) && (
                            <div className="my-2.5 space-y-1.5 pt-2 border-t border-[hsl(var(--color-border)/0.4)]">
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                                <Layers size={10} className="text-primary" />{" "}
                                Assigned Sections & Supervisors
                              </p>

                              <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                                {(
                                  sub.section_supervisors || sub.subjectSections
                                )?.map((item, idx) => {
                                  const sectionName =
                                    item.section?.name ||
                                    clinics
                                      .flatMap((c) => c.sections || [])
                                      .find((s) => s.id === item.section_id)
                                      ?.name ||
                                    `Section #${item.section_id}`;

                                  const supervisorName =
                                    item.supervisor?.full_name ||
                                    supervisors.find(
                                      (s) => s.id === item.supervisor_id,
                                    )?.full_name ||
                                    "Unassigned";

                                  return (
                                    <div
                                      key={
                                        item.id ||
                                        `${item.section_id}-${item.supervisor_id}`
                                      }
                                      className="flex items-center justify-between text-[11px] bg-[hsl(var(--color-raised))] px-2 py-1 rounded border border-[hsl(var(--color-border)/0.3)]"
                                    >
                                      <span className="font-medium text-foreground truncate max-w-[120px]">
                                        {sectionName}
                                      </span>
                                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 bg-primary/5 px-1.5 py-0.5 rounded border border-primary/20">
                                        <UserCheck
                                          size={10}
                                          className="text-primary"
                                        />
                                        <span className="text-foreground font-semibold truncate max-w-[100px]">
                                          {supervisorName}
                                        </span>
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className="space-y-1.5 pt-2 border-t border-[hsl(var(--color-border)/0.4)]">
                            <div className="flex items-center justify-between">
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                                <Stethoscope size={10} /> Authorized Procedures
                              </p>
                              <button
                                onClick={() => openAddProc(sub.id)}
                                className="text-[10px] text-primary hover:underline font-bold"
                              >
                                + Add
                              </button>
                            </div>

                            <div className="space-y-1 max-h-32 overflow-y-auto">
                              {subProcs.length === 0 ? (
                                <p className="text-[10px] text-muted-foreground italic">
                                  No procedures added yet.
                                </p>
                              ) : (
                                subProcs.map((proc) => (
                                  <div
                                    key={proc.id}
                                    className="flex items-center justify-between text-[11px] bg-[hsl(var(--color-raised))] px-2 py-1 rounded border border-[hsl(var(--color-border)/0.3)]"
                                  >
                                    <span className="text-foreground truncate max-w-[180px]">
                                      {proc.name}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.2 rounded font-bold">
                                        Req: {proc.required_count}
                                      </span>
                                      <button
                                        onClick={() => setDeletingProc(proc)}
                                        className="text-muted-foreground hover:text-red-400"
                                      >
                                        <X size={10} />
                                      </button>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Setup New Clinical Subject */}
      {showAddSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <BookOpen size={18} className="text-primary" /> Setup New
                Clinical Subject
              </h3>
              <button
                onClick={() => setShowAddSub(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={subForm.name}
                  onChange={(e) =>
                    setSubForm((f) => ({ ...f, name: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., Restorative Dentistry"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Short Name / Code
                  </label>
                  <input
                    type="text"
                    value={subForm.shortName}
                    onChange={(e) =>
                      setSubForm((f) => ({ ...f, shortName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary font-mono text-foreground"
                    placeholder="e.g., Restor."
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    Study Year
                  </label>
                  <select
                    value={subForm.study_year_id}
                    onChange={(e) =>
                      setSubForm((f) => ({
                        ...f,
                        study_year_id: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  >
                    {studyYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Associated Clinic
                </label>
                <select
                  value={subForm.clinic_id}
                  onChange={(e) => handleClinicChange(Number(e.target.value))}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground font-semibold"
                >
                  <option value={0} disabled>
                    -- Select Clinic --
                  </option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* ── Multi-Section & Supervisor Selection ── */}
              {selectedClinicObj && (
                <div className="p-3.5 rounded-lg bg-[hsl(var(--color-raised))] border border-[hsl(var(--color-border))] space-y-3">
                  <label className="block text-[11px] font-bold text-foreground mb-1 flex items-center gap-1.5">
                    <Layers size={13} className="text-primary" /> Select
                    Sections & Assign Supervisors
                  </label>

                  {selectedClinicObj.sections &&
                  selectedClinicObj.sections.length > 0 ? (
                    <div className="space-y-2">
                      {selectedClinicObj.sections.map((sec) => {
                        const assigned = subForm.section_supervisors.find(
                          (item) => item.section_id === sec.id,
                        );
                        const isSelected = !!assigned;

                        return (
                          <div
                            key={sec.id}
                            className={`p-2.5 rounded-md border text-xs transition-all space-y-2 ${
                              isSelected
                                ? "border-primary/60 bg-card shadow-sm"
                                : "border-[hsl(var(--color-border)/0.5)] bg-card/50 text-muted-foreground"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <label className="flex items-center gap-2 cursor-pointer font-medium text-foreground">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) =>
                                    handleSectionToggle(
                                      sec.id,
                                      e.target.checked,
                                    )
                                  }
                                  className="rounded border-[hsl(var(--color-border))] text-primary focus:ring-primary h-4 w-4"
                                />
                                <span>{sec.name}</span>
                              </label>
                              <span className="text-[10px] font-mono text-muted-foreground">
                                ID: #{sec.id}
                              </span>
                            </div>

                            {/* Supervisor Dropdown for this specific section */}
                            {isSelected && (
                              <div className="pl-6 pt-1.5 border-t border-[hsl(var(--color-border)/0.3)]">
                                <label className="block text-[10px] font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                                  <UserCheck
                                    size={11}
                                    className="text-primary"
                                  />{" "}
                                  Supervisor for {sec.name}:
                                </label>
                                <select
                                  value={assigned.supervisor_id}
                                  onChange={(e) =>
                                    handleSupervisorChangeForSection(
                                      sec.id,
                                      Number(e.target.value),
                                    )
                                  }
                                  className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-2.5 py-1.5 text-xs focus:outline-none focus:border-primary text-foreground font-medium"
                                >
                                  <option value={0}>
                                    -- Select Supervisor --
                                  </option>
                                  {supervisors.map((sup) => (
                                    <option key={sup.id} value={sup.id}>
                                      {sup.full_name}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-amber-400 italic">
                      No sections available in this clinic.
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="requiresChart"
                  checked={subForm.requiresDentalChart}
                  onChange={(e) =>
                    setSubForm((f) => ({
                      ...f,
                      requiresDentalChart: e.target.checked,
                    }))
                  }
                  className="rounded border-[hsl(var(--color-border))] text-primary focus:ring-primary"
                />
                <label
                  htmlFor="requiresChart"
                  className="text-xs text-foreground cursor-pointer"
                >
                  Requires Dental Chart Examination
                </label>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => setShowAddSub(false)}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSubject}
                disabled={
                  !subForm.name ||
                  !subForm.shortName ||
                  !subForm.clinic_id ||
                  !subForm.study_year_id
                }
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                Create Subject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Subject Procedure */}
      {showAddProc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl overflow-hidden p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground text-sm flex items-center gap-2">
                <Stethoscope size={16} className="text-primary" /> Add Subject
                Procedure
              </h3>
              <button
                onClick={() => setShowAddProc(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Target Subject
                </label>
                <select
                  value={procForm.subject_id}
                  onChange={(e) =>
                    setProcForm((f) => ({
                      ...f,
                      subject_id: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.shortName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Procedure Name
                </label>
                <input
                  type="text"
                  value={procForm.name}
                  onChange={(e) =>
                    setProcForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="e.g., Class I Composite Restoration"
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Required Cases Count
                </label>
                <input
                  type="number"
                  min={1}
                  value={procForm.required_count}
                  onChange={(e) =>
                    setProcForm((f) => ({
                      ...f,
                      required_count: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1">
                  Description
                </label>
                <textarea
                  value={procForm.description}
                  onChange={(e) =>
                    setProcForm((f) => ({ ...f, description: e.target.value }))
                  }
                  rows={2}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-5 justify-end">
              <button
                onClick={() => setShowAddProc(false)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProcedure}
                disabled={!procForm.name || !procForm.subject_id}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] disabled:opacity-50"
              >
                Save Procedure
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Delete Subject */}
      {deletingSub && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <Trash2 size={18} className="text-red-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground">
              Delete Subject
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deletingSub.name}
              </span>
              ?
            </p>
            <div className="flex gap-2 mt-5 justify-end">
              <button
                onClick={() => setDeletingSub(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSubject}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Delete Procedure */}
      {deletingProc && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <Trash2 size={18} className="text-red-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground">
              Delete Subject Procedure
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deletingProc.name}
              </span>
              ?
            </p>
            <div className="flex gap-2 mt-5 justify-end">
              <button
                onClick={() => setDeletingProc(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProcedure}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
