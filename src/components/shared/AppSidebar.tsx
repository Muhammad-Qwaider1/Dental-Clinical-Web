import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/auth/useAuth";
import { StatusBadge } from "./StatusBadge";
import type { UserRole } from "@/types";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, FileText, Users, CheckSquare, BarChart3,
  Settings, GraduationCap, Building2, BookOpen, LogOut,
  ChevronLeft, ChevronRight, UserCog, ClipboardList,
  Route, Activity, ShieldCheck, Stethoscope, Clock,   // ← Added Clock
} from "lucide-react";



interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  admin: [
    { label: "Dashboard",         path: "/admin",           icon: LayoutDashboard },
    { label: "Users & Roles",     path: "/admin/users",     icon: Users },
    { label: "Academic Config",   path: "/admin/academic",  icon: BookOpen },
    { label: "Clinic Management", path: "/admin/clinics",   icon: Building2 },
    { label: "Analytics",         path: "/admin/analytics", icon: BarChart3 },
    { label: "System Settings",   path: "/admin/settings",  icon: Settings },

  ],
  patient_coordinator: [
    { label: "Dashboard",      path: "/coordinator",            icon: LayoutDashboard },
    { label: "Patients",       path: "/coordinator/patients",   icon: ClipboardList },
    { label: "Case Routing",   path: "/coordinator/routing",    icon: Route },
    { label: "Case Transfers", path: "/coordinator/transfers",  icon: Route },
    { label: "Idle Cases",     path: "/coordinator/idle-cases",  icon: Clock },
    { label: "Flow Analytics", path: "/coordinator/analytics",  icon: Activity },

  ],
};

const ROLE_LABELS: Record<UserRole, { label: string; variant: "success" | "info" | "pending" }> = {
  admin:               { label: "Admin",        variant: "info"    },
  patient_coordinator: { label: "Coordinator", variant: "pending" },
};

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const navItems = ROLE_NAV[user.role];
  const roleInfo = ROLE_LABELS[user.role];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r bg-card transition-all duration-200 ease-out",
        "border-[hsl(var(--color-border))] relative",
        collapsed ? "w-[64px]" : "w-[240px]",
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 border-b border-[hsl(var(--color-border))] px-4 py-4 h-16",
      )}>
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--color-primary)/0.2)]">
          <ShieldCheck size={18} className="text-primary" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-primary leading-none">DentalAcad</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Clinical Training</p>
          </div>
        )}
      </div>

      {/* Role pill */}
      {!collapsed && (
        <div className="px-4 pt-3 pb-1">
          <StatusBadge variant={roleInfo.variant} label={roleInfo.label} dot />
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path.split("/").length <= 2}
            className={({ isActive }) => cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
              "text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.15)] hover:text-foreground",
              isActive && "bg-[hsl(var(--color-primary)/0.18)] text-primary border-l-[3px] border-l-primary pl-[calc(0.75rem-3px)]",
              collapsed && "justify-center px-2",
            )}
          >
            <item.icon size={18} className="flex-shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className={cn(
        "border-t border-[hsl(var(--color-border))] p-3",
        collapsed ? "flex flex-col items-center gap-2" : "space-y-2",
      )}>
        {!collapsed && (
          <div className="px-1">
            <p className="text-xs font-semibold text-foreground truncate">{user.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground",
            "hover:text-red-500 transition-colors w-full",
            collapsed && "justify-center",
          )}
        >
          <LogOut size={15} />
          {!collapsed && "Logout"}
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-[72px] flex h-6 w-6 items-center justify-center rounded-full border border-[hsl(var(--color-border))] bg-card text-muted-foreground hover:text-primary transition-colors z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}