import { useEffect, useState, useRef } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getUsers } from "@/services/api";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import type { User, UserRole } from "@/types";
import { Plus, Search, UserCog, GraduationCap, X, FileSpreadsheet, Edit3, ShieldAlert, Filter, LayoutGrid, List, ChevronLeft, ChevronRight, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
/* eslint-disable @typescript-eslint/no-explicit-any */

type Tab = "staff" | "students";
type YearFilter = "all" | 4 | 5;
type ViewMode = "table" | "grid";
type StaffStatusFilter = "all" | "active" | "frozen";

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [tab, setTab] = useState<Tab>("staff");
  const [search, setSearch] = useState("");
  const [studentYearFilter, setStudentYearFilter] = useState<YearFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [staffStatusFilter, setStaffStatusFilter] = useState<StaffStatusFilter>("all");

  // State للتحكم بالصفحات (Pagination)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Form State للإضافة
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "patient_coordinator" as UserRole,
    department: "",
    universityId: "",
    academicYear: 4,
    cohortGroup: "Group A",
    phone: "",
  });

useEffect(() => {
    getUsers().then((data) => {
      // قمنا باستبدال any بنوع المستخدم الصحيح User
      const enriched = data.map((u: User) => ({
        ...u,
        status: u.status || "active",
        permissions: u.permissions || { canEditRubrics: true, canReassignCases: false }
      }));
      setUsers(enriched);
    });
  }, []);

  // إعادة ضبط الصفحة الأولى عند تغيير الفلاتر أو البحث لتجنب كراش الصفحات
  useEffect(() => {
    setCurrentPage(1);
  }, [search, studentYearFilter, tab]);

const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.department && u.department.toLowerCase().includes(search.toLowerCase()));

    // الفلترة بناءً على حالة الحساب (Active / Frozen)
    const matchesStatus =
      staffStatusFilter === "all" || u.status === staffStatusFilter;

    return matchesSearch && matchesStatus;
  });

  
