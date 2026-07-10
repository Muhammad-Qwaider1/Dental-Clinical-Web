import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getClinics } from "@/services/api";
import type { Clinic, Chair } from "@/types";
import { Plus, Building2, Armchair, Clock, X, Pencil, Trash2, ChevronRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ClinicManagement() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [deletingClinic, setDeletingClinic] = useState<Clinic | null>(null);
  const [managingClinic, setManagingClinic] = useState<Clinic | null>(null);
  const [tempChairList, setTempChairList] = useState<Chair[]>([]);

  // Form State - تم تعديله لتكون الحالة الافتراضية نشطة دائماً تلقائياً
  const [form, setForm] = useState({
    name: "",
    location: "",
    chairs: 5,
    activeChairs: 5, // جعلنا كافة الكراسي نشطة افتراضياً عند الإضافة بناءً على طلبك
    status: "active" as Clinic["status"],
    schedule: "8:00 AM - 4:00 PM",
  });

  useEffect(() => { 
    getClinics().then((data) => {
      const clinicsWithChairs = data.map((c: Clinic) => ({
        ...c,
        chairList: c.chairList ?? Array.from({ length: c.chairs ?? 5 }, (_, i) => ({
          id: `chair-${c.id}-${i}`,
          label: `Chair ${i + 1}`,
          status: i < (c.activeChairs ?? 5) ? "available" : "maintenance"
        }))
      }));
      setClinics(clinicsWithChairs);
      setLoading(false);
    }); 
  }, []);

  const total = clinics.reduce((s, c) => s + (c.chairs ?? 0), 0);
  const active = clinics.reduce((s, c) => s + (c.activeChairs ?? 0), 0);
  const utilization = total ? Math.round((active / total) * 100) : 0;

  const openAdd = () => {
    setForm({
      name: "",
      location: "",
      chairs: 5,
      activeChairs: 5, // كافة الكراسي نشطة عند إضافة العيادة لأول مرة
      status: "active", // الحالة active بشكل افتراضي ومخفي عن المستخدم
      schedule: "8:00 AM - 4:00 PM",
    });
    setEditingClinic(null);
    setShowAddModal(true);
  };

  const openEdit = (c: Clinic) => {
    setForm({
      name: c.name,
      location: c.location,
      chairs: c.chairs,
      activeChairs: c.activeChairs,
      status: c.status,
      schedule: c.schedule || "8:00 AM - 4:00 PM"
    });
    setEditingClinic(c);
    setShowAddModal(true);
  };

  const handleSaveClinic = () => {
    if (!form.name || !form.location) return;

    if (editingClinic) {
      setClinics(prev => prev.map(c => c.id === editingClinic.id ? { 
        ...c, 
        ...form,
        chairList: Array.from({ length: form.chairs }, (_, i) => {
          if (c.chairList && c.chairList[i]) return c.chairList[i];
          return {
            id: `chair-${c.id}-${i}-${Date.now()}`,
            label: `Chair ${i + 1}`,
            status: "available"
          };
        })
      } : c));
    } else {
      const clinicId = `clinic-${Date.now()}`;
      const clinicToAdd: Clinic = {
        id: clinicId,
        name: form.name,
        location: form.location,
        chairs: form.chairs,
        activeChairs: form.chairs, // عند الإضافة تكون كافة الكراسي نشطة بالتوافق مع العدد الإجمالي
        status: "active", // القيمة ثابتة وتمرر تلقائياً
        schedule: form.schedule,
        chairList: Array.from({ length: form.chairs }, (_, i) => ({
          id: `chair-${clinicId}-${i}`,
          label: `Chair ${i + 1}`,
          status: "available" // كافة الكراسي بحالة متوفرة ومفتوحة افتراضياً
        }))
      };
      setClinics(prev => [...prev, clinicToAdd]);
    }
    setShowAddModal(false);
    setEditingClinic(null);
  };

  const confirmDelete = () => {
    if (!deletingClinic) return;
    setClinics(prev => prev.filter(c => c.id !== deletingClinic.id));
    setDeletingClinic(null);
  };

const toggleChairStatus = (chairId: string) => {
  setTempChairList(prev => prev.map(ch => {
    if (ch.id !== chairId) return ch;
    const nextStatus: Chair["status"] = 
      ch.status === "available" ? "maintenance" : "available";
    return { ...ch, status: nextStatus };
  }));
};

  const managinCliniCurrent = managingClinic ? clinics.find(c => c.id === managingClinic.id) ?? managingClinic : null;

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Clinic Management"
        subtitle="Manage clinic facilities, chairs, and schedules"
        actions={
          <button 
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <Plus size={14} /> Add Clinic
          </button>
        }
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* التلخيص بالشكل والتنسيق الأصلي لملفك */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Clinics", value: clinics.length },
            { label: "Total Chairs",  value: total },
            { label: "Utilization",   value: `${utilization}%` },
          ].map(k => (
            <div key={k.label} className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 text-center">
              <p className="text-3xl font-bold text-primary mb-1">{k.value}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">{k.label}</p>
            </div>
          ))}
        </div>

        {/* شبكة العرض والتحميل بالتنسيق الأساسي لملفك */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[hsl(var(--color-border))] bg-card h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clinics.map(c => {
              const pct = Math.round((c.activeChairs / c.chairs) * 100);
              return (
                <div key={c.id} className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5 hover:shadow-card transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--color-primary)/0.12)]">
                        <Building2 size={20} className="text-primary" />
                      </div>
                      <StatusBadge
                        variant={c.status === "active" ? "success" : c.status === "maintenance" ? "warning" : "muted"}
                        label={c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                        dot
                      />
                    </div>
                    <h3 className="font-semibold text-foreground mb-0.5">{c.name}</h3>
                    <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                      <MapPin size={11} /> {c.location}
                    </p>

                    {/* شريط تقدم استهلاك الكراسي الأصلي لديك */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="flex items-center gap-1 text-muted-foreground"><Armchair size={11} /> Chairs</span>
                        <span className="font-semibold text-foreground">{c.activeChairs}/{c.chairs} active</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[hsl(var(--color-muted-bg)/0.2)] overflow-hidden">
                        <div 
                          className={cn("h-full rounded-full transition-all", pct >= 70 ? "bg-primary" : pct >= 40 ? "bg-amber-500" : "bg-red-500")} 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                      <Clock size={11} />
                      <span>{c.schedule}</span>
                    </div>
                  </div>

                  {/* أزرار الإجراءات المتطورة محقونة داخل كرت التنسيق الأصلي */}
                  <div className="flex items-center gap-1.5 border-t border-[hsl(var(--color-border))] pt-3 mt-auto">
                    <button onClick={() => openEdit(c)}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded hover:bg-[hsl(var(--color-primary)/0.05)]">
                      <Pencil size={12} /> Edit
                    </button>
<button 
  onClick={() => {
    setManagingClinic(c);
    setTempChairList(c.chairList ?? []); // نسخ الكراسي الحالية للمصفوفة المؤقتة عند الفتح
  }}
  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded hover:bg-[hsl(var(--color-primary)/0.05)]"
>
  <Armchair size={12} /> Chairs
</button>
                    <button onClick={() => setDeletingClinic(c)}
                      className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-500/5">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ====================== مودال الإضافة والتعديل المحدث (تمت إزالة الـ Operation Status) ====================== */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-panel overflow-hidden flex flex-col animate-scale-in">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-base text-foreground">
                {editingClinic ? "Edit Clinic Map" : "Add New Clinic"}
              </h3>
              <button 
                onClick={() => { setShowAddModal(false); setEditingClinic(null); }} 
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Clinic Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., Endodontics Clinic A"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Faculty Location / Block</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., 3rd Floor, North Building"
                />
              </div>

              {/* تم جعل حقل عدد الكراسي يأخذ العرض الكامل بعد حذف حقل الاختيار والـ Status */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Total Chairs</label>
                <input
                  type="number"
                  value={form.chairs}
                  onChange={(e) => setForm({ ...form, chairs: parseInt(e.target.value) || 1 })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Available in</label>
                <input
                  type="text"
                  value={form.schedule}
                  onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="8:00 AM - 4:00 PM"
                />
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => { setShowAddModal(false); setEditingClinic(null); }}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveClinic}
                disabled={!form.name || !form.location}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                {editingClinic ? "Save Updates" : "Create Clinic"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال تأكيد الحذف */}
      {deletingClinic && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel animate-scale-in">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <Trash2 size={18} className="text-red-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground">Delete Clinic</h2>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to delete <span className="font-medium text-foreground">{deletingClinic.name}</span> ?
            </p>
            <div className="flex gap-2 mt-5 justify-end">
              <button 
                onClick={() => setDeletingClinic(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* مودال إدارة الكراسي الفردية */}
      {managinCliniCurrent && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-lg p-6 shadow-panel animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-foreground">Manage Chairs</h2>
                <p className="text-xs text-muted-foreground mt-0.5">{managinCliniCurrent.name}</p>
              </div>
              <button onClick={() => setManagingClinic(null)} className="text-muted-foreground hover:text-foreground">
                <X size={18} />
              </button>
            </div>
<div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
  {tempChairList.map((chair) => (
    <div key={chair.id} className="flex items-center justify-between bg-[hsl(var(--color-raised))] border border-[hsl(var(--color-border))] rounded-lg px-3 py-2.5 hover:border-primary/30 transition-colors">
      <div>
        <div className="text-xs font-medium text-foreground">{chair.label}</div>
        <StatusBadge variant={chair.status === "available" ? "success" : "warning"} label={chair.status === "available" ? "Available" : "Unavailable"} className="mt-1" />
      </div>
      <button
        onClick={() => toggleChairStatus(chair.id)} // تعديل الاستدعاء ليمرر id الكرسي فقط
        className="ml-2 text-muted-foreground hover:text-primary transition-colors"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  ))}
</div>
            <div className="flex justify-end mt-4">
<button 
  onClick={() => {
    if (managingClinic) {
      setClinics(prev => prev.map(c => {
        if (c.id !== managingClinic.id) return c;
        const activeCount = tempChairList.filter(ch => ch.status === "available").length;
        return { ...c, chairList: tempChairList, activeChairs: activeCount };
      }));
    }
    setManagingClinic(null);
  }}
  className="px-4 py-2 text-xs font-semibold rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))] text-foreground"
>
  Done
</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}