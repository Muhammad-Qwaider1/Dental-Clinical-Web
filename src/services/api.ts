/**
 * Abstracted API Service Layer
 * All functions return Promises — swap mock implementations for real HTTP calls later.
 */

import type {
  ClinicalCase, Patient, Student, AcademicSubject,
  Clinic, SystemLog, User, CaseStatus, ClinicSession
} from "@/types";
import {
  MOCK_CASES, MOCK_PATIENTS, MOCK_STUDENTS, MOCK_SUBJECTS,
  MOCK_CLINICS, MOCK_LOGS, MOCK_CLINIC_SESSIONS
} from "@/lib/mock-data";

const delay = (ms = 300) => new Promise(res => setTimeout(res, ms));

// ── Clinical Cases ─────────────────────────────────────────────────────────────
export const getClinicalCases = async (): Promise<ClinicalCase[]> => {
  await delay();
  return [...MOCK_CASES];
};

export const getClinicalCase = async (id: string): Promise<ClinicalCase | null> => {
  await delay(150);
  return MOCK_CASES.find(c => c.id === id) ?? null;
};

export const updateCaseStatus = async (id: string, status: CaseStatus, notes?: string): Promise<ClinicalCase> => {
  await delay(400);
  const c = MOCK_CASES.find(c => c.id === id);
  if (!c) throw new Error("Case not found");
  
  // تحديث الحالة في المصفوفة الوهمية محلياً لتنعكس أثناء التجريب بالـ UI
  c.status = status;
  if (notes) c.notes = notes;
  c.updatedAt = new Date().toISOString();
  
  return { ...c };
};

export const getPendingCases = async (): Promise<ClinicalCase[]> => {
  await delay();
  return MOCK_CASES.filter(c => c.status === "pending_review" || c.status === "in_progress");
};

// ── Clinic Sessions (الجلسات الحية للمشرف) ──────────────────────────────────────────
export const getClinicSessions = async (): Promise<ClinicSession[]> => {
  await delay(250);
  return [...MOCK_CLINIC_SESSIONS];
};

// ── Patients ───────────────────────────────────────────────────────────────────
export const getPatients = async (): Promise<Patient[]> => {
  await delay();
  return [...MOCK_PATIENTS];
};

export const getUnassignedPatients = async (): Promise<Patient[]> => {
  await delay();
  return MOCK_PATIENTS.filter(p => p.status === "unassigned");
};

export const getPatient = async (id: string): Promise<Patient | null> => {
  await delay(150);
  return MOCK_PATIENTS.find(p => p.id === id) ?? null;
};

// ── Students ───────────────────────────────────────────────────────────────────
export const getStudents = async (): Promise<Student[]> => {
  await delay();
  return [...MOCK_STUDENTS];
};

export const getStudent = async (id: string): Promise<Student | null> => {
  await delay(150);
  return MOCK_STUDENTS.find(s => s.id === id) ?? null;
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const getUsers = async (): Promise<User[]> => {
  await delay();
  const { DEMO_USERS } = await import("@/lib/mock-data");
  return DEMO_USERS.map(({ password: _p, ...u }) => u);
};

// ── Academic Subjects ──────────────────────────────────────────────────────────
export const getSubjects = async (): Promise<AcademicSubject[]> => {
  await delay();
  return [...MOCK_SUBJECTS];
};

// ── Clinics ────────────────────────────────────────────────────────────────────
export const getClinics = async (): Promise<Clinic[]> => {
  await delay();
  return [...MOCK_CLINICS];
};

// ── System Logs ────────────────────────────────────────────────────────────────
export const getSystemLogs = async (): Promise<SystemLog[]> => {
  await delay();
  return [...MOCK_LOGS].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
};

// ── Dashboard Stats ────────────────────────────────────────────────────────────

export const getAdminStats = async () => {
  await delay(200);
  return {
    totalUsers: 3 + MOCK_STUDENTS.length,
    totalStudents: MOCK_STUDENTS.length,
    totalClinics: MOCK_CLINICS.length,
    activeClinics: MOCK_CLINICS.filter(c => c.status === "active").length,
    totalSubjects: MOCK_SUBJECTS.length,
    totalPatients: MOCK_PATIENTS.length,
    systemAlerts: 1,
  };
};

export const getCoordinatorStats = async () => {
  await delay(200);
  return {
    totalPatients: MOCK_PATIENTS.length,
    unassigned: MOCK_PATIENTS.filter(p => p.status === "unassigned").length,
    inTreatment: MOCK_PATIENTS.filter(p => p.status === "in_treatment").length,
    completed: MOCK_PATIENTS.filter(p => p.status === "completed").length,
    emergency: MOCK_PATIENTS.filter(p => p.triageLevel === "emergency").length,
    avgWaitDays: 2.4,
  };
};