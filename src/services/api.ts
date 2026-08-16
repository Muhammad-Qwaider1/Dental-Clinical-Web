import { apiClient } from "@/lib/apiClient";
import type {
  ClinicalCase,
  Patient,
  Student,
  AcademicSubject,
  Clinic,
  SystemLog,
  User,
  UserRole,
  CaseStatus,
  ClinicSession,
  PatientStatus,
  AcademicYear,
  CreateAcademicYearDto,
  StudyYear,
  Subject,
  CreateSubjectDto,
  SubjectProcedure,
  CreateSubjectProcedureDto,
  ClinicPayload,
  AdminAnalyticsData,
  RegisterWalkInPayload,
  CreateInitialExamPayload,
} from "@/types";

function unwrapList<T = any>(response: any): T[] {
  if (!response) return [];
  const payload = response?.data?.data ?? response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    if (Array.isArray((payload as any).data)) return (payload as any).data;
    if (Array.isArray((payload as any).items)) return (payload as any).items;
    if (Array.isArray((payload as any).results))
      return (payload as any).results;
  }
  return [];
}

// ── Academic Configuration ──────────────────────────────────────────

export const getStudyYears = async (): Promise<any[]> => {
  const res = await apiClient.get("/study-years");
  return unwrapList(res);
};

export const getClinics = async (): Promise<any[]> => {
  const res = await apiClient.get("/clinics");
  return res.data?.data?.clinics ?? unwrapList(res);
};

export const getSubjects = async (studyYearId?: number): Promise<any[]> => {
  const params: Record<string, any> = { page: 1, limit: 100 };
  if (studyYearId) params.study_year_id = studyYearId;

  const res = await apiClient.get("/subjects", { params });
  const list = res.data?.data?.subjects ?? unwrapList(res);

  if (studyYearId) {
    return list.map((s: any) => ({ ...s, study_year_id: studyYearId }));
  }
  return list;
};

export const createSubject = async (data: {
  name: string;
  shortName: string;
  clinic_id: number;
  study_year_id: number;
  requiresDentalChart?: boolean;
  is_active?: boolean;
  section_supervisors?: { section_id: number; supervisor_id: number }[];
}): Promise<any> => {
  const res = await apiClient.post("/subjects", data);
  return res.data?.data?.data ?? res.data?.data ?? res.data;
};

export const updateSubject = async (
  id: number | string,
  data: Partial<{
    name: string;
    shortName: string;
    clinic_id: number;
    study_year_id: number;
    requiresDentalChart: boolean;
    is_active: boolean;
  }>,
): Promise<any> => {
  const res = await apiClient.patch(`/subjects/${id}`, data);
  return res.data?.data?.data ?? res.data?.data ?? res.data;
};

export const deleteSubject = async (id: number | string): Promise<void> => {
  await apiClient.delete(`/subjects/${id}`);
};

export const getSubjectProcedures = async (): Promise<any[]> => {
  const res = await apiClient.get("/subject-procedures", {
    params: { limit: 100 },
  });
  return (
    res.data?.data?.procedures ??
    res.data?.data?.subjectProcedures ??
    unwrapList(res)
  );
};

export const createSubjectProcedure = async (data: {
  subject_id: number;
  name: string;
  description?: string;
  required_count: number;
  is_active?: boolean;
}): Promise<any> => {
  const res = await apiClient.post("/subject-procedures", data);
  return res.data?.data ?? res.data;
};

export const updateSubjectProcedure = async (
  id: number | string,
  data: Partial<{
    name: string;
    description: string;
    required_count: number;
    is_active: boolean;
  }>,
): Promise<any> => {
  const res = await apiClient.patch(`/subject-procedures/${id}`, data);
  return res.data?.data ?? res.data;
};

export const deleteSubjectProcedure = async (
  id: number | string,
): Promise<void> => {
  await apiClient.delete(`/subject-procedures/${id}`);
};

// ── Real API helpers ─────────────────────────────────────────────────

