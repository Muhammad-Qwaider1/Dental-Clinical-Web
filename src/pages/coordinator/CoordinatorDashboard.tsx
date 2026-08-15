import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatsCard } from "@/components/shared/StatsCard";
import { PatientCard } from "@/components/shared/PatientCard";
import {
  getCoordinatorStats,
  getUnassignedPatients,
  createInitialExamination,
  getSubjects,
} from "@/services/api";
import type { Patient, CreateInitialExamPayload, Subject } from "@/types";
import {
  Users,
  UserPlus,
  Loader2,
  X,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";

export default function CoordinatorDashboard() {
  const [stats, setStats] = useState<Awaited<
    ReturnType<typeof getCoordinatorStats>
  > | null>(null);
  const [unassigned, setUnassigned] = useState<Patient[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ── ASSIGNMENT MODAL STATES ──
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [subjectId, setSubjectId] = useState<number>(1);
  const [diagnosis, setDiagnosis] = useState("");
  const [clinicalFindings, setClinicalFindings] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const navigate = useNavigate();

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, unassignedData, subjectsData] = await Promise.all([
        getCoordinatorStats(),
        getUnassignedPatients(),
        getSubjects(),
      ]);

      setStats(statsData);
      setUnassigned(unassignedData);
      setSubjects(subjectsData);

      if (subjectsData && subjectsData.length > 0) {
        setSubjectId(Number(subjectsData[0].id));
      }
    } catch (error) {
      console.error("Error fetching coordinator dashboard stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenAssignModal = (patient: Patient) => {
    setSelectedPatient(patient);
    setDiagnosis(
      patient.chiefComplaint ||
        patient.symptoms ||
        "Initial Dental Evaluation Required",
    );
    setClinicalFindings("Walk-in / Mobile App Screening");
    setIsAssignModalOpen(true);
  };

  const handleConfirmAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      setIsSubmitting(true);

      const payload: CreateInitialExamPayload = {
        request_id: Number(
          (selectedPatient as any).request_id || selectedPatient.id,
        ),
        patient_id: Number(
          (selectedPatient as any).patient_id || selectedPatient.id,
        ),
        subject_id: Number(subjectId),
        diagnosis: diagnosis.trim(),
        clinicalFindings: clinicalFindings.trim(),
      };

      await createInitialExamination(payload);

      setIsAssignModalOpen(false);
      setSelectedPatient(null);
      await fetchDashboardData();
    } catch (error: any) {
      console.error("Failed to assign patient:", error);

      const errorMessage =
        error?.response?.data?.message ||
        "Failed to assign patient. Please try again.";

      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col relative min-h-screen">
      <AppHeader
        title="Coordinator Dashboard"
        subtitle="Patient intake, routing, and case flow"
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Clean Essential Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatsCard
            label="Total Patients"
            value={isLoading ? "—" : (stats?.totalPatients ?? "—")}
            icon={Users}
            accent
          />
          <StatsCard
            label="Unassigned Queue"
            value={isLoading ? "—" : (stats?.unassigned ?? "—")}
            icon={UserPlus}
          />
        </div>

        {/* Unassigned Patients Queue */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#6BA3BE]">
                Unassigned Patients Queue
              </h2>
              <p className="text-xs text-muted-foreground">
                Pending examination requests waiting for assignment
              </p>
            </div>
            <button
              onClick={() => navigate("/coordinator/patients")}
              className="text-xs text-primary hover:underline bg-transparent border-none cursor-pointer font-medium"
            >
              View all patients →
            </button>
          </div>

          {isLoading ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="animate-spin text-primary" size={20} />
              <span className="text-sm">Loading queue from database...</span>
            </div>
          ) : unassigned.length === 0 ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center">
              <p className="text-sm text-muted-foreground">
                No unassigned patients pending in queue.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {unassigned.map((p) => (
                <PatientCard
                  key={p.id}
                  patient={p}
                  actionLabel="Assign Patient"
                  onAction={() => handleOpenAssignModal(p)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── ASSIGN PATIENT MODAL ── */}
      {isAssignModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card p-6 shadow-2xl space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div className="flex items-center gap-2">
                <Stethoscope size={18} className="text-primary" />
                <h3 className="text-base font-bold text-primary">
                  Assign Patient
                </h3>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-1 rounded-md text-muted-foreground hover:bg-[hsl(var(--color-raised))] hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-[hsl(var(--color-raised)/0.4)] p-3 rounded-lg border border-[hsl(var(--color-border)/0.5)] space-y-1">
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Patient:</span>{" "}
                {selectedPatient.full_name || selectedPatient.name || "Unknown"}
              </p>
              <p className="text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Complaint:
                </span>{" "}
                "
                {selectedPatient.chiefComplaint ||
                  selectedPatient.symptoms ||
                  "N/A"}
                "
              </p>
            </div>

            <form onSubmit={handleConfirmAssignment} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Subject
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(Number(e.target.value))}
                  className="w-full rounded-md border border-[hsl(var(--color-border))] bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
                >
                  {subjects.length === 0 ? (
                    <option value="">No subjects available</option>
                  ) : (
                    subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.id} - {s.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Initial Diagnosis
                </label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Deep caries on tooth 36"
                  required
                  className="w-full rounded-md border border-[hsl(var(--color-border))] bg-background px-3 py-1.5 text-sm text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Clinical Findings
                </label>
                <textarea
                  rows={2}
                  value={clinicalFindings}
                  onChange={(e) => setClinicalFindings(e.target.value)}
                  placeholder="e.g. Sensitivity to percussion, no swelling..."
                  className="w-full rounded-md border border-[hsl(var(--color-border))] bg-background px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[hsl(var(--color-border))] pt-3 mt-2">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="rounded-lg border border-[hsl(var(--color-border))] px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />{" "}
                      Assigning...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> Confirm Assignment
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
