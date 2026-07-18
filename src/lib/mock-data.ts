import type {
  User, ClinicalCase, Patient, Student,
  AcademicSubject, Clinic, SystemLog, ChartDataPoint,
  ClinicSession,
} from "@/types";

// ── Demo Users (credentials: email + password "demo") ─────────────────────────
export const DEMO_USERS: (User & { password: string })[] = [
  {
    id: "u-001",
    name: "Ahmad Hassan",
    email: "admin@dental.edu",
    password: "demo",
    role: "admin",
    department: "Administration",
    createdAt: "2023-08-15",
  },
  {
    id: "u-002",
    name: "Layla Mansour",
    email: "coordinator@dental.edu",
    password: "demo",
    role: "patient_coordinator",
    department: "Patient Services",
    createdAt: "2023-09-10",
  },
];

// ── Clinical Cases (تعبئة الحالات لتجربة شاشة المشرف والـ Verifications) ─────────────────────────────
export const MOCK_CASES: ClinicalCase[] = [
  {
    id: "c-001",
    patientId: "p-001",
    patientName: "Fatima Khalil",
    studentId: "s-001",
    studentName: "Rania Khalil",
    subject: "Endodontics II",
    procedure: "Root Canal",
    status: "pending_review",
    diagnosis: "Irreversible Pulpitis - Tooth #16",
    treatmentPlan: "Pulpectomy and obturation using lateral condensation.",
    xrayUploaded: true,
    photosUploaded: true,
    createdAt: "2026-06-18T09:00:00Z",
    updatedAt: "2026-06-20T14:30:00Z",
    clinicRoom: "Room A-12",
    scheduledDate: "2026-06-20",
    notes: "Patient compliance is high. Local anesthesia administered successfully."
  },
  {
    id: "c-002",
    patientId: "p-002",
    patientName: "Omar Hassan",
    studentId: "s-002",
    studentName: "Omar Saeed",
    subject: "Restorative I",
    procedure: "Crown",
    status: "in_progress",
    diagnosis: "Fractured Mesio-occlusal cusp - Tooth #46",
    treatmentPlan: "Full PFM Crown preparation.",
    xrayUploaded: true,
    photosUploaded: false,
    createdAt: "2026-06-19T10:00:00Z",
    updatedAt: "2026-06-19T11:45:00Z",
    clinicRoom: "Room B-05",
    scheduledDate: "2026-06-19"
  },
  {
    id: "c-003",
    patientId: "p-003",
    patientName: "Lina Ahmed",
    studentId: "s-003",
    studentName: "Hana Karimi",
    subject: "Prosthodontics I",
    procedure: "Crown",
    status: "completed",
    diagnosis: "Missing teeth #21, #22",
    treatmentPlan: "3-unit bridge preparation and cementation.",
    xrayUploaded: true,
    photosUploaded: true,
    createdAt: "2026-06-15T08:30:00Z",
    updatedAt: "2026-06-17T15:00:00Z",
    clinicRoom: "Room C-03",
    scheduledDate: "2026-06-17"
  },
  {
    id: "c-004",
    patientId: "p-004",
    patientName: "Ali Qasim",
    studentId: "s-004",
    studentName: "Khalid Mansoor",
    subject: "Periodontics I",
    procedure: "Scaling",
    status: "pending_review",
    diagnosis: "Chronic Generalized Periodontitis",
    treatmentPlan: "Full mouth scaling and root planing (SRP).",
    xrayUploaded: false,
    photosUploaded: true,
    createdAt: "2026-06-20T11:00:00Z",
    updatedAt: "2026-06-20T12:15:00Z",
    clinicRoom: "Room A-08",
    scheduledDate: "2026-06-20"
  }
];

