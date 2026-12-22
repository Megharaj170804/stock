import { useState } from "react";
import { ArrowLeft, Mail, CheckCircle, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { db, sendPasswordResetEmailToUser } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";

interface ForgotPasswordProps {
  onBack: () => void;
}

const STEPS = [
  { num: 1, icon: Mail,        label: "Email" },
  { num: 2, icon: CheckCircle, label: "Done" },
];

const ForgotPassword = ({ onBack }: ForgotPasswordProps) => {
  const [step, setStep]           = useState(1);
  const [email, setEmail]         = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast }                 = useToast();

  /* ── Submit Email & Send Reset Link ── */
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const q = query(collection(db, "users"), where("email", "==", email));
      const snap = await getDocs(q);
      if (snap.empty) {
        toast({ title: "Email not found", description: "No account found with this email address.", variant: "destructive" });
        setIsLoading(false);
        return;
      }
      
      // Send Firebase password reset email directly
      await sendPasswordResetEmailToUser(email);
      
      toast({ title: "Reset link sent!", description: "Check your email to reset your password." });
      setStep(2);
    } catch {
      toast({ title: "Error", description: "Failed to send reset link. Please try again.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  /* ── shared input class ── */
  const inputCls = "w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all placeholder:text-slate-300";
  const btnCls   = "w-full flex items-center justify-center gap-2 py-3.5 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0";

  return (
    <div className="w-full max-w-sm">

      {/* Header */}
      <div className="mb-8">
        {/* Step dots */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                step >= s.num ? "bg-[#006194] text-white" : "bg-slate-100 text-slate-400"
              }`}>
                {step > s.num
                  ? <CheckCircle size={13} />
                  : <s.icon size={13} />
                }
              </div>
              <span className={`text-xs font-bold transition-colors hidden sm:block ${step >= s.num ? "text-slate-800" : "text-slate-400"}`}>
                {s.label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`w-6 h-px transition-colors ${step > s.num ? "bg-[#006194]" : "bg-slate-200"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Title block */}
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${
          step === 2 ? "bg-emerald-50" : "bg-[#006194]/10"
        }`}>
          {step === 1 && <Mail size={20} className="text-[#006194]" />}
          {step === 2 && <CheckCircle size={20} className="text-emerald-500" />}
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-1.5">
          {step === 1 && "Reset Password"}
          {step === 2 && "Email Sent!"}
        </h1>
        <p className="text-sm text-slate-400">
          {step === 1 && "Enter your registered email and we'll send you a password reset link."}
          {step === 2 && "Check your inbox for the password reset link."}
        </p>
      </div>

      {/* ── STEP 1: Email ── */}
      {step === 1 && (
        <form onSubmit={handleEmailSubmit} className="space-y-5">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>

          <button type="submit" disabled={isLoading} className={btnCls}>
            {isLoading
              ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Checking...</>
              : <>Send Reset Link <ArrowLeft size={15} className="rotate-180" /></>
            }
          </button>

          <button
            type="button"
            onClick={onBack}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all"
          >
            <ArrowLeft size={14} /> Back to Sign In
          </button>
        </form>
      )}

      {/* ── STEP 2: Success ── */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
              <CheckCircle size={22} className="text-emerald-600" />
            </div>
            <p className="text-sm font-bold text-emerald-800 mb-1">Reset link sent to</p>
            <p className="text-sm text-emerald-600 font-semibold">{email}</p>
          </div>

          <p className="text-xs text-slate-400 text-center leading-relaxed">
            Click the link in the email to set your new password. The link expires in 1 hour. Check your spam folder if you don't see it.
          </p>

          <button onClick={onBack} className={btnCls}>
            Back to Sign In
          </button>
        </div>
      )}
    </div>
  );
};

export default ForgotPassword;