const initialStudents: User[] = MOCK_STUDENTS.map((s: any) => ({
  id: s.id,
  name: s.name,
  email: s.email,
  role: "student",
  createdAt: "2024-09-01",
  universityId: s.universityId || `2022${String(s.id).replace(/\D/g, "")}`,
  academicYear: s.academicYear || 4,
  cohortGroup: s.cohortGroup || "Group A",
  status: "active"
}));

  const [dynamicStudents, setDynamicStudents] = useState<User[]>([]);
  const allStudents = [...dynamicStudents, ...initialStudents];

  const countYear4 = allStudents.filter(s => s.academicYear === 4).length;
  const countYear5 = allStudents.filter(s => s.academicYear === 5).length;

  const filteredStudents = allStudents.filter(s => {
    const matchesSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.universityId?.includes(search);
    const matchesYear = studentYearFilter === "all" || s.academicYear === studentYearFilter;
    return matchesSearch && matchesYear;
  });

  // حسابات الـ Pagination الآمنة للطلاب والموظفين
  const currentItems = tab === "staff" ? filteredUsers : filteredStudents;
  const totalPages = Math.max(1, Math.ceil(currentItems.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedItems = currentItems.slice(indexOfFirstItem, indexOfLastItem);

const ROLE_MAP: Record<string, { label: string; variant: any }> = {
  admin: { label: "Admin", variant: "critical" },
  patient_coordinator: { label: "Patient Coordinator", variant: "info" },
  supervisor: { label: "Supervisor", variant: "success" },
  student: { label: "Student", variant: "warning" },
};

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return;

    const userToAdd: User = {
      id: `u-${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      department: newUser.role !== "student" ? newUser.department || "General" : undefined,
      createdAt: new Date().toISOString().split("T")[0],
      status: "active",
      universityId: newUser.role === "student" ? newUser.universityId : undefined,
      academicYear: newUser.role === "student" ? newUser.academicYear : undefined,
      cohortGroup: newUser.role === "student" ? newUser.cohortGroup : undefined,
      permissions: newUser.role !== "student" ? { canEditRubrics: true, canReassignCases: false } : undefined,
      phone: newUser.role !== "student" ? newUser.phone : undefined,
    };

    if (newUser.role === "student") {
      setDynamicStudents([userToAdd, ...dynamicStudents]);
    } else {
      setUsers([userToAdd, ...users]);
    }
    
    setShowAddModal(false);
    setNewUser({ name: "", email: "", role: "patient_coordinator", department: "", universityId: "", academicYear: 4, cohortGroup: "Group A", phone: "" });
  };

const handleSaveEdit = () => {
    if (!editingUser) return;

    if (editingUser.role === "student") {
      setDynamicStudents(
        dynamicStudents.map((s) => (s.id === editingUser.id ? editingUser : s))
      );
    } else {
      setUsers(users.map((u) => (u.id === editingUser.id ? editingUser : u)));
    }
    setEditingUser(null);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split("\n");
      const importedStudents: User[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const columns = line.split(",");
        if (columns.length >= 3) {
          importedStudents.push({
            id: `csv-${Date.now()}-${i}`,
            name: columns[0]?.trim() || "Unknown Student",
            email: columns[1]?.trim() || "no-email@dental.edu",
            universityId: columns[2]?.trim() || `CSV${Math.floor(1000 + Math.random() * 9000)}`,
            academicYear: Number(columns[3]) || 4,
            cohortGroup: columns[4]?.trim() || "Group A",
            role: "student",
            createdAt: new Date().toISOString().split("T")[0],
            status: "active"
          });
        }
      }

      if (importedStudents.length > 0) {
        setDynamicStudents((prev) => [...importedStudents, ...prev]);
        alert(`تم بنجاح استيراد ${importedStudents.length} حساب طالب.`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const triggerBulkImport = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col">
      <AppHeader 
        title="User Management" 
        subtitle="Manage university staff, clinical supervisors, and mobile student profiles" 
      />

      <input type="file" ref={fileInputRef} onChange={handleCSVUpload} accept=".csv" className="hidden" />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* شريط التحكم العلوي */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-[hsl(var(--color-border))] shadow-sm">
          <div className="flex gap-1 p-1 bg-[hsl(var(--color-muted-bg)/0.15)] border border-[hsl(var(--color-border)/0.5)] rounded-lg w-full lg:w-auto">
            <button
              onClick={() => setTab("staff")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 lg:flex-none",
                tab === "staff" ? "bg-primary text-[#031716] shadow-md" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <UserCog size={14} /> University Staff ({filteredUsers.length})
            </button>
            <button
              onClick={() => setTab("students")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 lg:flex-none",
                tab === "students" ? "bg-primary text-[#031716] shadow-md" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <GraduationCap size={14} /> Students ({allStudents.length})
            </button>
          </div>

          <div className="flex flex-wrap gap-2 w-full lg:w-auto justify-end items-center">
            {/* أزرار العرض أصبحت تظهر وتتحكم بالتابين الآن */}
            <div className="flex bg-[hsl(var(--color-muted-bg)/0.1)] border border-border p-0.5 rounded-lg mr-2">
              <button
                onClick={() => setViewMode("grid")}
                className={cn("p-1.5 rounded-md text-muted-foreground hover:text-foreground transition-colors", viewMode === "grid" && "bg-primary/20 text-primary")}
                title="Grid View"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={cn("p-1.5 rounded-md text-muted-foreground hover:text-foreground transition-colors", viewMode === "table" && "bg-primary/20 text-primary")}
                title="Table View"
              >
                <List size={15} />
              </button>
            </div>

            <div className="relative flex-1 sm:w-64 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
              <input
                type="text"
                placeholder={tab === "staff" ? "Search staff..." : "Search by name or ID..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-primary transition-colors text-foreground"
              />
            </div>
            
            {tab === "students" && (
              <button
                onClick={triggerBulkImport}
                className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                <FileSpreadsheet size={14} /> Import
              </button>
            )}

            <button
              onClick={() => {
                setNewUser(prev => ({ ...prev, role: tab === "students" ? "student" : "patient_coordinator" }));
                setShowAddModal(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
            >
              <Plus size={14} /> Add User
            </button>
          </div>
        </div>

       {/* ===== فلترة الـ University Staff بناءً على الحالة ===== */}
        {tab === "staff" && (
          <div className="flex items-center gap-2 bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)] animate-fade-in">
            <div className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium uppercase px-2 border-r border-border mr-1">
              <Filter size={12} className="text-primary" /> Filter Status
            </div>
            <button
              onClick={() => { setStaffStatusFilter("all"); setCurrentPage(1); }}
              className={cn(
                "px-3 py-1 text-xs rounded-full border transition-all font-medium",
                staffStatusFilter === "all"
                  ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              All Staff ({users.length})
            </button>
            <button
              onClick={() => { setStaffStatusFilter("active"); setCurrentPage(1); }}
              className={cn(
                "px-3 py-1 text-xs rounded-full border transition-all font-medium",
                staffStatusFilter === "active"
                  ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              Active ({users.filter(u => u.status === "active").length})
            </button>
            <button
              onClick={() => { setStaffStatusFilter("frozen"); setCurrentPage(1); }}
              className={cn(
                "px-3 py-1 text-xs rounded-full border transition-all font-medium",
                staffStatusFilter === "frozen"
                  ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              Frozen ({users.filter(u => u.status === "frozen").length})
            </button>
          </div>
        )}

        {/* فلاتر كبسولات الطلاب */}
        {tab === "students" && (
          <div className="flex items-center gap-2 bg-[hsl(var(--color-muted-bg)/0.05)] p-2 rounded-lg border border-[hsl(var(--color-border)/0.4)] animate-fade-in">
            <div className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium uppercase px-2 border-r border-border mr-1">
              <Filter size={12} className="text-primary" /> Filter Year
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={() => setStudentYearFilter("all")}
                className={cn("px-3 py-1 text-xs rounded-full border transition-all font-medium", studentYearFilter === "all" ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                All Student ({allStudents.length})
              </button>
              <button
                onClick={() => setStudentYearFilter(4)}
                className={cn("px-3 py-1 text-xs rounded-full border transition-all font-medium", studentYearFilter === 4 ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                4th Year ({countYear4})
              </button>
              <button
                onClick={() => setStudentYearFilter(5)}
                className={cn("px-3 py-1 text-xs rounded-full border transition-all font-medium", studentYearFilter === 5 ? "bg-primary/10 text-primary border-primary/40 shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground")}
              >
                5th Year ({countYear5})
              </button>
            </div>
          </div>
        )}

        {/* عرض الموظفين (University Staff) */}
        {tab === "staff" && (
          viewMode === "table" ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">User Info</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Department</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Phone</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Role Type</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--color-border)/0.5)]">
                  {paginatedItems.map((u) => (
                    <tr key={u.id} className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-sm text-foreground">{u.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{u.email}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground/90">{u.department || "—"}</td>
                      <td className="px-4 py-3 text-xs text-foreground/80 font-mono">{u.phone || "—"}</td>
                      <td className="px-4 py-3">
                        <StatusBadge variant={ROLE_MAP[u.role]?.variant || "default"} label={ROLE_MAP[u.role]?.label || u.role} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge variant={u.status === "frozen" ? "warning" : "success"} label={u.status === "frozen" ? "Frozen" : "Active"} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setEditingUser(u)} className="p-1.5 text-muted-foreground hover:text-primary rounded-md hover:bg-primary/5 transition-colors">
                          <Edit3 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            /* عرض الموظفين على شكل Grid (مستطيلات مثل الطلاب تماماً) */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
              {paginatedItems.map((u) => (
                <div 
                  key={u.id} 
                  className="bg-card p-4 rounded-xl border border-border hover:border-primary/40 transition-all flex flex-col justify-between relative group shadow-sm bg-gradient-to-br from-card to-[hsl(var(--color-muted-bg)/0.02)]"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground/80 border border-border">
                        {u.department || "General Division"}
                      </span>
                      <button 
                        onClick={() => setEditingUser(u)}
                        className="p-1 text-muted-foreground hover:text-primary rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit3 size={13} />
                      </button>
                    </div>
                    <h4 className="font-bold text-sm text-foreground line-clamp-1">{u.name}</h4>
                    <div className="mt-1.5">
                      <StatusBadge variant={ROLE_MAP[u.role]?.variant || "default"} label={ROLE_MAP[u.role]?.label || u.role} />
                    </div>
                    
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 pt-2 border-t border-border/40">
                      <Mail size={12} className="text-muted-foreground/60" />
                      <span className="line-clamp-1 text-[11px]">{u.email}</span>
                    </div>
                    {u.phone && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span className="text-[11px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">
                            📞 {u.phone}
                          </span>
                        </div>
                      )}
                  </div>
                  
                  <div className="mt-4 pt-1 flex items-center justify-between">
                    <StatusBadge variant={u.status === "frozen" ? "warning" : "success"} label={u.status === "frozen" ? "Frozen" : "Active"} />
                    <span className="text-[9px] text-muted-foreground font-mono">{u.createdAt || "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* عرض الطلاب (Mobile Students) */}
        {tab === "students" && (
          viewMode === "table" ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">User Info</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">University ID</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Academic Level</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Account Status</th>
                    <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--color-border)/0.5)]">
                  {paginatedItems.map((s) => (
                    <tr key={s.id} className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-sm text-foreground">{s.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{s.email}</div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-primary font-semibold">{s.universityId}</td>
                      <td className="px-4 py-3 text-xs text-foreground/90 font-medium">Year {s.academicYear} · <span className="text-muted-foreground">{s.cohortGroup}</span></td>
                      <td className="px-4 py-3"><StatusBadge variant={s.status === "frozen" ? "warning" : "success"} label={s.status === "frozen" ? "Frozen" : "Mobile Verified"} /></td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setEditingUser(s)} className="p-1.5 text-muted-foreground hover:text-primary rounded-md hover:bg-primary/5 transition-colors">
                          <Edit3 size={14} />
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
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-bold",
                        s.academicYear === 5 ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                      )}>
                        Year {s.academicYear} · {s.cohortGroup}
                      </span>
                      <button 
                        onClick={() => setEditingUser(s)}
                        className="p-1 text-muted-foreground hover:text-primary rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit3 size={13} />
                      </button>
                    </div>
                    <h4 className="font-bold text-sm text-foreground line-clamp-1">{s.name}</h4>
                    <div className="text-[11px] font-mono text-primary font-semibold mt-1">{s.universityId}</div>
                    
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 pt-2 border-t border-border/40">
                      <Mail size={12} className="text-muted-foreground/60" />
                      <span className="line-clamp-1 text-[11px]">{s.email}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-1 flex items-center justify-between">
                    <StatusBadge variant={s.status === "frozen" ? "warning" : "success"} label={s.status === "frozen" ? "Frozen" : "Mobile Verified"} />
                    <span className="text-[9px] text-muted-foreground font-mono">{s.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* متحكم الصفحات المشترك والديناميكي (Pagination) */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-card p-3 rounded-xl border border-border mt-4 text-xs">
            <span className="text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{indexOfFirstItem + 1}</span> to <span className="font-semibold text-foreground">{Math.min(indexOfLastItem, currentItems.length)}</span> of <span className="font-semibold text-foreground">{currentItems.length}</span> {tab}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-border hover:bg-[hsl(var(--color-muted-bg)/0.1)] transition-colors disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "w-7 h-7 font-medium rounded-md transition-colors",
                    currentPage === page ? "bg-primary text-[#031716] font-bold" : "text-muted-foreground hover:bg-[hsl(var(--color-muted-bg)/0.1)]"
                  )}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-border hover:bg-[hsl(var(--color-muted-bg)/0.1)] transition-colors disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* التنبيه بجدول فارغ */}
        {currentItems.length === 0 && (
          <div className="p-8 text-center text-xs text-muted-foreground">
            No accounts matching the search criteria found.
          </div>
        )}
      </div>

      {/* مودال الإضافة */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                {newUser.role === "student" ? <GraduationCap size={18} className="text-primary" /> : <UserCog size={18} className="text-primary" />}
                Add New {ROLE_MAP[newUser.role]?.label || "User"}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Account Role Type</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                >
                  <option value="patient_coordinator">Patient Coordinator</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="student">Student</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., Kinan Al-Damashqi"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="name@dental.edu"
                />
              </div>

              {newUser.role !== "student" && (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={newUser.phone}
                    onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                    placeholder="e.g., +963 9xx xxx xxx"
                  />
                </div>
              )}

              {newUser.role === "student" ? (
                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">University ID</label>
                    <input
                      type="number"
                      required
                      value={newUser.universityId}
                      onChange={(e) => setNewUser({ ...newUser, universityId: e.target.value })}
                      className="w-full rounded-md border border-primary/30 bg-[hsl(var(--color-card))] px-3 py-2 text-xs font-mono focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., 22104593"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-muted-foreground mb-1">Academic Year</label>
                    <select
                      required
                      value={newUser.academicYear}
                      onChange={(e) => setNewUser({ ...newUser, academicYear: Number(e.target.value) })}
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-card px-2 py-1.5 text-xs text-foreground"
                    >
                      <option value={4}>4th Year</option>
                      <option value={5}>5th Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-muted-foreground mb-1">Cohort / Group</label>
                    <input
                      type="text"
                      required
                      value={newUser.cohortGroup}
                      onChange={(e) => setNewUser({ ...newUser, cohortGroup: e.target.value })}
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-card))] px-2 py-1.5 text-xs text-foreground"
                      placeholder="Group A"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Department / Medical Division</label>
                  <input
                    type="text"
                    required
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                    placeholder="e.g., Oral Surgery, Periodontics, Administration"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] text-foreground hover:bg-[hsl(var(--color-muted-bg)/0.2)]">
                Cancel
              </button>
              <button onClick={handleAddUser} disabled={!newUser.name || !newUser.email || (newUser.role === "student" && !newUser.universityId)} className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50">
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال التعديل والصلاحيات */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-1.5">
                <Edit3 size={16} className="text-primary" /> Modify Profile: {editingUser.name}
              </h3>
              <button onClick={() => setEditingUser(null)} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Account Status Control</label>
                <select
                  value={editingUser.status || "active"}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as "active" | "frozen" })}
                  className={cn("w-full rounded-lg border px-4 py-2.5 text-sm font-semibold focus:outline-none", editingUser.status === "frozen" ? "border-amber-500/50 bg-amber-500/10 text-amber-400" : "border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] text-foreground")}
                >
                  <option value="active">🟢 Active </option>
                  <option value="frozen">🔴 Frozen </option>
                </select>
              </div>

              {editingUser.role !== "student" && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={editingUser.email}
                      onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                    />
                  </div>

                  <div className="mt-4">
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={editingUser.phone || ""}
                      onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                      className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                      placeholder="e.g., +963 9xx xxx xxx"
                    />
                  </div>
                </>
              )}


              {editingUser.role === "student" ? (
                <div className="space-y-3 p-3 border border-border rounded-lg bg-[hsl(var(--color-muted-bg)/0.05)]">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">University ID</label>
                    <input type="text" value={editingUser.universityId || ""} onChange={(e) => setEditingUser({ ...editingUser, universityId: e.target.value })} className="w-full rounded-md border border-border bg-card px-3 py-1.5 text-xs font-mono text-foreground" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Year</label>
                      <select value={editingUser.academicYear} onChange={(e) => setEditingUser({ ...editingUser, academicYear: Number(e.target.value) })} className="w-full rounded-md border border-border bg-card px-2 py-1 text-foreground text-xs">
                        <option value={4}>Year 4</option>
                        <option value={5}>Year 5</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Group</label>
                      <input type="text" value={editingUser.cohortGroup || ""} onChange={(e) => setEditingUser({ ...editingUser, cohortGroup: e.target.value })} className="w-full rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">Department</label>
                    <input type="text" value={editingUser.department || ""} onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })} className="w-full rounded-lg border border-border bg-[hsl(var(--color-raised))] px-3 py-2 text-xs text-foreground" />
                  </div>

                  <div className="p-3 border border-[hsl(var(--color-border))] rounded-lg bg-[hsl(var(--color-base))] space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                      <ShieldAlert size={14} /> Managed Security Permissions
                    </div>
                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                      <input type="checkbox" checked={editingUser.permissions?.canEditRubrics || false} onChange={(e) => setEditingUser({ ...editingUser, permissions: { ...((editingUser.permissions) || { canEditRubrics: false, canReassignCases: false }), canEditRubrics: e.target.checked } })} className="mt-0.5 rounded border-border bg-card text-primary focus:ring-primary accent-[#0C969C]" />
                      <div className="text-xs">
                        <div className="font-medium text-foreground">Modify Academic Rubrics</div>
                        <div className="text-[10px] text-muted-foreground">Allows user to fine-tune evaluation grading criteria.</div>
                      </div>
                    </label>
                    <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                      <input type="checkbox" checked={editingUser.permissions?.canReassignCases || false} onChange={(e) => setEditingUser({ ...editingUser, permissions: { ...((editingUser.permissions) || { canEditRubrics: false, canReassignCases: false }), canReassignCases: e.target.checked } })} className="mt-0.5 rounded border-border bg-card text-primary focus:ring-primary accent-[#0C969C]" />
                      <div className="text-xs">
                        <div className="font-medium text-foreground">Reassign Clinical Patient Cases</div>
                        <div className="text-[10px] text-muted-foreground">Allows overriding and changing student assigned clinics.</div>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button onClick={() => setEditingUser(null)} className="flex-1 py-2 text-xs font-medium rounded-lg border border-border text-foreground hover:bg-[hsl(var(--color-muted-bg)/0.2)]">Cancel</button>
              <button onClick={handleSaveEdit} className="flex-1 py-2 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors">Save Updates</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}