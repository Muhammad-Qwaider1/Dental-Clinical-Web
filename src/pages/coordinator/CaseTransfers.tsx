import { useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { ArrowRight, Check, X, FileText, Calendar, User, ArrowLeftRight, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";


interface TransferRequest {
  id: string;
  patientName: string;
  patientId: string;
  fromClinic: string;
  fromSubject: string;
  toClinic: string;
  toSubject: string;
  requestedByStudent: string;
  reason: string;
  date: string;
  priority: "routine" | "urgent";
}

const MOCK_TRANSFERS: TransferRequest[] = [
  {
    id: "tr-1",
    patientName: "احمد المحمد",
    patientId: "P-004",
    fromClinic: "Oral Surgery Clinic",
    fromSubject: "Oral Surgery I (جراحة 1)",
    toClinic: "Endodontics Clinic",
    toSubject: "Endodontics II (سحب عصب 2)",
    requestedByStudent: "Rania Khalil",
    reason: "تم قلع السن المسبب للالتهاب الحاد، والمريض الآن بحاجة معالجة لبية كاملة للرحى المجاورة لمنع النكس.",
    date: "2026-07-18",
    priority: "urgent"
  },
  {
    id: "tr-2",
    patientName: "منى عيسى",
    patientId: "P-012",
    fromClinic: "Periodontics Clinic",
    fromSubject: "Periodontics I (لثة 1)",
    toClinic: "Fixed Prosthodontics",
    toSubject: "Fixed Prosthodontics I (تيجان وجسور 1)",
    requestedByStudent: "Omar Saeed",
    reason: "انتهت المعالجة اللثوية الأولية وتراجعت الجيوب، المريض جاهز حالياً لبدء تحضير التيجان الخزفية.",
    date: "2026-07-17",
    priority: "routine"
  }
];

export default function CaseTransfers() {
  const [requests, setRequests] = useState<TransferRequest[]>(MOCK_TRANSFERS);
  const [selectedRequest, setSelectedRequest] = useState<TransferRequest | null>(null);

  const handleAction = (id: string, action: "approve" | "reject") => {
    setRequests(prev => prev.filter(req => req.id !== id));
    if (selectedRequest?.id === id) setSelectedRequest(null);
    
  };

  return (
    <div className="flex flex-col h-full min-h-screen">
      <AppHeader title="Case Transfer Requests" subtitle="Review and manage patient referrals and transfers between clinics" />
      
      <div className="flex flex-1 overflow-hidden p-6 gap-6 animate-fade-in-up">
        
        <div className="flex-1 space-y-4 overflow-y-auto max-w-xl">
          <div className="flex items-center justify-between border-b border-[hsl(var(--color-border)/0.5)] pb-2">
            <h2 className="text-sm font-bold text-[#6BA3BE] uppercase tracking-wider">Pending Requests ({requests.length})</h2>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-xl border border-[hsl(var(--color-border))] bg-card p-12 text-center text-muted-foreground text-sm">
              <Check className="mx-auto mb-2 text-primary" size={24} />
              All transfer requests have been processed!
            </div>
          ) : (
            requests.map(req => {
              const isSelected = selectedRequest?.id === req.id;
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequest(req)}
                  className={cn(
                    "rounded-xl border bg-card p-4 cursor-pointer transition-all space-y-3",
                    isSelected 
                      ? "border-primary ring-2 ring-primary/20 bg-[hsl(var(--color-primary)/0.02)]" 
                      : "border-[hsl(var(--color-border))] hover:border-primary/30"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-foreground flex items-center gap-2">
                        {req.patientName}
                        <span className="text-[10px] text-muted-foreground font-mono">({req.patientId})</span>
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <User size={12} className="text-primary" /> Requested by: <span className="text-foreground/80 font-medium">{req.requestedByStudent}</span>
                      </p>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                      req.priority === "urgent" ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-cyan-400"
                    )}>
                      {req.priority}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-[hsl(var(--color-raised)/0.3)] rounded-lg p-2 text-xs border border-[hsl(var(--color-border)/0.4)]">
                    <div className="truncate max-w-[180px] text-muted-foreground font-medium">{req.fromClinic}</div>
                    <ArrowLeftRight size={14} className="text-primary mx-2 flex-shrink-0" />
                    <div className="truncate max-w-[180px] text-primary font-semibold">{req.toClinic}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="w-[500px] flex-shrink-0 border border-[hsl(var(--color-border))] rounded-xl bg-card p-6 overflow-y-auto">
          {!selectedRequest ? (
            <div className="flex flex-col h-full items-center justify-center text-center text-muted-foreground py-20">
              <FileText size={40} className="text-muted-foreground/40 mb-3 animate-pulse" />
              <p className="text-sm font-semibold text-foreground/70">Select a transfer request</p>
              <p className="text-xs mt-1">Click on any pending case from the left panel to review its full medical justification</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                  <Calendar size={13} /> Requested on {selectedRequest.date}
                </div>
                <h2 className="text-lg font-bold text-foreground">{selectedRequest.patientName}</h2>
                <p className="text-xs text-primary font-mono mt-0.5">Case Reference: {selectedRequest.patientId}</p>
              </div>

              <div className="rounded-xl border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.2)] p-4 space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Current Placement (الوضع الحالي)</p>
                  <p className="text-sm font-medium text-foreground">{selectedRequest.fromClinic}</p>
                  <p className="text-xs text-muted-foreground italic mt-0.5">{selectedRequest.fromSubject}</p>
                </div>
                
                <div className="flex justify-center py-1 border-t border-b border-[hsl(var(--color-border)/0.4)]">
                  <ArrowRight size={18} className="text-primary rotate-90 sm:rotate-0" />
                </div>

                <div>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">Target Placement (الوجهة المطلوبة)</p>
                  <p className="text-sm font-semibold text-foreground">{selectedRequest.toClinic}</p>
                  <p className="text-xs text-[#6BA3BE] font-medium mt-0.5">{selectedRequest.toSubject}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <AlertCircle size={12} className="text-amber-400" /> Clinical Justification (السبب الطبي)
                </p>
                <div className="rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-raised)/0.4)] p-3 text-xs text-foreground/90 leading-relaxed font-sans">
                  {selectedRequest.reason}
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-[hsl(var(--color-border)/0.5)] pt-4 mt-4">
                <button
                  onClick={() => handleAction(selectedRequest.id, "reject")}
                  className="flex items-center justify-center gap-1.5 flex-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold py-2 transition-colors"
                >
                  <X size={14} /> Reject Request
                </button>
                <button
                  onClick={() => handleAction(selectedRequest.id, "approve")}
                  className="flex items-center justify-center gap-1.5 flex-1 rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] text-xs font-semibold py-2 transition-all shadow-lg shadow-primary/5"
                >
                  <Check size={14} /> Approve & Transfer
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}