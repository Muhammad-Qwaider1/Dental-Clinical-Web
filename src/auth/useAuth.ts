import { useContext } from "react";
import { AuthContext } from "./AuthContext";
import type { UserRole } from "@/types";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function getRoleHomePath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "patient_coordinator":
      return "/coordinator";
    default:
      return "/login";
  }
}