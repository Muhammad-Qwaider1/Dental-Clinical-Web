import { useEffect, useState, useRef, ChangeEvent } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  getStaffUsers,
  getStudentsForAdmin,
  updateUserStatus,
  createStudent,
  createSupervisor,
  createCoordinator,
  importStudents,
} from "@/services/api";
import type { User, UserRole } from "@/types";
import {
  Plus,
  Search,
  UserCog,
  GraduationCap,
  X,
  FileSpreadsheet,
  Lock,
  Unlock,
  AlertTriangle,
  Filter,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Mail,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "staff" | "students";
type YearFilter = "all" | 4 | 5;
type ViewMode = "table" | "grid";
type StaffStatusFilter = "all" | "active" | "frozen";

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [dynamicStudents, setDynamicStudents] = useState<User[]>([]);
  const [tab, setTab] = useState<Tab>("staff");
  const [search, setSearch] = useState("");
  const [studentYearFilter, setStudentYearFilter] = useState<YearFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [userToToggle, setUserToToggle] = useState<User | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [staffStatusFilter, setStaffStatusFilter] =
    useState<StaffStatusFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const itemsPerPage = 12;

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "patient_coordinator" as UserRole,
    department: "",
    father_name: "",
    universityId: "",
    academicYear: 4,
    cohortGroup: "Group A",
    phone: "",
    schedules: [] as {
      day_of_week: string;
      start_time: string;
      end_time: string;
    }[],
  });

  const loadData = async () => {
    try {
      const [staff, students] = await Promise.all([
        getStaffUsers(),
        getStudentsForAdmin(),
      ]);
      setUsers(
        staff.map((u) => ({
          ...u,
          status: u.status || "active",
          permissions: u.permissions || {
            canEditRubrics: true,
            canReassignCases: false,
          },
        })),
      );
      setDynamicStudents(students);
    } catch (err) {
      console.error("Failed to load users:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, studentYearFilter, tab, staffStatusFilter]);

  const staffUsers = users.filter((u) => u.role !== "admin");

  const filteredUsers = staffUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.department &&
        u.department.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus =
      staffStatusFilter === "all" || u.status === staffStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const allStudents = dynamicStudents;
  const countYear4 = allStudents.filter((s) => s.academicYear === 4).length;
  const countYear5 = allStudents.filter((s) => s.academicYear === 5).length;

  const filteredStudents = allStudents.filter((s) => {
    const query = search.toLowerCase();
    const matchesSearch =
      !search ||
      (s.name || "").toLowerCase().includes(query) ||
      (s.universityId || "").includes(query) ||
      (s.email || "").toLowerCase().includes(query) ||
      (s.father_name || (s as any).father_name || "")
        .toLowerCase()
        .includes(query);
    const matchesYear =
      studentYearFilter === "all" || s.academicYear === studentYearFilter;
    return matchesSearch && matchesYear;
  });

  const currentItems = tab === "staff" ? filteredUsers : filteredStudents;
  const totalPages = Math.max(1, Math.ceil(currentItems.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedItems = currentItems.slice(indexOfFirstItem, indexOfLastItem);

  const ROLE_MAP: Record<string, { label: string; variant: any }> = {
    admin: { label: "Admin", variant: "critical" },
    patient_coordinator: { label: "Coordinator", variant: "info" },
    supervisor: { label: "Supervisor", variant: "success" },
    student: { label: "Student", variant: "warning" },
  };

  const resetNewUser = () =>
    setNewUser({
      name: "",
      email: "",
      role: "patient_coordinator",
      department: "",
      father_name: "",
      universityId: "",
      academicYear: 4,
      cohortGroup: "Group A",
      phone: "",
      schedules: [],
    });

  const handleAddScheduleRow = () => {
    setNewUser((prev) => ({
      ...prev,
      schedules: [
        ...prev.schedules,
        { day_of_week: "sunday", start_time: "08:00", end_time: "14:00" },
      ],
    }));
  };

  const handleRemoveScheduleRow = (index: number) => {
    setNewUser((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((_, i) => i !== index),
    }));
  };

  const handleScheduleChange = (
    index: number,
    field: "day_of_week" | "start_time" | "end_time",
    value: string,
  ) => {
    setNewUser((prev) => {
      const updated = [...prev.schedules];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, schedules: updated };
    });
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    resetNewUser();
  };

  const handleAddUser = async () => {
    if (!newUser.name) return;

    // ── student ──────────────────────────────────────
    if (newUser.role === "student") {
      if (!newUser.universityId) return;
      try {
        setIsSubmitting(true);
        await createStudent({
          full_name: newUser.name,
          father_name: newUser.father_name || "—",
          university_id: newUser.universityId,
          email: newUser.email || undefined,
          study_year: Number(newUser.academicYear) || 4,
        });
        const list = await getStudentsForAdmin();
        setDynamicStudents(list);
        setShowAddModal(false);
        resetNewUser();
      } catch (err) {
        console.error(err);
        alert("Failed to create student. Check console / network.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // ── supervisor ──────────────────────────────────────
    if (newUser.role === "supervisor") {
      if (!newUser.email || !newUser.phone || !newUser.father_name) {
        alert("Father name, email, and phone are required for supervisor.");
        return;
      }
      try {
        setIsSubmitting(true);
        await createSupervisor({
          full_name: newUser.name,
          father_name: newUser.father_name,
          email: newUser.email,
          phone: newUser.phone,
          schedules: newUser.schedules, // مررنا المواعيد هنا
        });
        await loadData();
        setShowAddModal(false);
        resetNewUser();
      } catch (err) {
        console.error(err);
        alert("Failed to create supervisor. Check console / network.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // ── coordinator ──────────────────────────────────────
    if (newUser.role === "patient_coordinator") {
      if (!newUser.email || !newUser.phone || !newUser.father_name) {
        alert("Email, phone, and father name are required for coordinator.");
        return;
      }
      try {
        setIsSubmitting(true);
        await createCoordinator({
          full_name: newUser.name,
          father_name: newUser.father_name,
          email: newUser.email,
          phone: newUser.phone,
        });
        await loadData();
        setShowAddModal(false);
        resetNewUser();
      } catch (err) {
        console.error(err);
        alert("Failed to create coordinator. Check console / network.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    alert("Unsupported role.");
  };

  const handleConfirmStatusChange = async () => {
    if (!userToToggle) return;
    try {
      setIsSubmitting(true);
      const isCurrentlyActive = userToToggle.status !== "frozen";
      const nextIsActive = !isCurrentlyActive;

      await updateUserStatus(userToToggle.id, nextIsActive);

      const newStatus = nextIsActive ? "active" : "frozen";

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userToToggle.id ? { ...u, status: newStatus } : u,
        ),
      );
      setDynamicStudents((prev) =>
        prev.map((s) =>
          s.id === userToToggle.id ? { ...s, status: newStatus } : s,
        ),
      );

      setUserToToggle(null);
    } catch (err) {
      console.error("Failed to update user status:", err);
      alert("Failed to update user status.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExcelUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSubmitting(true);
      await importStudents(file);
      alert("Students imported successfully!");
      const list = await getStudentsForAdmin();
      setDynamicStudents(list);
    } catch (err: any) {
      console.error("Failed to import students:", err);
      if (err.response?.status === 409) {
        alert("Conflict: Some or all students in the file already exist.");
      } else {
        alert("Failed to import students. Please check the file format.");
      }
    } finally {
      setIsSubmitting(false);
      e.target.value = "";
    }
  };

  const triggerBulkImport = () => fileInputRef.current?.click();

  const getPaginationRange = (current: number, total: number) => {
    const delta = 1;
    const range: (number | string)[] = [];

    for (let i = 1; i <= total; i++) {
      if (
        i === 1 ||
        i === total ||
        (i >= current - delta && i <= current + delta)
      ) {
        range.push(i);
      } else if (range[range.length - 1] !== "...") {
        range.push("...");
      }
    }
    return range;
  };

  return (
    <div className="flex flex-col">
      <AppHeader
        title="User Management"
        subtitle="Manage university staff, clinical supervisors, and mobile student profiles"
      />

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleExcelUpload}
        accept=".xlsx, .xls"
        className="hidden"
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-[hsl(var(--color-border))] shadow-sm">
          <div className="flex gap-1 p-1 bg-[hsl(var(--color-muted-bg)/0.15)] border border-[hsl(var(--color-border)/0.5)] rounded-lg w-full lg:w-auto">
            <button
              onClick={() => setTab("staff")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 lg:flex-none",
                tab === "staff"
                  ? "bg-primary text-[#031716] shadow-md"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <UserCog size={14} /> University Staff ({filteredUsers.length})
            </button>
            <button
              onClick={() => setTab("students")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 lg:flex-none",
                tab === "students"
                  ? "bg-primary text-[#031716] shadow-md"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <GraduationCap size={14} /> Students ({allStudents.length})
            </button>
          </div>

          <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-end items-center">
            <div className="flex bg-[hsl(var(--color-muted-bg)/0.1)] border border-border p-0.5 rounded-lg mr-2">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-md text-muted-foreground hover:text-foreground transition-colors",
                  viewMode === "grid" && "bg-primary/20 text-primary",
                )}
                title="Grid View"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={cn(
                  "p-1.5 rounded-md text-muted-foreground hover:text-foreground transition-colors",
                  viewMode === "table" && "bg-primary/20 text-primary",
                )}
                title="Table View"
              >
                <List size={15} />
              </button>
            </div>

            <div className="relative flex-1 sm:w-64 min-w-[200px]">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                size={14}
              />
              <input
                type="text"
                placeholder={
                  tab === "staff"
                    ? "Search staff..."
                    : "Search by name or ID..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-primary transition-colors text-foreground"
              />
            </div>

            {tab === "students" && (
              <button
                onClick={triggerBulkImport}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/10 transition-colors disabled:opacity-50"
              >
                <FileSpreadsheet size={14} />{" "}
                {isSubmitting ? "Importing..." : "Import"}
              </button>
            )}

            <button
              onClick={() => {
                setNewUser((prev) => ({
                  ...prev,
                  role: tab === "students" ? "student" : "patient_coordinator",
                }));
                setShowAddModal(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
            >
              <Plus size={14} /> Add User
            </button>
          </div>
        </div>

        {/* Staff */}
        {tab === "staff" && (
          <div className="flex items-center gap-2 bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)] animate-fade-in">
            <div className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium uppercase px-2 border-r border-border mr-1">
              <Filter size={12} className="text-primary" /> Filter Status
            </div>
            {(
              [
                ["all", `All Staff (${staffUsers.length})`],
                [
                  "active",
                  `Active (${staffUsers.filter((u) => u.status === "active").length})`,
                ],
                [
                  "frozen",
                  `Frozen (${staffUsers.filter((u) => u.status === "frozen").length})`,
                ],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setStaffStatusFilter(key);
                  setCurrentPage(1);
                }}
                className={cn(
                  "px-3 py-1 text-xs rounded-full border transition-all font-medium",
                  staffStatusFilter === key
                    ? "bg-primary/10 text-primary border-primary/40 shadow-sm"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Students */}
        {tab === "students" && (
          <div className="flex items-center gap-2 bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)] animate-fade-in">
            <div className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium uppercase px-2 border-r border-border mr-1">
              <Filter size={12} className="text-primary" /> Filter Year
            </div>
            <div className="flex gap-1.5">
              {(
                [
                  ["all", `All Student (${allStudents.length})`],
                  [4, `4th Year (${countYear4})`],
                  [5, `5th Year (${countYear5})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={String(key)}
                  onClick={() => setStudentYearFilter(key as YearFilter)}
                  className={cn(
                    "px-3 py-1 text-xs rounded-full border transition-all font-medium",
                    studentYearFilter === key
                      ? "bg-primary/10 text-primary border-primary/40 shadow-sm"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Staff list */}
        {tab === "staff" &&
          (viewMode === "table" ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      User Info
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      Father Name
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      Phone
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      Role Type
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-center">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--color-border)/0.5)]">
                  {paginatedItems.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-sm text-foreground">
                          {u.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {u.email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground/90">
                        {(u as any).father_name || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground/80 font-mono">
                        {u.phone || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          variant={ROLE_MAP[u.role]?.variant || "default"}
                          label={ROLE_MAP[u.role]?.label || u.role}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          variant={
                            u.status === "frozen" ? "warning" : "success"
                          }
                          label={u.status === "frozen" ? "Frozen" : "Active"}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setUserToToggle(u)}
                          className={cn(
                            "px-2.5 py-1 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 mx-auto",
                            u.status === "frozen"
                              ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30",
                          )}
                        >
                          {u.status === "frozen" ? (
                            <>
                              <Unlock size={12} /> Activate
                            </>
                          ) : (
                            <>
                              <Lock size={12} /> Freeze
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
              {paginatedItems.map((u) => (
                <div
                  key={u.id}
                  className="bg-card p-4 rounded-xl border border-border hover:border-primary/40 transition-all flex flex-col justify-between relative group shadow-sm bg-gradient-to-br from-card to-[hsl(var(--color-muted-bg)/0.02)]"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground/80 border border-border">
                        {u.father_name || "-"}
                      </span>
                      <button
                        onClick={() => setUserToToggle(u)}
                        className={cn(
                          "p-1.5 rounded-md transition-colors text-xs font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100",
                          u.status === "frozen"
                            ? "text-emerald-400 hover:bg-emerald-500/10"
                            : "text-amber-400 hover:bg-amber-500/10",
                        )}
                        title={
                          u.status === "frozen"
                            ? "Activate Account"
                            : "Freeze Account"
                        }
                      >
                        {u.status === "frozen" ? (
                          <Unlock size={14} />
                        ) : (
                          <Lock size={14} />
                        )}
                      </button>
                    </div>
                    <h4 className="font-bold text-sm text-foreground line-clamp-1">
                      {u.name}
                    </h4>
                    <div className="mt-1.5">
                      <StatusBadge
                        variant={ROLE_MAP[u.role]?.variant || "default"}
                        label={ROLE_MAP[u.role]?.label || u.role}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 pt-2 border-t border-border/40">
                      <Mail size={12} className="text-muted-foreground/60" />
                      <span className="line-clamp-1 text-[11px]">
                        {u.email}
                      </span>
                    </div>
                    {u.phone && (
                      <div className="mt-1">
                        <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                          📞 {u.phone}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-1 flex items-center justify-between">
                    <StatusBadge
                      variant={u.status === "frozen" ? "warning" : "success"}
                      label={u.status === "frozen" ? "Frozen" : "Active"}
                    />
                    <span className="text-[9px] text-muted-foreground font-mono">
                      {u.createdAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {tab === "students" &&
          (viewMode === "table" ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      User Info
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      University ID
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                      Academic Level
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-center">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--color-border)/0.5)]">
                  {paginatedItems.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-sm text-foreground">
                          {s.name}
                        </div>

                        <div className="text-xs text-muted-foreground mt-0.5">
                          Father Name:{" "}
                          <span className="text-foreground/80 font-medium">
                            {(s as any).father_name || "—"}
                          </span>
                        </div>

                        <div className="text-xs text-muted-foreground/70 mt-0.5">
                          {s.email || "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-primary font-semibold">
                        {s.universityId || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs text-foreground/90 font-medium">
                        {s.academicYear ? `Year ${s.academicYear}` : "Year —"}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setUserToToggle(s)}
                          className={cn(
                            "px-2.5 py-1 text-xs font-semibold rounded-md transition-colors flex items-center gap-1 mx-auto",
                            s.status === "frozen"
                              ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30",
                          )}
                        >
                          {s.status === "frozen" ? (
                            <>
                              <Unlock size={12} /> Activate
                            </>
                          ) : (
                            <>
                              <Lock size={12} /> Freeze
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
              {paginatedItems.map((s) => (
                <div
                  key={s.id}
                  className="bg-card p-4 rounded-xl border border-border hover:border-primary/40 transition-all flex flex-col justify-between relative group shadow-sm bg-gradient-to-br from-card to-[hsl(var(--color-muted-bg)/0.02)]"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={cn(
                          "text-[10px] px-2 py-0.5 rounded-full font-bold",
                          s.academicYear === 5
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                        )}
                      >
                        {s.academicYear ? `Year ${s.academicYear}` : "Year —"}
                      </span>

                      <button
                        onClick={() => setUserToToggle(s)}
                        className={cn(
                          "p-1.5 rounded-md transition-colors text-xs font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100",
                          s.status === "frozen"
                            ? "text-emerald-400 hover:bg-emerald-500/10"
                            : "text-amber-400 hover:bg-amber-500/10",
                        )}
                        title={
                          s.status === "frozen"
                            ? "Activate Account"
                            : "Freeze Account"
                        }
                      >
                        {s.status === "frozen" ? (
                          <Unlock size={14} />
                        ) : (
                          <Lock size={14} />
                        )}
                      </button>
                    </div>
                    <h4 className="font-bold text-sm text-foreground line-clamp-1">
                      {s.name}
                    </h4>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Father Name:{" "}
                      <span className="text-foreground/80 font-medium">
                        {(s as any).father_name || "—"}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-primary font-semibold mt-1">
                      {s.universityId || "—"}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 pt-2 border-t border-border/40">
                      <Mail size={12} className="text-muted-foreground/60" />
                      <span className="line-clamp-1 text-[11px]">
                        {s.email || "—"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-1 flex items-center justify-between">
                    <span className="text-[9px] text-muted-foreground font-mono">
                      {s.createdAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-card p-3 rounded-xl border border-border mt-4 text-xs shadow-sm">
            <span className="text-muted-foreground text-center sm:text-left">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {indexOfFirstItem + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-foreground">
                {Math.min(indexOfLastItem, currentItems.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {currentItems.length}
              </span>{" "}
              {tab}
            </span>

            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1 sm:pb-0">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-border hover:bg-[hsl(var(--color-muted-bg)/0.1)] transition-colors disabled:opacity-40 shrink-0"
                title="Previous Page"
              >
                <ChevronLeft size={14} />
              </button>

              {getPaginationRange(currentPage, totalPages).map((item, idx) => {
                if (item === "...") {
                  return (
                    <span
                      key={`dots-${idx}`}
                      className="px-2 py-1 text-muted-foreground select-none text-xs font-bold"
                    >
                      ...
                    </span>
                  );
                }

                const pageNum = item as number;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={cn(
                      "min-w-[28px] h-7 px-2 font-medium text-xs rounded-md transition-colors shrink-0 flex items-center justify-center",
                      currentPage === pageNum
                        ? "bg-primary text-[#031716] font-bold shadow-sm"
                        : "text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.1)] hover:text-foreground",
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-border hover:bg-[hsl(var(--color-muted-bg)/0.1)] transition-colors disabled:opacity-40 shrink-0"
                title="Next Page"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {currentItems.length === 0 && (
          <div className="p-8 text-center text-xs text-muted-foreground">
            No accounts matching the search criteria found.
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                {newUser.role === "student" ? (
                  <GraduationCap size={18} className="text-primary" />
                ) : (
                  <UserCog size={18} className="text-primary" />
                )}
                Add New {ROLE_MAP[newUser.role]?.label || "User"}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Account Role Type
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value as UserRole,
                    })
                  }
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                >
                  <option value="patient_coordinator">Coordinator</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="student">Student</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., Kinan Al-Damashqi"
                />
              </div>

              {newUser.role === "student" ? (
                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">
                      Father Name
                    </label>
                    <input
                      type="text"
                      value={newUser.father_name}
                      onChange={(e) =>
                        setNewUser({ ...newUser, father_name: e.target.value })
                      }
                      className="w-full rounded-md border border-primary/30 bg-muted px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., Michael"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">
                      University ID
                    </label>
                    <input
                      type="text"
                      required
                      value={newUser.universityId}
                      onChange={(e) =>
                        setNewUser({ ...newUser, universityId: e.target.value })
                      }
                      className="w-full rounded-md border border-primary/30 bg-muted px-3 py-2 text-xs font-mono focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., S12345678"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) =>
                        setNewUser({ ...newUser, email: e.target.value })
                      }
                      className="w-full rounded-md border border-primary/30 bg-muted px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                      placeholder="student@university.edu"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">
                      Study Year
                    </label>
                    <select
                      value={newUser.academicYear}
                      onChange={(e) =>
                        setNewUser({
                          ...newUser,
                          academicYear: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-md border border-primary/30 bg-muted px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                    >
                      <option value={4}>Year 4</option>
                      <option value={5}>Year 5</option>
                    </select>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Father Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newUser.father_name}
                      onChange={(e) =>
                        setNewUser({ ...newUser, father_name: e.target.value })
                      }
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., Mohammad"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) =>
                        setNewUser({ ...newUser, email: e.target.value })
                      }
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      placeholder="name@dental.edu"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) =>
                        setNewUser({ ...newUser, phone: e.target.value })
                      }
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., +9639xxxxxxxx"
                    />
                  </div>

                  {newUser.role === "supervisor" && (
                    <div className="space-y-3 pt-2 border-t border-border">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-primary uppercase">
                          Working Schedules
                        </label>
                        <button
                          type="button"
                          onClick={handleAddScheduleRow}
                          className="flex items-center gap-1 text-[11px] bg-primary/10 text-primary px-2 py-1 rounded hover:bg-primary/20 transition-colors"
                        >
                          <Plus size={12} /> Add a day
                        </button>
                      </div>

                      {newUser.schedules.length === 0 ? (
                        <p className="text-[11px] text-muted-foreground italic">
                          No working days have been added yet. Click "Add Day"
                          to specify the times.
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {newUser.schedules.map((sched, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 bg-[hsl(var(--color-muted-bg)/0.2)] p-2 rounded-lg border border-border"
                            >
                              <select
                                value={sched.day_of_week}
                                onChange={(e) =>
                                  handleScheduleChange(
                                    idx,
                                    "day_of_week",
                                    e.target.value,
                                  )
                                }
                                className="flex-1 rounded border border-border bg-background px-2 py-1 text-xs text-foreground"
                              >
                                <option value="sunday"> Sunday </option>
                                <option value="monday"> Monday </option>
                                <option value="tuesday"> Tuesday </option>
                                <option value="wednesday"> Wednesday </option>
                                <option value="thursday"> Thursday </option>
                              </select>

                              <input
                                type="time"
                                value={sched.start_time}
                                onChange={(e) =>
                                  handleScheduleChange(
                                    idx,
                                    "start_time",
                                    e.target.value,
                                  )
                                }
                                className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground font-mono"
                              />

                              <span className="text-xs text-muted-foreground">
                                to
                              </span>

                              <input
                                type="time"
                                value={sched.end_time}
                                onChange={(e) =>
                                  handleScheduleChange(
                                    idx,
                                    "end_time",
                                    e.target.value,
                                  )
                                }
                                className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground font-mono"
                              />

                              <button
                                type="button"
                                onClick={() => handleRemoveScheduleRow(idx)}
                                className="text-red-400 hover:text-red-300 p-1"
                                title="Delete this day"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={handleCloseModal}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] text-foreground hover:bg-[hsl(var(--color-muted-bg)/0.2)]"
              >
                Cancel
              </button>
              <button
                onClick={handleAddUser}
                disabled={
                  isSubmitting ||
                  !newUser.name ||
                  (newUser.role === "student" && !newUser.universityId) ||
                  (newUser.role === "supervisor" &&
                    (!newUser.email ||
                      !newUser.phone ||
                      !newUser.father_name)) ||
                  (newUser.role === "patient_coordinator" &&
                    (!newUser.email || !newUser.phone || !newUser.father_name))
                }
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Create Account"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Freeze / Activate */}
      {userToToggle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
                <AlertTriangle
                  size={16}
                  className={
                    userToToggle.status === "frozen"
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }
                />
                {userToToggle.status === "frozen"
                  ? "Activate Account"
                  : "Freeze Account"}
              </h3>
              <button
                onClick={() => setUserToToggle(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-foreground/90 leading-relaxed">
                Are you sure you want to{" "}
                <span className="font-bold">
                  {userToToggle.status === "frozen" ? "activate" : "freeze"}
                </span>{" "}
                the account for{" "}
                <span className="font-semibold text-primary">
                  {userToToggle.name}
                </span>
                ?
              </p>
              <p className="text-[11px] text-muted-foreground">
                {userToToggle.status === "frozen"
                  ? "Activating this account will restore access to system features."
                  : "Freezing this account will restrict the user from signing in or performing actions."}
              </p>
            </div>

            <div className="flex gap-3 p-4 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => setUserToToggle(null)}
                className="flex-1 py-2 text-xs font-medium rounded-lg border border-border text-foreground hover:bg-[hsl(var(--color-muted-bg)/0.2)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmStatusChange}
                disabled={isSubmitting}
                className={cn(
                  "flex-1 py-2 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50",
                  userToToggle.status === "frozen"
                    ? "bg-emerald-600 text-white hover:bg-emerald-500"
                    : "bg-amber-600 text-white hover:bg-amber-500",
                )}
              >
                {isSubmitting
                  ? "Processing..."
                  : userToToggle.status === "frozen"
                    ? "Confirm Activation"
                    : "Confirm Freeze"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
