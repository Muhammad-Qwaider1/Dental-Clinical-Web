import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { MOCK_LOGS } from "@/lib/mock-data";
import { Settings, Shield, Bell, Database, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const CONFIG_SECTIONS = [
  {
    icon: Bell,
    title: "Notifications",
    settings: [
      { label: "Email alerts for pending reviews", enabled: true },
      { label: "SMS on emergency patient registration", enabled: true },
      { label: "Weekly performance digest", enabled: false },
    ],
  },
  {
    icon: Shield,
    title: "Security & Access",
    settings: [
      { label: "Two-factor authentication", enabled: false },
      { label: "Session timeout (30 min)", enabled: true },
      { label: "Activity logging", enabled: true },
    ],
  },
  {
    icon: Database,
    title: "Data & Integrations",
    settings: [
      { label: "Auto-backup daily", enabled: true },
      { label: "PACS system integration", enabled: false },
      { label: "HIS (Hospital Information System)", enabled: false },
    ],
  },
];

export default function SystemSettings() {
  return (
    <div className="flex flex-col">
      <AppHeader title="System Settings" subtitle="Configure notifications, security, and integrations" />
      <div className="p-6 space-y-6 animate-fade-in-up">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Config sections */}
          <div className="space-y-4">
            {CONFIG_SECTIONS.map(section => (
              <div key={section.title} className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--color-primary)/0.12)]">
                    <section.icon size={16} className="text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{section.title}</h3>
                </div>
                <div className="space-y-3">
                  {section.settings.map(s => (
                    <div key={s.label} className="flex items-center justify-between">
                      <p className="text-sm text-foreground/80">{s.label}</p>
                      {/* Toggle switch */}
                      <button
                        className={cn(
                          "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                          s.enabled ? "bg-primary" : "bg-[#274D60]",
                        )}
                      >
                        <span className={cn(
                          "inline-block h-3.5 w-3.5 transform rounded-full bg-[#031716] transition-transform",
                          s.enabled ? "translate-x-[18px]" : "translate-x-[2px]",
                        )} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Audit logs */}
          <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[hsl(var(--color-primary)/0.12)]">
                <Activity size={16} className="text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">Audit Log</h3>
            </div>
            <div className="space-y-0 overflow-hidden rounded-lg border border-[hsl(var(--color-border))]">
              {MOCK_LOGS.map((log, i) => (
                <div key={log.id} className={cn(
                  "px-4 py-3 flex items-start gap-3",
                  i !== 0 && "border-t border-[hsl(var(--color-border)/0.4)]",
                  "hover:bg-[hsl(var(--color-muted-bg)/0.08)] transition-colors",
                )}>
                  <StatusBadge
                    variant={log.level === "error" ? "critical" : log.level === "warning" ? "warning" : "success"}
                    label={log.level}
                    className="flex-shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-foreground/80 leading-snug">{log.action} — <span className="text-muted-foreground">{log.resource}</span></p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{log.userName} · {new Date(log.timestamp).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}