// ── Patients ───────────────────────────────────────────────────────────────────
export const MOCK_PATIENTS: Patient[] = [
  { 
    id: "p-001", 
    full_name: "Fatima Khalil", 
    email: "fatima.k@gmail.com", 
    phone: "+963933111222", 
    is_walkin: false, // مسجلة عبر تطبيق الموبايل
    medical_history: "Diabetes Type 2 controlled", 
    allergies: "Penicillin", 
    current_medications: "Metformin 500mg",
    created_at: "2026-05-10T08:30:00Z", 
    userId: 101,
    age: 34,
    gender: "female",
    chiefComplaint: "Severe throbbing tooth pain in upper right side",
    status: "in_treatment", 
    triageLevel: "routine", 
    assignedStudentId: "s-001",
    assignedStudentName: "Rania Khalil",
    assignedClinic: "Endodontics Clinic"
  },
  { 
    id: "p-002", 
    full_name: "Omar Hassan", 
    email: "omar.h@gmail.com", 
    phone: "+963944222333", 
    is_walkin: false, // تطبيق موبايل
    medical_history: "None", 
    allergies: "None", 
    current_medications: "None",
    created_at: "2026-05-12T11:15:00Z",
    userId: 102,
    age: 42,
    gender: "male",
    chiefComplaint: "Broken molar cusp during eating",
    status: "in_treatment", 
    triageLevel: "routine", 
    assignedStudentId: "s-002",
    assignedStudentName: "Omar Saeed",
    assignedClinic: "Restorative Clinic"
  },
  { 
    id: "p-003", 
    full_name: "Lina Ahmed", 
    email: "lina.a@gmail.com", 
    phone: "+963955333444", 
    is_walkin: true, // مريض Walk-in سجل مباشرة بالكلية
    medical_history: "Mild Asthma", 
    allergies: "Sulfonamides", 
    current_medications: "Ventolin inhaler PRN",
    created_at: "2026-05-01T09:00:00Z",
    age: 23,
    gender: "female",
    chiefComplaint: "Bleeding gums and routine cleaning request",
    status: "completed", 
    triageLevel: "routine", 
    assignedStudentId: "s-003",
    assignedStudentName: "Hana Karimi",
    assignedClinic: "Periodontics Clinic"
  },
  { 
    id: "p-004", 
    full_name: "Ali Qasim", 
    email: "ali.q@gmail.com", 
    phone: "+963966444555", 
    is_walkin: true, // مريض مباشر Walk-in بالطوارئ
    medical_history: "Hypertension controlled", 
    allergies: "None", 
    current_medications: "Amlodipine 5mg",
    created_at: "2026-06-19T14:20:00Z",
    age: 55,
    gender: "male",
    chiefComplaint: "Acute swelling in the lower left jaw with fever",
    status: "unassigned", 
    triageLevel: "emergency"
  },
  { 
    id: "p-005", 
    full_name: "Noura Al-Shammari", 
    email: "noura.s@gmail.com", 
    phone: "+963977555666", 
    is_walkin: false, // تطبيق موبايل
    medical_history: "None", 
    allergies: "Aspirin", 
    current_medications: "None",
    created_at: "2026-06-20T10:05:00Z",
    userId: 105,
    age: 29,
    gender: "female",
    chiefComplaint: "Wisdom tooth discomfort and pressure",
    status: "unassigned", 
    triageLevel: "urgent"
  }
];

// ── Students ───────────────────────────────────────────────────────
export const MOCK_STUDENTS: Student[] = [
  {
    id: "s-001", name: "Rania Khalil", email: "rania.k@dental.edu",
    academicYear: 4, cohort: "2022-2023", completedCases: 18, requiredCases: 25,
    overallGrade: 87, competencyLevel: "advanced",
    lastActivity: "2026-06-04",
    complianceScore: 92,
    qualityIssues: ["Late documentation in 2 cases"],
    subjects: [
      { subjectId: "sub-001", subjectName: "Oral Surgery I", completed: 5, required: 6, grade: 88 },
      { subjectId: "sub-002", subjectName: "Oral Diagnosis", completed: 4, required: 5, grade: 91 },
      { subjectId: "sub-003", subjectName: "Restorative I", completed: 9, required: 14, grade: 84 },
    ],
  },
  {
    id: "s-002", name: "Omar Saeed", email: "omar.s@dental.edu",
    academicYear: 4, cohort: "2022-2023", completedCases: 14, requiredCases: 25,
    overallGrade: 78, competencyLevel: "intermediate",
    lastActivity: "2026-06-03",
    complianceScore: 81,
    qualityIssues: ["Incomplete radiographic interpretation"],
    subjects: [
      { subjectId: "sub-004", subjectName: "Endodontics II", completed: 3, required: 5, grade: 75 },
      { subjectId: "sub-005", subjectName: "Orthodontics I", completed: 4, required: 6, grade: 82 },
      { subjectId: "sub-003", subjectName: "Restorative I", completed: 7, required: 14, grade: 77 },
    ],
  },
  {
    id: "s-003", name: "Hana Karimi", email: "hana.k@dental.edu",
    academicYear: 5, cohort: "2021-2022", completedCases: 23, requiredCases: 25,
    overallGrade: 92, competencyLevel: "competent",
    lastActivity: "2026-06-04",
    complianceScore: 95,
    qualityIssues: [],
    subjects: [
      { subjectId: "sub-006", subjectName: "Prosthodontics I", completed: 6, required: 6, grade: 95 },
      { subjectId: "sub-007", subjectName: "Implantology I", completed: 4, required: 5, grade: 90 },
      { subjectId: "sub-003", subjectName: "Restorative I", completed: 13, required: 14, grade: 91 },
    ],
  },
  {
    id: "s-004", name: "Khalid Mansoor", email: "khalid.m@dental.edu",
    academicYear: 3, cohort: "2023-2024", completedCases: 8, requiredCases: 20,
    overallGrade: 72, competencyLevel: "beginner",
    lastActivity: "2026-05-30",
    complianceScore: 68,
    qualityIssues: ["Multiple late submissions", "Poor infection control documentation"],
    subjects: [
      { subjectId: "sub-008", subjectName: "Periodontics I", completed: 4, required: 6, grade: 70 },
      { subjectId: "sub-003", subjectName: "Restorative I", completed: 4, required: 14, grade: 74 },
    ],
  },
  {
    id: "s-005", name: "Nour Eldin", email: "nour.e@dental.edu",
    academicYear: 3, cohort: "2023-2024", completedCases: 6, requiredCases: 20,
    overallGrade: 68, competencyLevel: "beginner",
    lastActivity: "2026-06-02",
    complianceScore: 65,
    qualityIssues: ["Incomplete consent forms"],
    subjects: [
      { subjectId: "sub-003", subjectName: "Restorative I", completed: 5, required: 14, grade: 67 },
      { subjectId: "sub-008", subjectName: "Periodontics I", completed: 1, required: 6, grade: 69 },
    ],
  },
];

