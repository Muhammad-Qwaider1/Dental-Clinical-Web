// ── Auth & Users ──────────────────────────────────────────────────────────────

export type UserRole = "admin" | "patient_coordinator" | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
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
  id: string;
  patientId: string;
  patientName: string;
  studentId: string;
  studentName: string;
  subject: string;
  procedure: ProcedureType;
  status: CaseStatus;
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  scheduledDate?: string;
  clinicRoom?: string;
  xrayUploaded?: boolean;
  photosUploaded?: boolean;
  
  evaluation?: EvaluationRubric; 
  commentHistory?: {
    text: string;
    timestamp: string;
  }[];
}

// ── Patients (تم التعديل والتطابق مع الداتابيز المرفقة) ───────────────────────────

export type TriageLevel = "routine" | "urgent" | "emergency";
export type PatientStatus = "unassigned" | "assigned" | "in_treatment" | "completed" | "follow_up";

export interface Patient {
  id: string; // تسلسلي SERIAL PRIMARY KEY بالداتابيز
  full_name: string; // تم التعديل من name لـ full_name ليتطابق مع VARCHAR NOT NULL
  phone: string; // VARCHAR NOT NULL
  is_walkin: boolean; // BOOLEAN NOT NULL DEFAULT false (قادم من عيادة أو موبايل)
  medical_history?: string; // TEXT
  allergies?: string; // TEXT
  current_medications?: string; // TEXT
  created_at: string; // TIMESTAMP NOT NULL DEFAULT now()
  userId?: number; // INTEGER UNIQUE مرتبط بحساب المستخدم للموبايل
  
  // حقول إضافية يحتاجها الفرونت إند لإدارة وتوزيع الحالات بالكلية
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

// ── Students ───────────────────────────────────────────────────────────────────

export type CompetencyLevel = "beginner" | "intermediate" | "advanced" | "competent";

export interface Student {
  id: string;
  name: string;
  email: string;
  academicYear: number;
  cohort: string;
  completedCases: number;
  requiredCases: number;
  overallGrade: number;
  competencyLevel: CompetencyLevel;
  subjects: StudentSubject[];
  lastActivity: string;
  complianceScore?: number; 
  qualityIssues?: string[]; 
}

export interface StudentSubject {
  subjectId: string;
  subjectName: string;
  completed: number;
  required: number;
  grade?: number;
}

// ── Admin ──────────────────────────────────────────────────────────────────────

export interface AcademicSubject {
  id: string;
  name: string;
  code: string;
  academicYear: number;
  requiredCases: number;
  procedures: ProcedureType[];
  enrolledStudents: number;
}

export interface Clinic {
  id: string;
  name: string;
  location: string;
  chairs: number;
  activeChairs: number;
  schedule: string;
  status: "active" | "inactive" | "maintenance";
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

// ── API ─────────────────────────────────────────────────────────────────────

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