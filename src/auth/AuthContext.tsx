import React, { createContext, useState, useCallback, useEffect } from "react";
import type { User, UserRole } from "@/types";
import { apiClient } from "@/lib/apiClient";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const USER_STORAGE_KEY = "dental_auth_user";
const TOKEN_STORAGE_KEY = "dental_access_token";

// Mapping من Role الباك → Role الفرونت
function mapBackendRole(backendRole: string): UserRole {
  switch (backendRole) {
    case "admin":
      return "admin";
    case "coordinator":
      return "patient_coordinator";
    case "student":
      return "student";
    default:
      return "patient_coordinator"; // fallback
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(USER_STORAGE_KEY);
      return stored ? (JSON.parse(stored) as User) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [user]);

  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
      try {
        const response = await apiClient.post("/auth/staff/login", {
          email,
          password,
        });

        // نتعامل مع احتمال وجود Interceptor يغلّف الرد
        const payload = response.data?.data ?? response.data;

        const { accessToken, user: backendUser } = payload;

        if (!accessToken || !backendUser) {
          return { success: false, error: "Invalid response from server" };
        }

        // تخزين التوكن
        localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);

        // تحويل البيانات لشكل الفرونت
        const mappedUser: User = {
          id: String(backendUser.id),
          name: backendUser.full_name,
          email: email,
          role: mapBackendRole(backendUser.role),
          createdAt: new Date().toISOString(),
        };

        setUser(mappedUser);
        return { success: true, user: mappedUser };
      } catch (err: any) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Login failed";
        return { success: false, error: Array.isArray(message) ? message[0] : message };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // حتى لو فشل، نمسح محلياً
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}