export const getExaminationRequestsAll = async () => {
  const res = await apiClient.get("/examination-requests/all");
  return unwrapList(res);
};

export const getInitialExaminations = async () => {
  const res = await apiClient.get("/initial-examination");
  return unwrapList(res);
};

export const getClinicalCasesFromApi = async (params?: Record<string, any>) => {
  const res = await apiClient.get("/clinical-cases", { params });
  return unwrapList(res);
};

// ── Patients ──────────────────────────────────────────────────────────

function calcAge(dateOfBirth?: string): number {
  if (!dateOfBirth) return 0;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return 0;
  const diff = Date.now() - dob.getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

function mapBackendPatient(p: any): Patient {
  const dob = p.dateOfBirth || p.date_of_birth || "";
  return {
    id: String(p.id),
    full_name: p.full_name || p.name || "Unknown Patient",
    phone: p.phone || "—",
    is_walkin: Boolean(p.is_walkin),
    medical_history: p.medical_history || "",
    allergies: p.allergies || "",
    current_medications: p.current_medications || "",
    symptoms: p.symptoms || "",
    dateOfBirth: dob,
    created_at: p.created_at || new Date().toISOString(),
    age: calcAge(dob),
    gender: (p.gender === "female" ? "female" : "male") as "male" | "female",
    chiefComplaint: p.chief_complaint || p.chiefComplaint || "",
    triageLevel: "routine",
    status: "unassigned",
  };
}

export const getPatients = async (): Promise<Patient[]> => {
  try {
    const res = await apiClient.get("/patients/all-patients");
    const list = unwrapList(res);
    return list.map((p: any) => mapBackendPatient(p));
  } catch (error) {
    console.error("Error fetching patients:", error);
    return [];
  }
};

export const getAdminPatients = getPatients;

export const getPatient = async (id: string): Promise<Patient | null> => {
  const all = await getPatients();
  return all.find((p) => p.id === id) ?? null;
};

export const updatePatientMedicalRecords = async (
  id: string | number,
  payload: {
    medical_history?: string;
    allergies?: string;
    current_medications?: string;
  },
) => {
  const res = await apiClient.patch(`/patients/${id}/medical-records`, payload);
  return res.data?.data?.patient ?? res.data?.data ?? res.data;
};

// ── Walk-in Patient Registration ──

export const registerWalkInPatient = async (payload: RegisterWalkInPayload) => {
  const res = await apiClient.post("/patients", payload);
  return res.data;
};

export const getUnassignedPatients = async (): Promise<Patient[]> => {
  try {
    const [requests, allPatients] = await Promise.all([
      getExaminationRequestsAll(),
      getPatients().catch(() => []),
    ]);
    const requestsList = Array.isArray(requests) ? requests : [];

    const pendingRequests = requestsList.filter((r: any) => {
      const status = String(r?.status || "")
        .toLowerCase()
        .trim();
      return status === "pending" || status === "under_review";
    });

    return pendingRequests.map((r: any) => {
      const realPatient = allPatients.find(
        (p) => String(p.id) === String(r.patient_id),
      );

      return {
        id: String(r.id),
        patient_id: r.patient_id,
        appointment_id: r.appointment?.id || r.appointment_id || 1,
        full_name:
          realPatient?.full_name ||
          r.patient_name ||
          `Patient #${r.patient_id}`,
        phone: realPatient?.phone || r.patient_phone || "—",
        is_walkin: realPatient?.is_walkin ?? true,
        medical_history: realPatient?.medical_history || r.symptoms || "",
        allergies: realPatient?.allergies || "",
        current_medications: realPatient?.current_medications || "",
        created_at: r.submitted_at || new Date().toISOString(),
        age: realPatient?.age || 0,
        gender: realPatient?.gender || "male",
        chiefComplaint: r.chief_complaint || r.symptoms || "",
        triageLevel: "routine",
        status: "unassigned",
      };
    });
  } catch (error) {
    console.error("Error fetching unassigned patients:", error);
    return [];
  }
};

// ── Students & Users ───────────────────────────────────────────────────

export const getStudentsFromApi = async (): Promise<User[]> => {
  return getUsers({ role: "student", limit: 100 });
};

function mapBackendRole(role: string): UserRole {
  const r = String(role || "").toLowerCase();
  if (r === "coordinator") return "patient_coordinator";
  if (r === "admin" || r === "student" || r === "supervisor") {
    return r as UserRole;
  }
  return r as UserRole;
}

function mapBackendUser(u: any): User {
  return {
    id: String(u.id),
    name: u.full_name || u.name || "Unknown",
    email: u.email || "",
    role: mapBackendRole(u.role || "coordinator"),
    phone: u.phone || undefined,
    father_name: u.father_name || u.fatherName || "—",
    // department: u.department || u.father_name || undefined,
    createdAt: u.created_at
      ? String(u.created_at).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    status: u.is_active === false ? "frozen" : "active",
    permissions: {
      canEditRubrics: true,
      canReassignCases: false,
    },
  };
}

export const getUsers = async (params?: {
  role?: string;
  search?: string;
  is_active?: boolean;
  page?: number;
  limit?: number;
}): Promise<User[]> => {
  const res = await apiClient.get("/users", {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 50,
      ...(params?.role ? { role: params.role } : {}),
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.is_active !== undefined
        ? { is_active: params.is_active }
        : {}),
    },
  });

  const payload = res?.data?.data ?? res?.data ?? {};
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.users)
        ? payload.users
        : Object.values(payload || {}).filter(
            (x) => x && typeof x === "object" && "id" in (x as object),
          );

  return (list as any[]).map(mapBackendUser);
};

