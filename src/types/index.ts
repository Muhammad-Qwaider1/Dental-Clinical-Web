// ── Auth & Users ──────────────────────────────────────────────────────────────

export type UserRole = "admin" | "patient_coordinator" | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  // department?: string;
  father_name?: string;
  createdAt: string;
  universityId?: string;
  academicYear?: number;
  cohortGroup?: string;
  status?: "active" | "frozen"; 
  phone?: string;
  permissions?: {
    canEditRubrics: boolean;
    canReassignCases: boolean;
  };
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// ── Clinical Cases ─────────────────────────────────────────────────────────────

export type CaseStatus =
  | "pending_review"
  | "approved"
  | "rejected"
  | "in_progress"
  | "completed"
  | "reassigned";

export type ProcedureType =
  | "Extraction"
  | "Root Canal"
  | "Crown"
  | "Filling"
  | "Scaling"
  | "Implant"
  | "Orthodontics"
  | "Prosthodontics"
  | "Periodontics"
  | "Diagnosis";

export interface EvaluationRubric {
  preparationQuality: number; // 1 to 5 stars
  infectionControl: number;   // 1 to 5 stars
  documentation: number;      // 1 to 5 stars
}

export interface ClinicalCase {
  id: number;
  status: string;
  createdAt: string;
  patient: { id: number; fullName: string; phone: string };
  subject: { id: number; name: string; requiresDentalChart: boolean };
  assignedStudent: { id: number; name: string };
}

// ── Patients ───────────────────────────────────────────────────────────────────

export type TriageLevel = "routine" | "urgent" | "emergency";
export type PatientStatus = "unassigned" | "assigned" | "in_treatment" | "completed" | "follow_up";

export interface Patient {
  id: string;
  full_name: string;
  phone: string;
  is_walkin: boolean;
  medical_history?: string;
  allergies?: string;
  current_medications?: string;
  symptoms?: string;
  dateOfBirth?: string;
  created_at: string;
  userId?: number;
  
  age: number;
  gender: "male" | "female";
  email?: string;
  chiefComplaint: string;
  triageLevel: TriageLevel;
  status: PatientStatus;
  assignedStudentId?: string;
  assignedStudentName?: string;
  assignedClinic?: string;
  assignedSubject?: string;
  lastVisit?: string;
}

// ── Supervisor Schedules ───────────────────────────────────────────────

export type DayOfWeek = 
  | "sunday" 
  | "monday" 
  | "tuesday" 
  | "wednesday" 
  | "thursday" 
  | "friday" 
  | "saturday";

export interface SupervisorScheduleItem {
  day_of_week: DayOfWeek;
  start_time: string;
  end_time: string;
}

export interface CreateSupervisorPayload {
  full_name: string;
  father_name: string;
  email: string;
  phone: string;
  schedules?: SupervisorScheduleItem[];
}

// ── itialExa ───────────────────────────────────────────────────────────────────

export interface CreateInitialExamPayload {
  request_id: number;
  patient_id: number;
  subject_id: number;
  appointment_id?: number;
  diagnosis: string;
  clinicalFindings?: string;
}

// ── Students ───────────────────────────────────────────────────────────────────

export type CompetencyLevel = "beginner" | "intermediate" | "advanced" | "competent";

export interface Student {
  id: number;
  university_id: string;
  created_at: string;
  user: {
    id: number;
    full_name: string;
    father_name: string;
    email: string | null;
    phone: string | null;
    is_active: boolean;
  };
  studyYear: { id: number; name: string; level: number } | null;
}

export interface StudentSubject {
  subjectId: string;
  subjectName: string;
  completed: number;
  required: number;
  grade?: number;
}

// ── Admin & Academic Configuration ──────────────────────────────────────────────

export interface AcademicSubject {
  id: string;
  name: string;
  code: string;
  academicYear: number;
  requiredCases: number;
  procedures: ProcedureType[];
  enrolledStudents: number;
}

