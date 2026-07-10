import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "@/auth/useAuth";
import { User, Mail, Shield, Camera, X, Lock, KeyRound } from "lucide-react";

interface UserProfileProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfile({ isOpen, onClose }: UserProfileProps) {
  const { user } = useAuth();
  
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (isOpen && user) {
      setEmail(user.email || "");
      setPassword("");
      setConfirmPassword("");
    }
  }, [isOpen, user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
    }
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password && password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    console.log("Saving changes:", { email, password });
    alert("Done!");
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-card border border-[hsl(var(--color-border))] rounded-xl w-full max-w-md overflow-hidden shadow-panel animate-scale-in">
        
        <div className="flex items-center justify-between p-5 border-b border-[hsl(var(--color-border))]">
          <h2 className="text-sm font-bold text-foreground">Update Profile</h2>
          <button 
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSaveChanges}>
          <div className="p-5 space-y-4 flex flex-col items-center">
            
            <div className="relative group mb-1">
              <div className="w-20 h-20 rounded-full border-2 border-primary/30 overflow-hidden bg-[hsl(var(--color-primary)/0.1)] flex items-center justify-center text-primary text-xl font-bold shadow-sm">
                {profileImage ? (
                  <img src={profileImage} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.name?.charAt(0).toUpperCase() ?? <User size={24} />
                )}
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageChange} 
                accept="image/*" 
                className="hidden" 
              />

              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-[#031716] hover:bg-[#6BA3BE] shadow-md transition-colors cursor-pointer"
                title="change profile picture"
              >
                <Camera size={12} />
              </button>
            </div>

            <div className="w-full space-y-3.5">
              
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                  <User size={12} className="text-primary" /> Username
                </label>
                <div className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.15)] px-3 py-2 text-xs text-muted-foreground font-medium select-none">
                  {user?.name ?? "System Administrator"}
                </div>
              </div>

              {/* تعديل البريد الإلكتروني */}
              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Mail size={12} className="text-primary" /> Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2 text-xs text-foreground font-mono focus:outline-none focus:border-primary/5 transition-colors"
                  placeholder="Enter the new email address"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                  <Lock size={12} className="text-primary" /> New Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary/5 transition-colors"
                  placeholder="Leave it empty if you don't want to change it"
                />
              </div>

              {password && (
                <div className="animate-fade-in">
                  <label className="block text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                    <KeyRound size={12} className="text-primary" /> Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required={password.length > 0}
                    className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2 text-xs text-foreground focus:outline-none focus:border-primary/5 transition-colors"
                    placeholder="Re-enter the new password to confirm"
                  />
                </div>
              )}

            </div>
          </div>

          <div className="flex gap-2 p-5 border-t border-[hsl(var(--color-border))] bg-[hsl(var(--color-muted-bg)/0.05)] justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-[hsl(var(--color-border))] hover:bg-[hsl(var(--color-muted-bg)/0.2)] text-foreground cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-primary text-[#031716] hover:bg-[#6BA3BE] cursor-pointer transition-colors"
            >
              Save
            </button>
          </div>
        </form>

      </div>
    </div>,
    document.body
  );
}