export const updateUserStatus = async (
  id: string | number,
  isActive: boolean,
): Promise<void> => {
  await apiClient.patch(`/users/${id}/status`, { is_active: isActive });
};

export const getStudentsList = async (): Promise<Student[]> => {
  try {
    let allStudents: any[] = [];
    let page = 1;
    const limit = 100;
    let hasMore = true;

    while (hasMore) {
      const res = await apiClient.get("/students", {
        params: { page, limit },
      });
      const list = unwrapList(res);

      if (Array.isArray(list) && list.length > 0) {
        allStudents = [...allStudents, ...list];
        if (list.length < limit) {
          hasMore = false;
        } else {
          page++;
        }
      } else {
        hasMore = false;
      }
    }

    return allStudents.map((s: any) => ({
      id: String(s.id),
      name: s.user?.full_name || s.name || "Unknown",
      universityId:
        s.university_id || s.universityId || s.user?.university_id || "—",
      academicYear:
        s.studyYear?.name ||
        (s.studyYear?.level ? `Year ${s.studyYear.level}` : "N/A"),
      completedCases: 0,
      requiredCases: 10,
      email: s.user?.email || "",
      cohort: "",
      overallGrade: 0,
      competencyLevel: "beginner",
      subjects: [],
      lastActivity: "",
    }));
  } catch (error: any) {
    if (error.response?.status === 403) {
      console.warn("403 on /students — empty list");
      return [];
    }
    throw error;
  }
};

export const createInitialExamination = async (
  payload: CreateInitialExamPayload,
) => {
  const response = await apiClient.post("/initial-examination", payload);
  return response.data;
};

// ── System Settings & Logs ───────────────────────────────────────────

export const getSystemSettings = async (): Promise<Record<
  string,
  any
