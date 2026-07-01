import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getUsers } from "@/services/api";
import { MOCK_STUDENTS } from "@/lib/mock-data";
import type { User, UserRole } from "@/types";
import { Plus, Search, UserCog, GraduationCap, X, FileSpreadsheet, Edit3 } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "staff" | "students";

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [tab, setTab] = useState<Tab>("staff");
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form State للإضافة
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "admin" as UserRole,
    department: "",
    universityId: "",
    academicYear: 4,
    cohortGroup: "Group A",
  });

  useEffect(() => {
    getUsers().then((data) => {
      const enriched = data.map((u: any) => ({
        ...u,
        status: u.status || "active",
        permissions: u.permissions || { canEditRubrics: true, canReassignCases: false }
      }));
      setUsers(enriched);
    });
  }, []);

  const filteredUsers = users.filter(u =>
    u.role !== "student" &&
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const mappedStudents: User[] = MOCK_STUDENTS.map(s => ({
    id: s.id,
    name: s.name,
    email: s.email,
    role: "student",
    createdAt: "2024-09-01",
    universityId: s.universityId || `2022${s.id.replace(/\D/g, "")}`,
    academicYear: s.academicYear || 4,
    cohortGroup: s.cohortGroup || "Group A",
    status: "active"
  }));

  const filteredStudents = mappedStudents.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.universityId?.includes(search)
  );

  const ROLE_MAP: Record<string, { label: string; variant: "success" | "warning" | "default" | "critical" | "info" }> = {
    admin: { label: "System Admin", variant: "critical" },
    patient_coordinator: { label: "Patient Services", variant: "info" },
    student: { label: "Student Account", variant: "warning" },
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
    };

    setUsers([userToAdd, ...users]);
    setShowAddModal(false);
    // تصفير الفورم
    setNewUser({ 
      name: "", 
      email: "", 
      role: "admin", 
      department: "", 
      universityId: "", 
      academicYear: 4, 
      cohortGroup: "Group A" 
    });
  };

  const handleSaveEdit = () => {
    if (!editingUser) return;
    setUsers(users.map(u => u.id === editingUser.id ? editingUser : u));
    setEditingUser(null);
  };

  const triggerBulkImport = () => {
    alert("سيتم هنا فتح معالج رفع ملفات Excel/CSV لقراءة حسابات الطلاب جماعياً.");
  };

  return (
    <div className="flex flex-col">
      <AppHeader 
        title="User Management" 
        subtitle="Manage university staff and mobile student profiles" 
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* شريط التحكم العلوي */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-xl border border-[hsl(var(--color-border))]">
          <div className="flex gap-1 p-1 bg-[hsl(var(--color-muted-bg)/0.15)] border border-[hsl(var(--color-border)/0.5)] rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setTab("staff")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 sm:flex-none",
                tab === "staff" ? "bg-primary text-[#031716] shadow-md" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <UserCog size={14} /> University Staff ({filteredUsers.length})
            </button>
            <button
              onClick={() => setTab("students")}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-all flex-1 sm:flex-none",
                tab === "students" ? "bg-primary text-[#031716] shadow-md" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <GraduationCap size={14} /> Mobile Students ({filteredStudents.length})
            </button>
          </div>

          <div className="flex gap-2 w-full sm:w-auto justify-end">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
              <input
                type="text"
                placeholder={tab === "staff" ? "Search staff name or email..." : "Search by name or University ID..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            
            {tab === "students" && (
              <button
                onClick={triggerBulkImport}
                className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                <FileSpreadsheet size={14} /> Import CSV
              </button>
            )}

            <button
              onClick={() => {
                setNewUser(prev => ({ 
                  ...prev, 
                  role: tab === "students" ? "student" : "admin" 
                }));
                setShowAddModal(true);
              }}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
            >
              <Plus size={14} /> Add User
            </button>
          </div>
        </div>

        {/* جدول العرض */}
        <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">User Info</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">{tab === "staff" ? "Department" : "University ID"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">{tab === "staff" ? "Role Type" : "Academic Level"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground">Account Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--color-border)/0.5)]">
              {tab === "staff" ? (
                filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm text-foreground">{u.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground/90">{u.department || "—"}</td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={ROLE_MAP[u.role]?.variant || "default"} label={ROLE_MAP[u.role]?.label || u.role} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant={u.status === "suspended" ? "warning" : "success"} label={u.status === "suspended" ? "Suspended" : "Active"} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        onClick={() => setEditingUser(u)}
                        className="p-1.5 text-muted-foreground hover:text-primary rounded-md hover:bg-primary/5 transition-colors"
                      >
                        <Edit3 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-[hsl(var(--color-muted-bg)/0.02)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm text-foreground">{s.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{s.email}</div>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-primary font-semibold">{s.universityId}</td>
                    <td className="px-4 py-3 text-xs text-foreground/90 font-medium">
                      Year {s.academicYear} · <span className="text-muted-foreground">{s.cohortGroup}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant="success" label="Mobile Verified" />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button 
                        onClick={() => setEditingUser(s)}
                        className="p-1.5 text-muted-foreground hover:text-primary rounded-md hover:bg-primary/5 transition-colors"
                      >
                        <Edit3 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          {(tab === "staff" ? filteredUsers : filteredStudents).length === 0 && (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No accounts matching the search criteria found.
            </div>
          )}
        </div>
      </div>

      {/* مودال الإضافة */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-2xl scale-in overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                {newUser.role === "student" ? <GraduationCap size={18} className="text-primary" /> : <UserCog size={18} className="text-primary" />}
                Add New {newUser.role === "student" ? "Student Profile" : "Staff Member"}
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
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="admin">System Administrator</option>
                  <option value="patient_coordinator">Patient Services Coordinator</option>
                  <option value="student">Student Profile (Mobile Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  placeholder="e.g., Kinan Al-Damashqi"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  placeholder="name@dental.edu"
                />
              </div>

              {newUser.role === "student" ? (
                <div className="grid grid-cols-2 gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-semibold text-primary uppercase mb-1">University ID</label>
                    <input
                      type="text"
                      value={newUser.universityId}
                      onChange={(e) => setNewUser({ ...newUser, universityId: e.target.value })}
                      className="w-full rounded-md border border-primary/30 bg-[hsl(var(--color-card))] px-3 py-2 text-xs font-mono focus:outline-none focus:border-primary"
                      placeholder="e.g., 22104593"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-muted-foreground mb-1">Academic Year</label>
                    <select
                      value={newUser.academicYear}
                      onChange={(e) => setNewUser({ ...newUser, academicYear: Number(e.target.value) })}
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-card))] px-2 py-1.5 text-xs"
                    >
                      <option value={4}>4th Year</option>
                      <option value={5}>5th Year</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-muted-foreground mb-1">Cohort / Group</label>
                    <input
                      type="text"
                      value={newUser.cohortGroup}
                      onChange={(e) => setNewUser({ ...newUser, cohortGroup: e.target.value })}
                      className="w-full rounded-md border border-[hsl(var(--color-border))] bg-[hsl(var(--color-card))] px-2 py-1.5 text-xs"
                      placeholder="Group A"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Department / Medical Division</label>
                  <input
                    type="text"
                    value={newUser.department}
                    onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                    placeholder="e.g., Administration, Patient Services"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)]"
              >
                Cancel
              </button>
              <button
                onClick={handleAddUser}
                disabled={!newUser.name || !newUser.email || (newUser.role === "student" && !newUser.universityId)}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                Create Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال التعديل */}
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
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value as "active" | "suspended" })}
                  className={cn(
                    "w-full rounded-lg border px-4 py-2.5 text-sm font-semibold focus:outline-none",
                    editingUser.status === "suspended" ? "border-amber-500/50 bg-amber-500/10 text-amber-400" : "border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))]"
                  )}
                >
                  <option value="active">🟢 Active</option>
                  <option value="suspended">🔴 Suspended</option>
                </select>
              </div>

              {editingUser.role === "student" ? (
                <div className="space-y-3 p-3 border border-border rounded-lg bg-[hsl(var(--color-muted-bg)/0.05)]">
                  {/* Student fields */}
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">University ID</label>
                    <input
                      type="text"
                      value={editingUser.universityId || ""}
                      onChange={(e) => setEditingUser({ ...editingUser, universityId: e.target.value })}
                      className="w-full rounded-md border border-border bg-card px-3 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Year</label>
                      <select
                        value={editingUser.academicYear}
                        onChange={(e) => setEditingUser({ ...editingUser, academicYear: Number(e.target.value) })}
                        className="w-full rounded-md border border-border bg-card px-2 py-1"
                      >
                        <option value={4}>Year 4</option>
                        <option value={5}>Year 5</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">Group</label>
                      <input
                        type="text"
                        value={editingUser.cohortGroup || ""}
                        onChange={(e) => setEditingUser({ ...editingUser, cohortGroup: e.target.value })}
                        className="w-full rounded-md border border-border bg-card px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">Department</label>
                  <input
                    type="text"
                    value={editingUser.department || ""}
                    onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                    className="w-full rounded-lg border border-border bg-[hsl(var(--color-raised))] px-3 py-2 text-xs"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => setEditingUser(null)}
                className="flex-1 py-2 text-xs font-medium rounded-lg border border-border hover:bg-[hsl(var(--color-muted-bg)/0.2)]"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 py-2 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors"
              >
                Save Updates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}