// Academic Year
export interface AcademicYear {
  id: number;
  label: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface CreateAcademicYearDto {
  label: string;
  start_date: string;
  end_date: string;
  is_active?: boolean;
}

// Study Year
export interface StudyYear {
  id: number;
  name: string;
  level: number;
}

// Subject
export interface Subject {
  id: number;
  study_year_id: number;
  name: string;
  shortName?: string;
  description?: string;
  is_active: boolean;
  clinic_id?: number;
}

export interface CreateSubjectDto {
  study_year_id: number;
  name: string;
  shortName?: string;
  is_active?: boolean;
  clinic_id?: number;
  requiresDentalChart?: boolean;
  section_supervisors?: SectionSupervisorPayload[];
}

// Subject Procedure
export interface SubjectProcedure {
  id: number;
  subject_id: number;
  name: string;
  description: string;
  required_count: number;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubjectProcedureDto {
  subject_id: number;
  name: string;
  description?: string;
  required_count: number;
  is_active?: boolean;
}

export interface Chair {
  id: string;
  label: string;
  status: "available" | "maintenance";
}

export interface Clinic {
  id: number;
  name: string;
  description?: string;
  sections?: ClinicSection[];
}

export interface SystemLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resource: string;
  timestamp: string;
  level: "info" | "warning" | "error";
}

export interface SystemSettingsState {
  emailAlerts: boolean;
  smsEmergency: boolean;
  weeklyDigest: boolean;
  whatsappReminders: boolean;
  maintenanceAlerts: boolean;
  twoFactor: boolean;
  sessionTimeout: boolean;
  activityLogging: boolean;
  loginLimit: boolean;
  autoBackup: boolean;
  pacsIntegration: boolean;
  hisIntegration: boolean;
  whatsappApi: boolean;
}

export interface StudentProcedureProgress {
  subjectId: number;
  subject: string;
  procedures: {
    subjectProcedureId: number;
    procedure: string;
    completed: number;
    required: number;
  }[];
}

// ── Analytics ──────────────────────────────────────────────────────────────────

export interface StatsCardData {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  unit?: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  secondary?: number;
}

// ── API ────────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  error?: string;
  loading?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ── Clinic Sessions ───────────────────────────────────────────────────────────

export type SessionStatus = "ongoing" | "scheduled" | "completed";

export interface ClinicSession {
  id: string;
  clinicName: string;
  room: string;
  time: string;
  status: SessionStatus;
  studentName: string;
  patientName: string;
  procedure: string;
  qualityFlags?: string[]; 
  xrayUploaded?: boolean;
  photosUploaded?: boolean;
  notes?: string;
}

// ── Clinic Management ──────────────────────────────────────────────────────────
export interface ClinicPayload {
  name: string;
  description?: string;
  sections?: { name: string }[];
}

// ── Analytics Admin ──────────────────────────────────────────────────────────
export interface ClinicAnalyticsItem {
  clinicName: string;
  cases: number;
  completed: number;
}

export interface SubjectAnalyticsItem {
  subjectName: string;
  subjectCode: string;
  completed: number;
  required: number;
  pct: number;
}

export interface StudentAnalyticsItem {
  id: string;
  name: string;
  universityId: string;
  academicYear: string;
  completedCases: number;
  requiredCases: number;
  completionPct: number;
}

export interface AdminAnalyticsData {
  stats: {
    activeStudents: number;
    currentMonthCases: number;
    activeClinics: number;
    overallCompletionRate: number;
  };
  clinicData: ClinicAnalyticsItem[];
  subjectData: SubjectAnalyticsItem[];
  studentData: StudentAnalyticsItem[];
}

export interface RegisterWalkInPayload {
  patientInfo: {
    full_name: string;
    phone: string;
    dateOfBirth: string;
    gender: "male" | "female";
    medical_history?: string;
    current_medications?: string;
    allergies?: string;
  };
  symptoms?: string;
  chiefComplaint?: string;
}

export interface ClinicSection {
  id?: number;
  name: string;
}

export interface SectionSupervisorPayload {
  section_id: number;
  supervisor_id: number;
}