> | null> => {
  try {
    const stored = localStorage.getItem("dental_admin_settings");
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const updateSystemSettings = async (
  settings: Record<string, any>,
): Promise<boolean> => {
  try {
    localStorage.setItem("dental_admin_settings", JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
};

export const getSystemLogs = async (): Promise<SystemLog[]> => {
  const now = new Date();
  return [
    {
      id: "log-1",
      userId: "1",
      userName: "Dr. Admin",
      action: "System configuration updated",
      resource: "Settings",
      timestamp: new Date(now.getTime() - 1000 * 60 * 12).toISOString(),
      level: "info",
    },
    {
      id: "log-2",
      userId: "3",
      userName: "Coordinator",
      action: "New patient initial examination registered",
      resource: "Examination Requests",
      timestamp: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
      level: "info",
    },
    {
      id: "log-3",
      userId: "2",
      userName: "Clinic Supervisor",
      action: "Diagnosis approved for Clinical Case #104",
      resource: "Clinical Cases",
      timestamp: new Date(now.getTime() - 1000 * 60 * 120).toISOString(),
      level: "info",
    },
  ];
};

// ── Dashboard Stats ──────────────────────────────────────────────────

export const getCoordinatorStats = async () => {
  const [patients, requests] = await Promise.all([
    getPatients().catch(() => []),
    getExaminationRequestsAll().catch(() => []),
  ]);

  const pending = (requests as any[]).filter(
    (r) => r.status === "pending" || r.status === "under_review",
  );

  return {
    totalPatients: patients.length,
    unassigned: pending.length,
    inTreatment: 0,
    completed: 0,
  };
};

export const getIdleClinicalCases = async () => {
  try {
    const response = await apiClient.get("/clinical-cases");
    const cases = response.data.data || [];

    return cases.filter(
      (c: any) =>
        c.status === "assigned" || c.status === "diagnosis_pending_review",
    );
  } catch (error) {
    console.error("Error fetching clinical cases:", error);
    return [];
  }
};

export const getStudentsForAdmin = async (): Promise<User[]> => {
  let allStudents: any[] = [];
  let page = 1;
  const limit = 100;
  let hasMore = true;

  while (hasMore) {
    const res = await apiClient.get("/students", {
      params: { page, limit },
    });
    const list = unwrapList(res);

    if (Array.isArray(list) && list.length > 0) {
      allStudents = [...allStudents, ...list];

      if (list.length < limit) {
        hasMore = false;
      } else {
        page++;
      }
    } else {
      hasMore = false;
    }
  }

  return allStudents.map((s: any) => {
    const u = s.user || {};
    const level = s.studyYear?.level;
    return {
      id: String(u.id ?? s.id),
      name: u.full_name || "Unknown",
      email: u.email || "",
      role: "student" as UserRole,
      phone: u.phone || undefined,
      createdAt: s.created_at
        ? String(s.created_at).slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: u.is_active === false ? "frozen" : "active",
      universityId: s.university_id || "",
      academicYear: typeof level === "number" ? level : undefined,
      cohortGroup: undefined,
      father_name: u.father_name || "—",
      permissions: undefined,
    };
  });
};

export const getStaffUsers = async (): Promise<User[]> => {
  let allUsers: any[] = [];
  let page = 1;
  const limit = 100;
  let hasMore = true;

  while (hasMore) {
    const res = await apiClient.get("/users", {
      params: { page, limit },
    });
    const list = unwrapList(res);

    if (Array.isArray(list) && list.length > 0) {
      allUsers = [...allUsers, ...list];
      if (list.length < limit) {
        hasMore = false;
      } else {
        page++;
      }
    } else {
      hasMore = false;
    }
  }

  return allUsers
    .filter((u: any) => u.role !== "student")
    .map((u: any) => ({
      id: String(u.id),
      name: u.full_name || "Unknown",
      email: u.email || "",
      role: mapBackendRole(u.role || "staff"),
      phone: u.phone || undefined,
      createdAt: u.created_at
        ? String(u.created_at).slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      status: u.is_active === false ? "frozen" : "active",
      father_name: u.father_name || "—",
    }));
};

export const createStudent = async (data: {
  full_name: string;
  father_name: string;
  university_id: string;
  email?: string;
  study_year?: number;
}) => {
  return await apiClient.post("/students", data);
};

export const createSupervisor = async (data: {
  full_name: string;
  father_name: string;
  email: string;
  phone: string;
  schedules?: {
    day_of_week: string;
    start_time: string;
    end_time: string;
  }[];
}) => {
  return await apiClient.post("/supervisors", data);
};

export const createCoordinator = async (data: {
  full_name: string;
  father_name: string;
  email: string;
  phone: string;
}) => {
  return await apiClient.post("/coordinators", data);
};

export const importStudents = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await apiClient.post("/students/import", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data;
};

export const createClinic = async (payload: ClinicPayload) => {
  const response = await apiClient.post("/clinics", payload);
  return response.data;
};

export const updateClinic = async (
  id: number | string,
  payload: ClinicPayload,
) => {
  const response = await apiClient.patch(`/clinics/${id}`, payload);
  return response.data;
};

export const deleteClinic = async (id: number | string) => {
  const response = await apiClient.delete(`/clinics/${id}`);
  return response.data;
};

// ── Analytics ─────────────────────────────────────────────────────────

export const getAdminAnalyticsData = async (): Promise<AdminAnalyticsData> => {
  try {
    const [clinics, subjects, students, cases] = await Promise.all([
      getClinics().catch(() => []),
      getSubjects().catch(() => []),
      getStudentsList().catch(() => []),
      getClinicalCasesFromApi().catch(() => []),
    ]);

    const activeStudentsCount = students.length;
    const activeClinicsCount = clinics.length;

    const now = new Date();

    const currentMonthCases = cases.filter((c: any) => {
      const dateVal = c.createdAt || c.created_at || c.submitted_at;
      if (!dateVal) return false;
      const caseDate = new Date(dateVal);
      return (
        !isNaN(caseDate.getTime()) &&
        caseDate.getMonth() === now.getMonth() &&
        caseDate.getFullYear() === now.getFullYear()
      );
    }).length;

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthlyMap = new Map<
      string,
      { month: string; newCases: number; completedCases: number }
    >();

    cases.forEach((c: any) => {
      const dateVal = c.createdAt || c.created_at || c.submitted_at;
      if (!dateVal) return;

      const date = new Date(dateVal);
      if (isNaN(date.getTime())) return;

      const monthLabel = monthNames[date.getMonth()];

      if (!monthlyMap.has(monthLabel)) {
        monthlyMap.set(monthLabel, {
          month: monthLabel,
          newCases: 0,
          completedCases: 0,
        });
      }

      const entry = monthlyMap.get(monthLabel)!;
      entry.newCases += 1;

      if (String(c.status || "").toLowerCase() === "completed") {
        entry.completedCases += 1;
      }
    });

    const monthlyData = Array.from(monthlyMap.values());

    const clinicAnalytics = clinics.map((c: any) => {
      const clinicCases = cases.filter(
        (cs: any) => String(cs.clinicId || cs.clinic_id) === String(c.id),
      );
      const completed = clinicCases.filter(
        (cs: any) => String(cs.status || "").toLowerCase() === "completed",
      ).length;

      return {
        clinicName: c.name || `Clinic #${c.id}`,
        cases: clinicCases.length || c.totalCasesCount || 0,
        completed: completed || c.completedCasesCount || 0,
      };
    });

    const subjectAnalytics = subjects.map((s: any) => {
      const subjectCases = cases.filter(
        (c: any) => String(c.subject?.id || c.subject_id) === String(s.id),
      );
      const completed = subjectCases.filter(
        (c: any) => String(c.status || "").toLowerCase() === "completed",
      ).length;
      const required = s.required_cases || 10;
      const pct = required > 0 ? Math.round((completed / required) * 100) : 0;

      return {
        subjectName: s.name,
        subjectCode: s.shortName || `SUB-${s.id}`,
        completed,
        required,
        pct,
      };
    });

    const studentAnalytics = students
      .map((st: any) => {
        const studentCases = cases.filter(
          (c: any) =>
            String(c.assignedStudent?.id || c.student_id) === String(st.id),
        );
        const completed = studentCases.filter(
          (c: any) => String(c.status || "").toLowerCase() === "completed",
        ).length;
        const required = st.requiredCases || 10;
        const completionPct =
          required > 0 ? Math.round((completed / required) * 100) : 0;

        return {
          id: st.id,
          name: st.name,
          universityId:
            st.universityId && st.universityId !== "—"
              ? st.universityId
              : st.id
                ? `STU-${st.id}`
                : "—",
          academicYear: st.academicYear || "N/A",
          completedCases: completed,
          requiredCases: required,
          completionPct,
        };
      })
      .sort((a, b) => b.completionPct - a.completionPct);

    const totalPct = subjectAnalytics.reduce((acc, curr) => acc + curr.pct, 0);
    const calculatedOverallRate =
      subjectAnalytics.length > 0
        ? Math.round(totalPct / subjectAnalytics.length)
        : 0;

    return {
      stats: {
        activeStudents: activeStudentsCount,
        currentMonthCases,
        activeClinics: activeClinicsCount,
        overallCompletionRate: calculatedOverallRate,
      },
      clinicData: clinicAnalytics,
      subjectData: subjectAnalytics,
      studentData: studentAnalytics,
      monthlyData,
    };
  } catch (error) {
    console.error("Error fetching admin analytics:", error);
    throw error;
  }
};

// ── Subject Diagnosis Questions ───────────────────────────────────────

export interface DiagnosisOption {
  label: string;
  value: string;
  displayOrder?: number;
}

export interface CreateDiagnosisQuestionPayload {
  question: string;
  type: string;
  required: boolean;
  displayOrder: number;
  options?: DiagnosisOption[];
}

export const getSubjectDiagnosisQuestions = async (
  subjectId: number | string,
): Promise<any[]> => {
  const res = await apiClient.get(`/subjects/${subjectId}/diagnosis-questions`);
  return unwrapList(res);
};

export const createSubjectDiagnosisQuestion = async (
  subjectId: number | string,
  payload: CreateDiagnosisQuestionPayload,
): Promise<any> => {
  const res = await apiClient.post(
    `/subjects/${subjectId}/diagnosis-questions`,
    payload,
  );
  return res.data?.data ?? res.data;
};

// ── Supervisors ───────────────────────────────────────────────────

export const getSupervisors = async (): Promise<any[]> => {
  const res = await apiClient.get("/supervisors");
  return unwrapList(res);
};


export const getAllUsers = async (): Promise<User[]> => {
  let allUsers: any[] = [];
  let page = 1;
  const limit = 100;
  let hasMore = true;

  while (hasMore) {
    const res = await apiClient.get("/users", {
      params: { page, limit },
    });
    
    const payload = res?.data?.data ?? res?.data ?? {};
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload.users)
          ? payload.users
          : [];

    if (Array.isArray(list) && list.length > 0) {
      allUsers = [...allUsers, ...list];
      if (list.length < limit) {
        hasMore = false;
      } else {
        page++;
      }
    } else {
      hasMore = false;
    }
  }

  return allUsers.map(mapBackendUser);
};

export interface CreateClinicalCasePayload {
  patient_id: string | number;
  chief_complaint: string;
  symptoms?: string;
  triage_level?: 'routine' | 'urgent' | 'emergency';
  subject_id?: string | number;
  notes?: string;
  diagnosis?: string;
  clinicalFindings?: string;
}

export async function createClinicalCase(payload: CreateClinicalCasePayload) {
  const response = await apiClient.post('/clinical-cases/existing-patient', {
    patientId: Number(payload.patient_id),
    subjectId: Number(payload.subject_id) || 1,
    symptoms: payload.symptoms || '',
    chiefComplaint: payload.chief_complaint,
    diagnosis: payload.diagnosis || 'Diagnosis Pending',
    clinicalFindings: payload.clinicalFindings || payload.notes || 'N/A',
  });
  
  return response.data;
}