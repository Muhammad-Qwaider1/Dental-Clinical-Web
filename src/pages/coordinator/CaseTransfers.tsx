import { useState } from "react";
import { AppHeader } from "@/components/shared/AppHeader";
import { ArrowRight, Check, X, FileText, Calendar, User, ArrowLeftRight, AlertCircle, CheckCircle2 } from "lucide-react";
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

interface StudentOption {
  id: string;
  name: string;
  completedCases: number;
  requiredCases: number;
  year: string;
}

const MOCK_STUDENTS_FOR_TRANSFER: Record<string, StudentOption[]> = {
  "Endodontics Clinic": [
    { id: "st-101", name: "Samer Al-Ahmad", completedCases: 2, requiredCases: 5, year: "5th Year" },
    { id: "st-102", name: "Nour Homsi", completedCases: 4, requiredCases: 5, year: "5th Year" },
  ],
  "Fixed Prosthodontics": [
    { id: "st-201", name: "Kareem Tello", completedCases: 1, requiredCases: 4, year: "4th Year" },
    { id: "st-202", name: "Maya Kassem", completedCases: 3, requiredCases: 4, year: "4th Year" },
  ]
};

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
  
  // حالات الـ Modal المضافة للقبول والتحويل
  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleReject = (id: string) => {
    setRequests(prev => prev.filter(req => req.id !== id));
    if (selectedRequest?.id === id) setSelectedRequest(null);
  };

  const handleOpenApproveModal = () => {
    setSelectedStudentId("");
    setIsApproveModalOpen(true);
  };

  const handleConfirmTransfer = () => {
    if (!selectedRequest || !selectedStudentId) return;

    // إزالة الطلب وإعادة الضبط
    setRequests(prev => prev.filter(req => req.id !== selectedRequest.id));
    
    // إشعار نجاح العملية
    setSuccessToast(`تم تحويل المريض ${selectedRequest.patientName} بنجاح إلى العيادة الجديدة`);
    setTimeout(() => setSuccessToast(null), 4000);

    setIsApproveModalOpen(false);
    setSelectedRequest(null);
  };

  const candidateStudents = selectedRequest ? (MOCK_STUDENTS_FOR_TRANSFER[selectedRequest.toClinic] || []) : [];

  return (
    <div className="flex flex-col h-full min-h-screen relative">
      <AppHeader title="Case Transfer Requests" subtitle="Review and manage patient referrals and transfers between clinics" />
      
      {/* Toast Notification */}
      {successToast && (
        <div className="absolute top-20 right-6 z-50 flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold shadow-lg backdrop-blur-md animate-fade-in-up">
          <CheckCircle2 size={16} />
          {successToast}
        </div>
      )}

      <div className="flex flex-1 overflow-hidden p-6 gap-6 animate-fade-in-up">
        
        {/* القائمة اليسرى للطلبات */}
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

        {/* الجزء الأيمن لتفاصيل الطلب */}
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
                  onClick={() => handleReject(selectedRequest.id)}
                  className="flex items-center justify-center gap-1.5 flex-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold py-2 transition-colors"
                >
                  <X size={14} /> Reject Request
                </button>
                <button
                  onClick={handleOpenApproveModal}
                  className="flex items-center justify-center gap-1.5 flex-1 rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] text-xs font-semibold py-2 transition-all shadow-lg shadow-primary/5"
                >
                  <Check size={14} /> Approve & Transfer
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Approve & Assign Student Modal */}
      {isApproveModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-[hsl(var(--color-border))] w-full max-w-lg rounded-xl p-6 space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between border-b border-[hsl(var(--color-border))] pb-3">
              <div>
                <h3 className="font-bold text-base text-foreground">Approve Case Transfer</h3>
                <p className="text-xs text-muted-foreground">Assign patient to a student in the target clinic</p>
              </div>
              <button onClick={() => setIsApproveModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X size={18} />
              </button>
            </div>

            <div className="bg-[hsl(var(--color-raised)/0.3)] p-3 rounded-lg border border-[hsl(var(--color-border)/0.5)] text-xs space-y-1">
              <p><span className="text-muted-foreground">Patient:</span> <strong className="text-foreground">{selectedRequest.patientName}</strong> ({selectedRequest.patientId})</p>
              <p><span className="text-muted-foreground">Destination Clinic:</span> <strong className="text-primary">{selectedRequest.toClinic}</strong></p>
              <p><span className="text-muted-foreground">Required Subject:</span> <strong className="text-[#6BA3BE]">{selectedRequest.toSubject}</strong></p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                <User size={13} className="text-primary" /> Assign Student in Target Clinic
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {candidateStudents.length === 0 ? (
                  <p className="text-xs text-amber-400 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                    No active students found for this clinic.
                  </p>
                ) : (
                  candidateStudents.map(student => {
                    const isSelected = selectedStudentId === student.id;
                    return (
                      <div
                        key={student.id}
                        onClick={() => setSelectedStudentId(student.id)}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-all",
                          isSelected
                            ? "border-primary bg-primary/10 text-foreground font-semibold"
                            : "border-[hsl(var(--color-border))] bg-card hover:border-primary/40 text-muted-foreground"
                        )}
                      >
                        <div>
                          <p className="text-foreground font-medium">{student.name}</p>
                          <p className="text-[10px] text-muted-foreground">{student.year}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-mono font-bold text-primary">
                            {student.completedCases} / {student.requiredCases} Cases
                          </span>
                          <p className="text-[9px] text-muted-foreground">Requirement Progress</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[hsl(var(--color-border))] pt-4">
              <button
                onClick={() => setIsApproveModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[hsl(var(--color-border))] text-xs font-semibold hover:bg-muted text-muted-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={!selectedStudentId}
                onClick={handleConfirmTransfer}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5",
                  selectedStudentId
                    ? "bg-primary text-[#031716] hover:bg-[#6BA3BE] shadow-md"
                    : "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
                )}
              >
                <Check size={14} /> Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}