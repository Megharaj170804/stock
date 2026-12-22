import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import {
  Package, Target, Heart, Lightbulb, Award, Code2,
  Shield, Globe, ArrowRight, CheckCircle2
} from "lucide-react";

const useInView = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.12 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
};

const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) => {
  const { ref, visible } = useInView();
  return (
    <div ref={ref} className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
};


const VALUES = [
  { icon: Target, title: "Accuracy First", desc: "Every number in your inventory matters. We obsess over data integrity because business decisions depend on it.", color: "text-[#006194] bg-[#006194]/10" },
  { icon: Heart, title: "User Empathy", desc: "We design for real people running real businesses. Every feature exists because someone genuinely needed it.", color: "text-rose-500 bg-rose-50" },
  { icon: Lightbulb, title: "Innovation", desc: "We continuously improve StockEase with modern tech — real-time sync, AI-ready data, and cloud-first architecture.", color: "text-amber-500 bg-amber-50" },
  { icon: Shield, title: "Trust & Security", desc: "Your business data is private and protected. We use enterprise-grade encryption and access controls at every level.", color: "text-emerald-600 bg-emerald-50" },
];

const TECH_STACK = [
  { category: "Frontend", items: ["React 18", "TypeScript", "Tailwind CSS", "shadcn/ui", "Recharts", "Vite"] },
  { category: "Backend", items: ["Firebase Auth", "Cloud Firestore", "Firebase Hosting", "Security Rules"] },
  { category: "Tooling", items: ["Git & GitHub", "ESLint", "Prettier", "React Hook Form", "Zod", "TanStack Query"] },
];

const MILESTONES = [
  { date: "Oct 2024", title: "Project Kickoff", desc: "Idea conceived as a college project at GCOE. Initial requirements and tech stack selection." },
  { date: "Nov 2024", title: "Core Architecture", desc: "Firebase integration, authentication system, and basic inventory CRUD operations built." },
  { date: "Dec 2024", title: "Sales Module", desc: "Complete sales recording system with invoice generation and payment tracking launched." },
  { date: "Jan 2025", title: "Analytics Dashboard", desc: "Real-time analytics with Recharts, KPI cards, and multi-period time filtering added." },
  { date: "Feb 2025", title: "UI Design System", desc: "'Digital Curator' design system established. Full UI redesign across all pages completed." },
  { date: "Apr 2025", title: "Mobile Responsive", desc: "Full mobile responsiveness added. Card-based table views, branded mobile navigation launched." },
];

/* ═══════════════════════════════════════════════════════ */

const About = () => {
  return (
    <div className="min-h-screen bg-white font-sans">
      <PublicNavbar />

      {/* ── PAGE HERO ──────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 overflow-hidden">
        <div className="absolute top-20 right-0 w-96 h-96 bg-[#006194]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-50/50 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#006194]/8 border border-[#006194]/15 rounded-full mb-6">
            <Package size={12} className="text-[#006194]" />
            <span className="text-xs font-bold text-[#006194]">About StockEase</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 leading-tight mb-6">
            Built to Make Inventory<br />
            <span className="text-[#006194]">Management Effortless</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            StockEase started as a student project at Walchand Institute of Technology, Solapur, and grew into a full-featured inventory & sales management platform used by real businesses.
          </p>
        </div>
      </section>

      {/* ── MISSION & STORY ─────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <FadeIn>
              <div>
                <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Our Story</p>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-5">Why We Built StockEase</h2>
                <div className="space-y-4 text-slate-500 leading-relaxed">
                  <p>
                    Every small business owner we spoke to had the same problem: tracking inventory with spreadsheets was time-consuming, error-prone, and gave no real insight into what was actually happening.
                  </p>
                  <p>
                    We wanted to build something better. Something that felt modern, looked great, and worked instantly — without requiring any training or IT expertise. StockEase was born from that idea.
                  </p>
                  <p>
                    What started as a college capstone project became a fully functional platform — complete with real-time sync, advanced analytics, multi-user roles, supplier management, and a complete sales recording system.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 mt-8">
                  {[["6+", "Months Development"], ["4", "Team Members"], ["10+", "Major Features"]].map(([v, l]) => (
                    <div key={l} className="text-center px-5 py-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-2xl font-extrabold text-[#006194]">{v}</p>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={150}>
              <div className="space-y-4">
                {[
                  { icon: Target, title: "Our Mission", desc: "To give every business owner — no matter the size — access to enterprise-grade inventory management that is simple, beautiful, and affordable.", color: "text-[#006194] bg-[#006194]/10" },
                  { icon: Globe, title: "Our Vision", desc: "A world where no business loses money to inventory mismanagement, stock-outs, or data errors. StockEase makes that possible.", color: "text-violet-600 bg-violet-50" },
                  { icon: Award, title: "Our Commitment", desc: "We commit to shipping a system that is always improving — with real user feedback driving every feature, fix, and design decision.", color: "text-amber-600 bg-amber-50" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-4 p-5 bg-white border border-slate-100 rounded-2xl hover:shadow-md transition-shadow">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${item.color}`}>
                      <item.icon size={18} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 mb-1">{item.title}</h4>
                      <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── VALUES ─────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">What We Stand For</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Our Core Values</h2>
            </div>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <FadeIn key={v.title} delay={i * 80}>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:-translate-y-1 transition-all">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${v.color}`}>
                    <v.icon size={20} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{v.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{v.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── TIMELINE ───────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Journey</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Development Timeline</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">From a blank repository to a full-featured platform in 6 months.</p>
            </div>
          </FadeIn>

          <div className="relative">
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-slate-200 md:-translate-x-px" />
            <div className="space-y-8">
              {MILESTONES.map((m, i) => (
                <FadeIn key={m.date} delay={i * 60}>
                  <div className={`relative flex items-start gap-6 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} flex-row`}>
                    <div className={`${i % 2 === 0 ? "md:text-right md:justify-end" : "md:text-left"} hidden md:flex flex-1 flex-col`}>
                      {i % 2 === 0 ? (
                        <>
                          <p className="text-xs font-bold text-[#006194] mb-1">{m.date}</p>
                          <h4 className="font-extrabold text-slate-900">{m.title}</h4>
                          <p className="text-sm text-slate-500 leading-relaxed">{m.desc}</p>
                        </>
                      ) : null}
                    </div>
                    <div className="relative z-10 flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-[#006194] border-4 border-white shadow-md flex items-center justify-center">
                        <CheckCircle2 size={14} className="text-white" />
                      </div>
                    </div>
                    <div className={`${i % 2 === 1 ? "md:text-right md:justify-end" : ""} flex-1 md:flex md:flex-col`}>
                      {i % 2 === 1 ? (
                        <div className="hidden md:block text-right">
                          <p className="text-xs font-bold text-[#006194] mb-1">{m.date}</p>
                          <h4 className="font-extrabold text-slate-900">{m.title}</h4>
                          <p className="text-sm text-slate-500 leading-relaxed">{m.desc}</p>
                        </div>
                      ) : null}
                      {/* Mobile view always on right */}
                      <div className="md:hidden">
                        <p className="text-xs font-bold text-[#006194] mb-1">{m.date}</p>
                        <h4 className="font-extrabold text-slate-900">{m.title}</h4>
                        <p className="text-sm text-slate-500 leading-relaxed">{m.desc}</p>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TECH STACK ─────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Technology</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Built With Modern Tech</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">We chose every technology intentionally for performance, developer experience, and scalability.</p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6">
            {TECH_STACK.map((t, i) => (
              <FadeIn key={t.category} delay={i * 80}>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Code2 size={16} className="text-[#006194]" />
                    <h3 className="font-extrabold text-slate-900">{t.category}</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {t.items.map(item => (
                      <span key={item} className="px-3 py-1.5 text-xs font-bold text-[#006194] bg-[#006194]/8 border border-[#006194]/15 rounded-lg">{item}</span>
                    ))}
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────── */}
      <section className="py-20 bg-[#006194] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <FadeIn>
            <h2 className="text-3xl font-extrabold text-white mb-4">Impressed? Try StockEase Today.</h2>
            <p className="text-white/70 mb-8">Sign up free and experience the platform our team poured 6 months into building.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 px-7 py-3 bg-white text-[#006194] font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg">
                Get Started Free <ArrowRight size={15} />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 px-7 py-3 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all">
                Get in Touch
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-500 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#006194] flex items-center justify-center">
              <Package size={12} className="text-white" />
            </div>
            <span className="font-extrabold text-white text-sm tracking-tight">StockEase</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} StockEase ·Problem Busters, Walchand Institute of Technology, Solapur · All rights reserved.</p>
          <div className="flex gap-4 text-xs">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            <Link to="/register" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;
