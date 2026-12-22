import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { Package, Eye, EyeOff, ArrowRight, CheckCircle2, Shield, Users, Lock, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Register = () => {
  const [email, setEmail]                       = useState("");
  const [password, setPassword]                 = useState("");
  const [confirmPassword, setConfirmPassword]   = useState("");
  const [showPassword, setShowPassword]         = useState(false);
  const [showConfirm, setShowConfirm]           = useState(false);
  const [role, setRole]                         = useState("employee");
  const [isLoading, setIsLoading]               = useState(false);

  const navigate  = useNavigate();
  const { toast } = useToast();

  const passwordMatch = confirmPassword === "" || password === confirmPassword;

  // Password validation rules
  const passwordRules = useMemo(() => [
    { label: "At least 8 characters", test: (p: string) => p.length >= 8 },
    { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
    { label: "One lowercase letter", test: (p: string) => /[a-z]/.test(p) },
    { label: "One special character", test: (p: string) => /[!@#$%^&*()_+{}[\]:;<>,.?~\\/-]/.test(p) },
  ], []);

  const passwordValidities = passwordRules.map((rule) => rule.test(password));
  const isPasswordStrong = passwordValidities.every(Boolean);

  const checkAdminExists = async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "admin"));
      const snap = await getDocs(q);
      return !snap.empty;
    } catch {
      return false;
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!isPasswordStrong) {
      toast({ title: "Weak Password", description: "Please ensure your password meets all requirements.", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    if (!passwordMatch) {
      toast({ title: "Passwords don't match", description: "Please ensure both passwords match.", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    if (role === "admin") {
      const adminExists = await checkAdminExists();
      if (adminExists) {
        toast({ title: "Admin Already Exists", description: "Only one admin is allowed in the system.", variant: "destructive" });
        setIsLoading(false);
        return;
      }
    }

    try {
      const { user } = await registerUser(email, password);

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        role,
        createdAt: new Date(),
      });

      if (role === "admin") {
        await setDoc(doc(db, "system", "adminStatus"), {
          adminExists: true, adminId: user.uid, lastUpdated: new Date(),
        });
      }

      toast({ title: "Account Created!", description: "Welcome to StockEase." });
      navigate("/dashboard");
    } catch (error: any) {
      toast({ title: "Registration Failed", description: error.message || "Failed to create account. Please try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white font-sans">

      {/* ── LEFT — branding panel ─────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[44%] bg-[#006194] flex-col justify-between p-12 relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/3" />

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Package size={18} className="text-white" />
          </div>
          <span className="text-xl font-extrabold text-white tracking-tight">StockEase</span>
        </Link>

        {/* Centre content */}
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold text-white leading-snug mb-4">
            Your shop.<br />Your data.<br />Your control.
          </h2>
          <p className="text-white/70 text-base leading-relaxed mb-10">
            Create your account and get instant access to real-time inventory tracking, sales recording, analytics dashboards, and supplier management.
          </p>

          <div className="space-y-4">
            {[
              { icon: CheckCircle2, text: "Free to get started" },
              { icon: Shield,       text: "Firebase-secured authentication" },
              { icon: Users,        text: "Admin & employee role support" },
              { icon: Lock,         text: "Enterprise-grade password requirements" },
            ].map((h) => (
              <div key={h.text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0">
                  <h.icon size={15} className="text-white" />
                </div>
                <span className="text-white/85 text-sm font-semibold">{h.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-white/40 text-xs relative z-10">
          © {new Date().getFullYear()} StockEase · Problems Busters, Walchand Institute of Technology, Solapur
        </p>
      </div>

      {/* ── RIGHT — form panel ────────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-white overflow-y-auto">

        {/* Mobile logo */}
        <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="w-8 h-8 rounded-lg bg-[#006194] flex items-center justify-center">
            <Package size={16} className="text-white" />
          </div>
          <span className="font-extrabold text-slate-900 text-lg">StockEase</span>
        </Link>

        <div className="w-full max-w-sm">
          
          <div className="mb-7">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-1.5">Create Account</h1>
            <p className="text-sm text-slate-400">Set up your StockEase account credentials.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Email Address</label>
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

            {/* Role */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Account Type</label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="bg-slate-50 border-slate-200 rounded-xl h-11 text-sm focus:ring-[#006194]/20 focus:border-[#006194]">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="employee">Employee</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters, special char"
                  className="w-full px-4 py-3 pr-11 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all placeholder:text-slate-300"
                />
                <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              
              {/* Requirements Checklist */}
              {password.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                  {passwordRules.map((rule, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      {passwordValidities[idx] ? (
                        <CheckCircle2 size={13} className="text-emerald-500" />
                      ) : (
                        <XCircle size={13} className="text-slate-300" />
                      )}
                      <span className={`text-[11px] ${passwordValidities[idx] ? "text-slate-600" : "text-slate-400"}`}>
                        {rule.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Confirm Password</label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={`w-full px-4 py-3 pr-11 text-sm bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 transition-all placeholder:text-slate-300 ${
                    !passwordMatch ? "border-red-300 focus:border-red-400" : "border-slate-200 focus:border-[#006194]"
                  }`}
                />
                <button type="button" onClick={() => setShowConfirm(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {!passwordMatch && confirmPassword && (
                <p className="text-xs text-red-500 mt-1.5 font-semibold">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || !isPasswordStrong || !passwordMatch}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:-translate-y-0.5 mt-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-y-0 disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>Create Account <ArrowRight size={15} /></>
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
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-[#006194] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;