import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Package, Eye, EyeOff, ArrowRight, BarChart3, Shield, Zap } from "lucide-react";
import ForgotPassword from "@/components/ForgotPassword";
import { logActivity } from "@/services/activityLogService";

const HIGHLIGHTS = [
  { icon: BarChart3, text: "Live sales & inventory analytics" },
  { icon: Shield,   text: "Role-based access control" },
  { icon: Zap,      text: "Real-time sync across all devices" },
];

const Login = () => {
  const [email, setEmail]                       = useState("");
  const [password, setPassword]                 = useState("");
  const [showPassword, setShowPassword]         = useState(false);
  const [isLoading, setIsLoading]               = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [shake, setShake]                       = useState(false);

  const navigate    = useNavigate();
  const { toast }   = useToast();

  const checkUserRole = async (userId: string) => {
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      return userDoc.exists() ? userDoc.data().role : null;
    } catch {
      return null;
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { user } = await loginUser(email, password);
      const role = await checkUserRole(user.uid);
      logActivity({
        action: "user_login",
        userEmail: user.email || email,
        userRole: (role as "admin" | "employee") || "employee",
        targetName: user.email || email,
        details: `Login at ${new Date().toLocaleString("en-IN")} — ${navigator.userAgent.split("(")[1]?.split(")")[0] || "Browser"}`,
      });
      toast({ title: "Welcome back!", description: "Signed in to StockEase." });
      navigate("/dashboard");
    } catch (error: any) {
      triggerShake();
      toast({
        title: "Sign in failed",
        description: error.message || "Check your credentials and try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  /* ── Forgot password — same split layout as login ── */
  if (showForgotPassword) {
    return (
      <div className="min-h-screen flex bg-white font-sans">
        {/* Left panel */}
        <div className="hidden lg:flex lg:w-[44%] bg-[#006194] flex-col justify-between p-12 relative overflow-hidden flex-shrink-0">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/3" />
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Package size={18} className="text-white" />
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight">StockEase</span>
          </div>
          <div className="relative z-10">
            <h2 className="text-4xl font-extrabold text-white leading-snug mb-4">
              Forgot your<br />password? No problem.
            </h2>
            <p className="text-white/70 text-base leading-relaxed">
              Verify your email, answer your security questions, and we'll send a reset link straight to your inbox in seconds.
            </p>
          </div>
          <p className="text-white/40 text-xs relative z-10">
            © {new Date().getFullYear()} StockEase · Problems Busters, Walchand Institute of Technology, Solapur
          </p>
        </div>
        {/* Right panel */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-white">
          <ForgotPassword onBack={() => setShowForgotPassword(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white font-sans">

      {/* ── LEFT — branding panel ─────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[44%] bg-[#006194] flex-col justify-between p-12 relative overflow-hidden flex-shrink-0">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/3" />

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Package size={18} className="text-white" />
          </div>
          <span className="text-xl font-extrabold text-white tracking-tight">StockEase</span>
        </Link>

        {/* Center content */}
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold text-white leading-snug mb-4">
            Manage your shop<br />smarter, not harder.
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-10">
            Real-time inventory tracking, sales analytics, and multi-user management — all in one beautifully simple platform.
          </p>

          <div className="space-y-4">
            {HIGHLIGHTS.map((h) => (
              <div key={h.text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <h.icon size={15} className="text-white" />
                </div>
                <span className="text-white/85 text-sm font-semibold">{h.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <p className="text-white/40 text-xs relative z-10">
          © {new Date().getFullYear()} StockEase · Problems Busters, Walchand Institute of Technology, Solapur
        </p>
      </div>

      {/* ── RIGHT — form panel ────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-white">

        {/* Mobile logo */}
        <Link to="/" className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="w-8 h-8 rounded-lg bg-[#006194] flex items-center justify-center">
            <Package size={16} className="text-white" />
          </div>
          <span className="font-extrabold text-slate-900 text-lg tracking-tight">StockEase</span>
        </Link>

        <div
          className={`w-full max-w-sm transition-transform ${shake ? "animate-[shake_0.4s_ease]" : ""}`}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-1.5">Sign In</h1>
            <p className="text-sm text-slate-400">Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all placeholder:text-slate-300"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="password" className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-xs font-bold text-[#006194] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all placeholder:text-slate-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight size={15} /></>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs text-slate-300 font-semibold">OR</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          <p className="text-sm text-center text-slate-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-[#006194] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-6px); }
          40%       { transform: translateX(6px); }
          60%       { transform: translateX(-4px); }
          80%       { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
};

export default Login;
