import { useEffect, useState, useCallback } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import {
  createClinic,
  getClinics,
  updateClinic,
  deleteClinic,
} from "@/services/api";
import type { Clinic } from "@/types";
import {
  Plus,
  Building2,
  X,
  Pencil,
  Trash2,
  FileText,
  Layers,
} from "lucide-react";
import { toast } from "@/components/ui/sonner";

export default function ClinicManagement() {
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
  const [deletingClinic, setDeletingClinic] = useState<Clinic | null>(null);

  // Form State including sections by name only
  const [form, setForm] = useState<{
    name: string;
    description: string;
    sections: string[];
  }>({
    name: "",
    description: "",
    sections: [""],
  });

  const resetForm = () => {
    setForm({
      name: "",
      description: "",
      sections: [""],
    });
  };

  const fetchClinicsData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getClinics();
      setClinics(data);
    } catch (err: any) {
      toast.error("Failed to fetch clinics data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClinicsData();
  }, [fetchClinicsData]);

  const openAdd = () => {
    resetForm();
    setEditingClinic(null);
    setShowAddModal(true);
  };

  const openEdit = (c: Clinic) => {
    setForm({
      name: c.name,
      description: c.description || "",
      sections: c.sections?.map((s) => s.name) || [""],
    });
    setEditingClinic(c);
    setShowAddModal(true);
  };

  const handleAddSectionField = () => {
    setForm((prev) => ({ ...prev, sections: [...prev.sections, ""] }));
  };

  const handleRemoveSectionField = (index: number) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, idx) => idx !== index),
    }));
  };

  const handleSectionNameChange = (index: number, value: string) => {
    setForm((prev) => {
      const updated = [...prev.sections];
      updated[index] = value;
      return { ...prev, sections: updated };
    });
  };

  const handleSaveClinic = async () => {
    if (!form.name.trim()) return;

    try {
      setLoading(true);

      const validSections = form.sections
        .filter((s) => s.trim() !== "")
        .map((s) => ({ name: s.trim() }));

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        sections: validSections,
      };

      if (editingClinic) {
        await updateClinic(editingClinic.id, payload);
        toast.success("Updated clinic successfully");
      } else {
        await createClinic(payload);
        toast.success("Created clinic successfully");
      }

      await fetchClinicsData();
      setShowAddModal(false);
      setEditingClinic(null);
      resetForm();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingClinic) return;

    try {
      setLoading(true);
      await deleteClinic(deletingClinic.id);
      toast.success("Deleted clinic successfully");

      await fetchClinicsData();
      setDeletingClinic(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col">
      <AppHeader
        title="Clinic Management"
        subtitle="Manage Clinics and Sections"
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
        <div className="w-full">
          <div className="w-full rounded-xl border border-[hsl(var(--color-border))] bg-card p-4 text-center shadow-sm">
            <p className="text-3xl font-bold text-primary mb-1">
              {clinics.length}
            </p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
              Total Clinics
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-[hsl(var(--color-border))] bg-card h-36 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clinics.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5 hover:shadow-card transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--color-primary)/0.12)]">
                      <Building2 size={20} className="text-primary" />
                    </div>
                  </div>
                  <h3 className="font-semibold text-foreground text-base mb-1">
                    {c.name}
                  </h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 line-clamp-2 min-h-[24px]">
                    <FileText
                      size={12}
                      className="shrink-0 text-muted-foreground/70"
                    />
                    {c.description || "No description provided"}
                  </p>

                  {/* Render sections list */}
                  {c.sections && c.sections.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[hsl(var(--color-border)/0.5)]">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                        <Layers size={11} className="text-primary" /> Sections (
                        {c.sections.length})
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {c.sections.map((sec) => (
                          <span
                            key={sec.id || sec.name}
                            className="text-[10px] bg-[hsl(var(--color-raised))] px-2 py-0.5 rounded border border-[hsl(var(--color-border)/0.5)] text-foreground"
                          >
                            {sec.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 border-t border-[hsl(var(--color-border))] pt-3 mt-4">
                  <button
                    onClick={() => openEdit(c)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors px-2 py-1 rounded hover:bg-[hsl(var(--color-primary)/0.05)]"
                  >
                    <Pencil size={12} /> Edit
                  </button>
                  <button
                    onClick={() => setDeletingClinic(c)}
                    className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-500/5"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal: Add/Edit Clinic */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4 animate-fade-in">
          <div className="w-full max-w-md rounded-xl border border-[hsl(var(--color-border))] bg-card shadow-panel overflow-hidden flex flex-col animate-scale-in max-h-[90vh]">
            <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
              <h3 className="font-bold text-base text-foreground">
                {editingClinic ? "Edit Clinic" : "Add New Clinic"}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingClinic(null);
                }}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Clinic Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground"
                  placeholder="e.g., Conservative Dentistry Clinic"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={2}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-4 py-2.5 text-sm focus:outline-none focus:border-primary text-foreground resize-none"
                  placeholder="e.g., Main teaching clinic"
                />
              </div>

              {/* Sections Field (Name Only) */}
              <div className="pt-2 border-t border-[hsl(var(--color-border))] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-foreground">
                    Clinic Sections (Name Only)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddSectionField}
                    className="text-xs text-primary hover:underline font-bold flex items-center gap-1"
                  >
                    <Plus size={12} /> Add Section
                  </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {form.sections.map((secName, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={secName}
                        onChange={(e) =>
                          handleSectionNameChange(idx, e.target.value)
                        }
                        placeholder={`e.g., Section ${String.fromCharCode(65 + idx)}`}
                        className="flex-1 rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised))] px-3 py-2 text-xs focus:outline-none focus:border-primary text-foreground"
                      />
                      {form.sections.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSectionField(idx)}
                          className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)]">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingClinic(null);
                }}
                className="flex-1 py-2.5 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveClinic}
                disabled={!form.name.trim()}
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] transition-colors disabled:opacity-50"
              >
                {editingClinic ? "Save Changes" : "Create Clinic"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deletingClinic && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-sm p-6 shadow-panel animate-scale-in">
            <div className="w-11 h-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
              <Trash2 size={18} className="text-red-400" />
            </div>
            <h2 className="text-base font-semibold text-foreground">
              Delete Clinic
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {deletingClinic.name}
              </span>{" "}
              ?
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
    </div>
  );
}