// ── Clinic Sessions ─────────────────────────────────────────────────────
export const MOCK_CLINIC_SESSIONS: ClinicSession[] = [
  {
    id: "CS-001",
    clinicName: "Main Dental Clinic",
    room: "Room A-12",
    time: "09:30 - 11:00",
    status: "ongoing",
    studentName: "Rania Khalil",
    patientName: "Fatima Khalil",
    procedure: "Root Canal Treatment",
    qualityFlags: ["Late Start", "Documentation Pending"],
    xrayUploaded: true,
    photosUploaded: true,
    notes: "Patient reported moderate pain during access opening.",
  },
  {
    id: "CS-002",
    clinicName: "Main Dental Clinic",
    room: "Room B-05",
    time: "11:30 - 13:00",
    status: "scheduled",
    studentName: "Omar Saeed",
    patientName: "Omar Hassan",
    procedure: "Crown Preparation",
    qualityFlags: [],
    xrayUploaded: true,
    photosUploaded: false,
  },
  {
    id: "CS-003",
    clinicName: "Pediatric Wing",
    room: "Room C-03",
    time: "14:00 - 15:30",
    status: "ongoing",
    studentName: "Hana Karimi",
    patientName: "Lina Ahmed",
    procedure: "Pediatric Extraction",
    qualityFlags: ["High Complexity"],
    xrayUploaded: true,
    photosUploaded: true,
    notes: "Child cooperative after nitrous oxide.",
  },
  {
    id: "CS-004",
    clinicName: "Main Dental Clinic",
    room: "Room A-08",
    time: "16:00 - 17:30",
    status: "scheduled",
    studentName: "Khalid Mansoor",
    patientName: "Ali Qasim",
    procedure: "Implant Impression",
    qualityFlags: ["Documentation Pending"],
    xrayUploaded: false,
    photosUploaded: true,
  },
];

// ── Academic Subjects ──────────────────────────────────────────────────────────
export const MOCK_SUBJECTS: AcademicSubject[] = [
  { id: "sub-001", name: "Oral Surgery I", code: "OS-301", academicYear: 4, requiredCases: 6, procedures: ["Extraction"],enrolledStudents: 22 },
  { id: "sub-002", name: "Oral Diagnosis", code: "OD-201", academicYear: 3, requiredCases: 5, procedures: ["Diagnosis"],enrolledStudents: 30 },
  { id: "sub-003", name: "Restorative I", code: "REST-201", academicYear: 3, requiredCases: 14, procedures: ["Filling", "Crown"],enrolledStudents: 30 },
  { id: "sub-004", name: "Endodontics II", code: "ENDO-302", academicYear: 4, requiredCases: 5, procedures: ["Root Canal"],enrolledStudents: 22 },
  { id: "sub-005", name: "Orthodontics I", code: "ORTHO-401", academicYear: 4, requiredCases: 6, procedures: ["Orthodontics"],enrolledStudents: 20 },
  { id: "sub-006", name: "Prosthodontics I", code: "PROS-401", academicYear: 5, requiredCases: 6, procedures: ["Crown", "Prosthodontics"],enrolledStudents: 18 },
  { id: "sub-007", name: "Implantology I", code: "IMPL-501", academicYear: 5, requiredCases: 5, procedures: ["Implant"],enrolledStudents: 15 },
  { id: "sub-008", name: "Periodontics I", code: "PERIO-301", academicYear: 3, requiredCases: 6, procedures: ["Scaling", "Periodontics"],enrolledStudents: 30 },
];

