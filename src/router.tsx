import { Navigate } from "react-router-dom";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { DashboardLayout } from "./components/shared/DashboardLayout";
// Public
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";


// Admin
import AdminDashboard  from "./pages/admin/AdminDashboard";
import UserManagement  from "./pages/admin/UserManagement";
import AcademicConfig  from "./pages/admin/AcademicConfig";
import ClinicManagement from "./pages/admin/ClinicManagement";
import SystemSettings  from "./pages/admin/SystemSettings";
import AdminAnalytics from "./pages/admin/AdminAnalytics";

// Coordinator
import CoordinatorDashboard from "./pages/coordinator/CoordinatorDashboard";
import PatientManagement    from "./pages/coordinator/PatientManagement";
import CaseRouting          from "./pages/coordinator/CaseRouting";
import CaseTransfers        from "./pages/coordinator/CaseTransfers";
import CoordinatorAnalytics from "./pages/coordinator/CoordinatorAnalytics";
import IdleCases            from "./pages/coordinator/IdleCases";



export const routers = [
  // Public routes
  { path: "/",      name: "root",  element: <Navigate to="/login" replace /> },
  { path: "/login", name: "login", element: <Login /> },

  // ── Admin ────────────────────────────────────────────────────────────────────
  {
    path: "/admin",
    name: "admin-root",
    element: (
      <ProtectedRoute allowedRole="admin">
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,      element: <AdminDashboard /> },
      { path: "users",    element: <UserManagement /> },
      { path: "academic", element: <AcademicConfig /> },
      { path: "clinics",  element: <ClinicManagement /> },
      { path: "analytics", element: <AdminAnalytics /> },
      { path: "settings", element: <SystemSettings /> },
    ],
  },

  // ── Coordinator ──────────────────────────────────────────────────────────────
  {
    path: "/coordinator",
    name: "coordinator-root",
    element: (
      <ProtectedRoute allowedRole="patient_coordinator">
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true,       element: <CoordinatorDashboard /> },
      { path: "patients",  element: <PatientManagement /> },
      { path: "routing",   element: <CaseRouting /> },
      { path: "transfers", element: <CaseTransfers /> },
      { path: "analytics", element: <CoordinatorAnalytics /> },
      { path: "idle-cases", element: <IdleCases /> },
    ],
  },

  // Catch-all
  { path: "*", name: "404", element: <NotFound /> },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;