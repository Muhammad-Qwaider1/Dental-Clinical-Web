import { useState, useEffect } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { BadgeVariant } from "@/components/shared/StatusBadge";
import { getSystemLogs, getSystemSettings, updateSystemSettings } from "@/services/api";
import type { SystemLog, SystemSettingsState } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, ShieldCheck, Database, Activity, Search, Download, Check, Lock, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const DEFAULT_SETTINGS: SystemSettingsState = {
  emailAlerts: true,
  smsEmergency: true,
  weeklyDigest: false,
  whatsappReminders: true,
  maintenanceAlerts: true,
  twoFactor: false,
  sessionTimeout: true,
  activityLogging: true,
  loginLimit: true,
  autoBackup: true,
  pacsIntegration: false,
  hisIntegration: false,
  whatsappApi: true,
};

const STORAGE_KEY = "dental_admin_settings";

function Toggle({
  checked,
  onChange,
  disabled,
  testId,
}: {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  testId: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={!disabled ? onChange : undefined}
      data-testid={testId}
      className={cn(
        "relative w-10 rounded-full transition-colors duration-200 focus:outline-none",
        checked ? "bg-primary" : "bg-muted",
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      )}
      style={{ height: "22px" }}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

function SettingRow({
  label,
  description,
  settingKey,
  settings,
  onChange,
  locked,
}: {
  label: string;
  description?: string;
  settingKey: keyof SystemSettingsState;
  settings: SystemSettingsState;
  onChange: (k: keyof SystemSettingsState) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex-1 mr-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{label}</span>
          {locked && <Lock size={11} className="text-muted-foreground" />}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <Toggle
        checked={Boolean(settings[settingKey])}
        onChange={() => onChange(settingKey)}
        disabled={locked}
        testId={`toggle-${settingKey}`}
      />
    </div>
  );
}

function logLevelVariant(level: SystemLog["level"]): BadgeVariant {
  if (level === "error") return "critical";
  if (level === "warning") return "warning";
  return "info";
}

function formatTs(iso: string) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return iso;
  }
}