// ── Clinics ────────────────────────────────────────────────────────────────────
export const MOCK_CLINICS: Clinic[] = [
  { id: "cl-001", name: "Oral Surgery Clinic", location: "Building A, Floor 2", chairs: 6, activeChairs: 5,schedule: "Sun-Thu 08:00-17:00", status: "active" },
  { id: "cl-002", name: "Endodontics Clinic", location: "Building A, Floor 3", chairs: 4, activeChairs: 4,schedule: "Sun-Thu 08:00-17:00", status: "active" },
  { id: "cl-003", name: "Prosthodontics Clinic", location: "Building B, Floor 1", chairs: 8, activeChairs: 6,schedule: "Sun-Thu 08:00-17:00", status: "active" },
  { id: "cl-004", name: "Orthodontics Clinic", location: "Building B, Floor 2", chairs: 10, activeChairs: 8,schedule: "Sun-Thu 08:00-16:00", status: "active" },
  { id: "cl-005", name: "Periodontics Clinic", location: "Building C, Floor 1", chairs: 6, activeChairs: 3,schedule: "Sun-Thu 09:00-17:00", status: "active" },
  { id: "cl-006", name: "Implantology Suite", location: "Building C, Floor 2", chairs: 3, activeChairs: 2,schedule: "Mon-Wed 08:00-14:00", status: "active" },
  { id: "cl-007", name: "Diagnostic & Imaging", location: "Building A, Floor 1", chairs: 2, activeChairs: 0,schedule: "Sun-Thu 08:00-17:00", status: "maintenance" },
];

// ── System Logs ────────────────────────────────────────────────────────────────
export const MOCK_LOGS: SystemLog[] = [
  { id: "log-001", userId: "u-001", userName: "Dr. Sarah Al-Rashidi", action: "Approved clinical case", resource: "Case #c-003", timestamp: "2026-06-04T14:22:00Z", level: "info" },
  { id: "log-002", userId: "u-003", userName: "Layla Mansour", action: "Registered new patient", resource: "Patient Noura Al-Shammari", timestamp: "2026-06-05T09:05:00Z", level: "info" },
  { id: "log-003", userId: "u-002", userName: "Ahmad Hassan", action: "Created user account", resource: "User Nour Eldin", timestamp: "2026-06-03T11:30:00Z", level: "info" },
  { id: "log-004", userId: "u-001", userName: "Dr. Sarah Al-Rashidi", action: "Rejected clinical case", resource: "Case #c-005", timestamp: "2026-06-02T16:45:00Z", level: "warning" },
  { id: "log-005", userId: "u-002", userName: "Ahmad Hassan", action: "Modified clinic schedule", resource: "Orthodontics Clinic", timestamp: "2026-06-01T10:00:00Z", level: "info" },
  { id: "log-006", userId: "u-003", userName: "Layla Mansour", action: "Reassigned patient", resource: "Patient Ali Qasim → Prosthodontics", timestamp: "2026-05-31T13:15:00Z", level: "info" },
  { id: "log-007", userId: "s-001", userName: "Rania Khalil", action: "Uploaded X-ray", resource: "Case #c-001", timestamp: "2026-06-04T10:00:00Z", level: "info" },
  { id: "log-008", userId: "u-002", userName: "Ahmad Hassan", action: "Failed login attempt", resource: "auth", timestamp: "2026-06-04T08:30:00Z", level: "error" },
];

// ── Chart Data ────────────────────────────────────────────────────────────────
export const MOCK_CASE_TREND: ChartDataPoint[] = [
  { label: "Jan", value: 42, secondary: 38 },
  { label: "Feb", value: 55, secondary: 49 },
  { label: "Mar", value: 61, secondary: 55 },
  { label: "Apr", value: 48, secondary: 44 },
  { label: "May", value: 73, secondary: 66 },
  { label: "Jun", value: 38, secondary: 31 },
];

export const MOCK_PATIENT_FLOW: ChartDataPoint[] = [
  { label: "Mon", value: 12 },
  { label: "Tue", value: 18 },
  { label: "Wed", value: 15 },
  { label: "Thu", value: 21 },
  { label: "Fri", value: 8 },
  { label: "Sun", value: 16 },
];