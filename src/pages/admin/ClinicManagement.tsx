import { useEffect, useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getClinics } from "@/services/api";
import type { Clinic } from "@/types";
import { Plus, Building2, Armchair, Clock, X } from "lucide-react";

export default function ClinicManagement() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State for new clinic
  const [newClinic, setNewClinic] = useState({
    name: "",
    location: "",
    chairs: 5,
    activeChairs: 3,
    status: "active" as "active" | "maintenance" | "inactive",
    schedule: "8:00 AM - 4:00 PM",
  });

  useEffect(() => { 
    getClinics().then(setClinics); 
  }, []);

  const total = clinics.reduce((s, c) => s + c.chairs, 0);
  const active = clinics.reduce((s, c) => s + c.activeChairs, 0);
  const utilization = total ? Math.round((active / total) * 100) : 0;

  const handleAddClinic = () => {
    if (!newClinic.name || !newClinic.location) return;

    const clinicToAdd: Clinic = {
      id: `clinic-${Date.now()}`,
      name: newClinic.name,
      location: newClinic.location,
      chairs: newClinic.chairs,
      activeChairs: newClinic.activeChairs,
      status: newClinic.status,
      schedule: newClinic.schedule,
    };

    setClinics(prev => [...prev, clinicToAdd]);
    setShowAddModal(false);

    // Reset form
    setNewClinic({
      name: "",
      location: "",
      chairs: 5,
      activeChairs: 3,
      status: "active",
      schedule: "8:00 AM - 4:00 PM",
    });
  };

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Clinic Management"
        subtitle="Manage clinic facilities, chairs, and schedules"
        actions={
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-colors"
          >
            <Plus size={14} /> Add Clinic
          </button>
        }
      />

      <div className="p-6 space-y-6 animate-fade-in-up">
        {/* Summary */}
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

        {/* Clinic grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clinics.map(c => {
            const pct = Math.round((c.activeChairs / c.chairs) * 100);
            return (
              <div key={c.id} className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5 hover:shadow-card transition-all">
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
                <p className="text-xs text-muted-foreground mb-3">{c.location}</p>

                {/* Chair utilization */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="flex items-center gap-1 text-muted-foreground"><Armchair size={11} /> Chairs</span>
                    <span className="font-semibold text-foreground">{c.activeChairs}/{c.chairs} active</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[hsl(var(--color-muted-bg)/0.2)]">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock size={11} />
                  <span>{c.schedule}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ====================== ADD CLINIC MODAL ====================== */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-card rounded-xl w-full max-w-md border border-[hsl(var(--color-border))]">
            <div className="flex justify-between items-center p-6 border-b border-[hsl(var(--color-border))]">
              <h2 className="text-lg font-semibold">Add New Clinic</h2>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Clinic Name</label>
                <input
                  type="text"
                  value={newClinic.name}
                  onChange={(e) => setNewClinic({ ...newClinic, name: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  placeholder="Main Dental Clinic"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Location</label>
                <input
                  type="text"
                  value={newClinic.location}
                  onChange={(e) => setNewClinic({ ...newClinic, location: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  placeholder="Building A, Floor 2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Total Chairs</label>
                  <input
                    type="number"
                    value={newClinic.chairs}
                    onChange={(e) => setNewClinic({ ...newClinic, chairs: parseInt(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Active Chairs</label>
                  <input
                    type="number"
                    value={newClinic.activeChairs}
                    onChange={(e) => setNewClinic({ ...newClinic, activeChairs: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Status</label>
                <select
                  value={newClinic.status}
                  onChange={(e) => setNewClinic({ ...newClinic, status: e.target.value as any })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Schedule</label>
                <input
                  type="text"
                  value={newClinic.schedule}
                  onChange={(e) => setNewClinic({ ...newClinic, schedule: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-3 text-sm focus:outline-none focus:border-primary"
                  placeholder="8:00 AM - 4:00 PM"
                />
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-[hsl(var(--color-border))]">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 text-sm font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg))]"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddClinic}
                disabled={!newClinic.name || !newClinic.location}
                className="flex-1 py-3 text-sm font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                Add Clinic
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}