import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useAuth, getRoleHomePath } from "@/auth/useAuth";
import { ShieldCheck, Eye, EyeOff, AlertCircle, Stethoscope, Info } from "lucide-react";

const DEMO_CREDS = [
  { label: "Admin",      email: "admin@dental.edu",      color: "#6BA3BE" },
  { label: "Coordinator",email: "coordinator@dental.edu", color: "#0A7075" },
];

export default function Login() {
  const { isAuthenticated, user, login } = useAuth();  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already logged in — redirect
  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.success && res.user) {
      navigate(getRoleHomePath(res.user.role), { replace: true });
    } else {
      setError(res.error ?? "Login failed.");
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("demo");
    setError("");
  };

  return (
  <div className="flex h-full min-h-screen bg-background">
    {/* Left decorative panel */}
    <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-[#032F30] p-12 relative overflow-hidden">
      {/* Background pattern */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[hsl(183_87%_33%/0.08)]" />
        <div className="absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-[hsl(183_87%_33%/0.06)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-[hsl(183_87%_33%/0.04)]" />
      </div>

      {/* Logo */}
      <div className="relative flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(183_87%_33%/0.25)]">
          <ShieldCheck size={22} className="text-[#0C969C]" />
        </div>
        <div>
          <p className="text-lg font-bold text-[#0C969C] leading-none">DentalAcad</p>
          <p className="text-xs text-[#274D60] mt-0.5">Clinical Training System</p>
        </div>
      </div>

      {/* Hero text */}
      <div className="relative space-y-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[hsl(183_87%_33%/0.15)]">
          <Stethoscope size={32} className="text-[#0C969C]" />
        </div>
        <div>
          <h2 className="text-4xl font-bold text-[#6BA3BE] leading-tight">
            Academic Dental<br />Training Platform
          </h2>
          <p className="mt-4 text-[#274D60] leading-relaxed text-sm max-w-xs">
            A unified clinical management system for administrators, and patient coordinators in dental education.
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2">
          {["Case Management", "Student Tracking", "Patient Routing", "Clinical Analytics"].map(f => (
            <span key={f} className="rounded-full bg-[hsl(183_87%_33%/0.15)] px-3 py-1 text-xs font-medium text-[#0C969C] border border-[hsl(183_87%_33%/0.25)]">
              {f}
            </span>
          ))}
        </div>
      </div>

      <p className="relative text-xs text-[#274D60]">© 2026 DentalAcad — Academic Clinical Training System</p>
    </div>

    {/* Right login panel */}
    <div className="flex flex-1 flex-col items-center justify-center p-8 bg-background">
      <div className="w-full max-w-md animate-fade-in-up">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[hsl(183_87%_33%/0.2)]">
            <ShieldCheck size={20} className="text-[#0C969C]" />
          </div>
          <p className="text-lg font-bold text-[#0C969C]">DentalAcad</p>
        </div>

        <h1 className="text-2xl font-bold text-[#6BA3BE] mb-1.5">Welcome back</h1>
        <p className="text-sm text-muted-foreground mb-6">Sign in to your university account to continue.</p>

        {/* Academic Notice Banner */}
        <div className="mb-6 rounded-xl border border-[hsl(var(--color-border))] bg-[#032F30]/40 p-3.5 flex items-start gap-3">
          <div className="p-1.5 rounded-lg bg-[#0C969C]/10 text-[#0C969C] shrink-0 mt-0.5">
            <Info size={16} />
          </div>
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-[#6BA3BE]">Academic Portal Active</p>
            <p className="text-muted-foreground leading-relaxed">
              Authorized clinical coordinators and administrators only.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@dental.edu"
              required
              className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-lg border border-[hsl(var(--color-border))] bg-card px-3 py-2.5 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="flex items-center justify-between text-xs pt-1">
            <a href="#" className="text-[#0C969C] hover:underline font-medium transition-colors">
              Forgot password?
            </a>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-[hsl(0_72%_51%/0.12)] border border-[hsl(0_72%_51%/0.3)] px-3 py-2.5">
              <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-[#031716] hover:bg-[#6BA3BE] transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-[#031716] border-t-transparent animate-spin" />
                Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Security / System Badge */}
        <div className="mt-8 pt-4 border-t border-[hsl(var(--color-border))] text-center">
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Authorized access only • Academic Clinical System
          </p>
        </div>

      </div>
    </div>
  </div>
);
}