export default function SystemSettings() {
  const [settings, setSettings] = useState<SystemSettingsState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [logSearch, setLogSearch] = useState("");
  const [logLevel, setLogLevel] = useState<"all" | SystemLog["level"]>("all");
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    getSystemSettings().then((localSettings) => {
      if (localSettings) {
        setSettings((prev) => ({ ...prev, ...localSettings }));
      }
    });

    setIsLoadingLogs(true);
    getSystemLogs()
      .then((data) => setLogs(data))
      .finally(() => setIsLoadingLogs(false));
  }, []);

  function toggle(key: keyof SystemSettingsState) {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  async function saveSettings() {
    setIsSaving(true);
    await updateSystemSettings(settings);
    setIsSaving(false);
    setSaved(true);

    toast({
      title: "Settings saved",
      description: "Your system preferences have been updated.",
    });

    setTimeout(() => setSaved(false), 2500);
  }

  function exportLogs() {
    if (!filteredLogs.length) {
      toast({
        title: "No logs to export",
        description: "There are no matching audit logs.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["ID", "Level", "Action", "Resource", "User", "Timestamp"];
    const csvRows = filteredLogs.map((l) => [
      `"${l.id}"`,
      `"${l.level}"`,
      `"${(l.action || "").replace(/"/g, '""')}"`,
      `"${(l.resource || "").replace(/"/g, '""')}"`,
      `"${(l.userName || "").replace(/"/g, '""')}"`,
      `"${l.timestamp}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...csvRows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `audit-logs-${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Logs Exported",
      description: `Downloaded audit-logs-${dateStr}.csv successfully.`,
    });
  }

  const filteredLogs = logs.filter((l) => {
    const matchLevel = logLevel === "all" || l.level === logLevel;
    const searchLower = logSearch.toLowerCase();
    const actionMatch = l.action ? l.action.toLowerCase().includes(searchLower) : false;
    const userMatch = l.userName ? l.userName.toLowerCase().includes(searchLower) : false;
    const resourceMatch = l.resource ? l.resource.toLowerCase().includes(searchLower) : false;

    return matchLevel && (!logSearch || actionMatch || userMatch || resourceMatch);
  });

  return (
    <div className="flex-1">
      <AppHeader
        title="System Settings"
        subtitle="Configure notifications, security, and integrations"
        actions={
          <Button
            onClick={saveSettings}
            disabled={isSaving}
            data-testid="button-save-settings"
            className={cn(
              "bg-primary text-primary-foreground hover:bg-primary/90 gap-2 min-w-[120px]",
              saved && "bg-emerald-600 hover:bg-emerald-700"
            )}
          >
            {isSaving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : saved ? (
              <>
                <Check size={14} /> Saved
              </>
            ) : (
              "Save Settings"
            )}
          </Button>
        }
      />

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Notifications & Security & Integrations */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Bell size={15} className="text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
              </div>
              <SettingRow label="Email alerts" description="Alerts for pending supervisor reviews" settingKey="emailAlerts" settings={settings} onChange={toggle} />
              <SettingRow label="SMS — emergency registration" description="Immediate SMS on emergency patient registration" settingKey="smsEmergency" settings={settings} onChange={toggle} />
              <SettingRow label="Weekly performance digest" description="Weekly summary email to admins" settingKey="weeklyDigest" settings={settings} onChange={toggle} />
              <SettingRow label="WhatsApp appointment reminders" settingKey="whatsappReminders" settings={settings} onChange={toggle} />
              <SettingRow label="System maintenance alerts" settingKey="maintenanceAlerts" settings={settings} onChange={toggle} />
            </div>

            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck size={15} className="text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Security & Access</h3>
              </div>
              <SettingRow label="Two-factor authentication (2FA)" description="Require 2FA for all admin accounts" settingKey="twoFactor" settings={settings} onChange={toggle} />
              <SettingRow label="Session timeout — 30 minutes" description="Automatically log out inactive users" settingKey="sessionTimeout" settings={settings} onChange={toggle} />
              <SettingRow label="Activity logging" description="Required for compliance — cannot be disabled" settingKey="activityLogging" settings={settings} onChange={toggle} locked />
              <SettingRow label="Login attempt limit (5 tries)" description="Block accounts after 5 consecutive failures" settingKey="loginLimit" settings={settings} onChange={toggle} />
            </div>

            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Database size={15} className="text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Data & Integrations</h3>
              </div>
              <SettingRow label="Automatic daily backup" description="Back up all system data every 24 hours" settingKey="autoBackup" settings={settings} onChange={toggle} />
              <SettingRow label="PACS system integration" description="Connect to Picture Archiving and Communication System" settingKey="pacsIntegration" settings={settings} onChange={toggle} />
              <SettingRow label="HIS integration" description="Hospital Information System data sync" settingKey="hisIntegration" settings={settings} onChange={toggle} />
              <SettingRow label="WhatsApp Business API" description="Send messages via WhatsApp Business" settingKey="whatsappApi" settings={settings} onChange={toggle} />
            </div>
          </div>

          {/* Audit Log */}
          <div className="bg-card border border-border rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity size={15} className="text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Audit Log</h3>
              </div>
              <button onClick={exportLogs} data-testid="button-export-logs" className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer">
                <Download size={13} /> Export CSV
              </button>
            </div>

            <div className="relative mb-3">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search logs..." value={logSearch} onChange={(e) => setLogSearch(e.target.value)} data-testid="input-log-search" className="pl-8 bg-background h-8 text-sm" />
            </div>

            <div className="flex gap-1.5 mb-3">
              {(["all", "info", "warning", "error"] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setLogLevel(level)}
                  data-testid={`filter-log-${level}`}
                  className={cn(
                    "text-xs px-2.5 py-1 rounded-md capitalize transition-colors cursor-pointer",
                    logLevel === level ? "bg-primary text-primary-foreground font-medium" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 max-h-[520px] pr-0.5">
              {isLoadingLogs ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  <span className="text-xs">Loading audit logs...</span>
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="text-center text-sm text-muted-foreground py-12">No matching logs found</div>
              ) : (
                filteredLogs.map((log) => (
                  <div key={log.id} data-testid={`row-log-${log.id}`} className="flex items-start gap-2.5 bg-muted/30 hover:bg-muted/50 border border-border rounded-lg px-3 py-2.5 transition-colors">
                    <StatusBadge variant={logLevelVariant(log.level)} label={log.level} className="mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-foreground font-medium truncate">{log.action}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground">
                        <span className="text-primary/80 font-medium">{log.resource}</span>
                        <span>·</span>
                        <span>{log.userName}</span>
                        <span>·</span>
                        <span>{formatTs(log.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}