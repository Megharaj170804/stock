import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import {
  Package, Mail, Phone, MapPin, Github, Linkedin, Instagram,
  Send, CheckCircle2, ArrowRight, MessageSquare, Clock, Headphones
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

/* ── Data ── */
const TEAM = [
  {
    name: "Megharaj Dandgavhal",
    role: "Full Stack Developer & Team Lead",
    initials: "MD",
    color: "bg-[#006194]",
    email: "megharajdandgavhal@gmail.com",
    github: "https://github.com/meghraj2004",
    linkedin: "https://www.linkedin.com/in/megharaj-dandgavhal-832683259/",
    instagram: "https://instagram.com/megharaj_2004",
    desc: "Reach Megharaj for technical questions, architecture discussions, or if you'd like to collaborate on a project.",
  },
  {
    name: "Samruddhi Gore",
    role: "Frontend Developer",
    initials: "SG",
    color: "bg-violet-600",
    email: "samruddhigore@gmail.com",
    github: "https://github.com/Samruddhi1008",
    linkedin: "https://www.linkedin.com/in/samruddhi-gore-b621242b0",
    instagram: "https://www.instagram.com/sam_jain0",
    desc: "Contact Samruddhi for UI/UX feedback, frontend questions, or component-related inquiries.",
  },
  {
    name: "Samyak Hirap",
    role: "Backend Developer",
    initials: "SH",
    color: "bg-emerald-600",
    email: "samyakhirap@gmail.com",
    github: "https://github.com/samyak",
    linkedin: "https://www.linkedin.com/in/samyak-hirap-16a8a0259",
    instagram: "https://www.instagram.com/samyak.hirap",
    desc: "Reach Samyak for database queries, API design questions, or backend architecture discussions.",
  },
  {
    name: "Tanisha Godha",
    role: "UI/UX Designer",
    initials: "TG",
    color: "bg-rose-500",
    email: "tanishagodha@gmail.com",
    github: "https://github.com/Tanishagodhaa",
    linkedin: "https://www.linkedin.com/in/tanishagodha",
    instagram: "https://www.instagram.com/tanu_896",
    desc: "Contact Tanisha for design feedback, branding questions, or anything related to the visual identity.",
  },
];

const FAQ = [
  { q: "Is StockEase free to use?", a: "Yes! StockEase has a free plan that supports up to 100 products and 2 user accounts. No credit card required to get started." },
  { q: "Can multiple people use StockEase at the same time?", a: "Absolutely. StockEase is built with real-time sync, so multiple team members can work simultaneously and all see the same updates instantly." },
  { q: "Is my data secure?", a: "Yes. StockEase uses Firebase Auth with industry-standard encryption. We also implement role-based access control so employees only see what they're supposed to." },
  { q: "Does it work on mobile?", a: "StockEase is fully responsive. It works on any device — desktop, tablet, or phone — through your browser. No app installation required." },
  { q: "Can I export my data?", a: "Yes! StockEase supports exporting your inventory, sales, and supplier data as a structured JSON file from the Settings > Database tab." },
  { q: "How do I get enterprise support?", a: "Fill out the contact form on this page or email us directly. We'll get back to you within 24 hours to discuss your specific needs." },
];

/* ═══════════════════════════════════════════════════════ */

const ContactUs = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to send.");
      setSubmitted(true);
    } catch (err: any) {
      setApiError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <PublicNavbar />

      {/* ── PAGE HERO ───────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 overflow-hidden">
        <div className="absolute top-20 right-0 w-80 h-80 bg-[#006194]/6 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#006194]/8 border border-[#006194]/15 rounded-full mb-6">
            <MessageSquare size={12} className="text-[#006194]" />
            <span className="text-xs font-bold text-[#006194]">We'd love to hear from you</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 leading-tight mb-5">
            Get in Touch with<br />
            <span className="text-[#006194]">the StockEase Team</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            Have a question, feedback, or want to collaborate? We read every message and always respond within 24 hours.
          </p>
        </div>
      </section>

      {/* ── CONTACT CHANNELS ───────────────────────────────── */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-3 gap-6">
          {[
            { icon: Mail, title: "Email Us", desc: "For general inquiries, demos, and partnership proposals.", contact: "stockease@gmail.com", color: "text-[#006194] bg-[#006194]/10" },
            { icon: Headphones, title: "Support", desc: "Having issues with the platform? Our team is here to help.", contact: "24hr response time", color: "text-emerald-600 bg-emerald-50" },
            { icon: MapPin, title: "Location", desc: "Wardhaman Agencies Jalna", contact: "Shop No. K-368, New Market Yard, Jalna", color: "text-rose-500 bg-rose-50" },
          ].map((c, i) => (
            <FadeIn key={c.title} delay={i * 80}>
              <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-md transition-all">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${c.color}`}>
                  <c.icon size={20} />
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{c.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-2">{c.desc}</p>
                <p className="text-sm font-bold text-slate-700">{c.contact}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CONTACT FORM + INFO ─────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12 items-start">

            {/* Left — form */}
            <div className="lg:col-span-3">
              <FadeIn>
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                  <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Send Us a Message</h2>
                  <p className="text-sm text-slate-400 mb-7">Fill in your details and we'll get back to you as soon as possible.</p>

                  {submitted ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                        <CheckCircle2 size={32} className="text-emerald-500" />
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-900 mb-2">Message Sent!</h3>
                      <p className="text-slate-500 text-sm text-center max-w-xs">
                        Thank you for reaching out. We'll get back to you within 24 hours.
                      </p>
                      <button
                        onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                        className="mt-6 text-sm font-bold text-[#006194] hover:underline"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Your Name *</label>
                          <input
                            required
                            type="text"
                            value={form.name}
                            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                            placeholder="John Doe"
                            className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Email Address *</label>
                          <input
                            required
                            type="email"
                            value={form.email}
                            onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                            placeholder="john@example.com"
                            className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Subject *</label>
                        <select
                          required
                          value={form.subject}
                          onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                          className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
                        >
                          <option value="">Select a subject...</option>
                          <option value="general">General Inquiry</option>
                          <option value="support">Technical Support</option>
                          <option value="feedback">Feature Feedback</option>
                          <option value="enterprise">Enterprise / Pricing</option>
                          <option value="collab">Collaboration</option>
                          <option value="bug">Bug Report</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Message *</label>
                        <textarea
                          required
                          rows={5}
                          value={form.message}
                          onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                          placeholder="Tell us how we can help you..."
                          className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:shadow-xl disabled:opacity-60"
                      >
                        {loading ? (
                          <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Sending...</>
                        ) : (
                          <><Send size={15} />Send Message</>
                        )}
                      </button>

                      <p className="text-xs text-slate-400 text-center">
                        We typically respond within 24 hours on business days.
                      </p>
                    </form>
                  )}
                </div>
              </FadeIn>
            </div>

            {/* Right — info */}
            <div className="lg:col-span-2 space-y-6">
              <FadeIn delay={100}>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-extrabold text-slate-900 mb-4">Quick Info</h3>
                  <div className="space-y-4">
                    {[
                      { icon: Clock, label: "Response Time", value: "Within 24 hours", color: "text-amber-500 bg-amber-50" },
                      { icon: Mail, label: "Email", value: "stockease@gmail.com", color: "text-[#006194] bg-[#006194]/10" },
                      { icon: MapPin, label: "Address", value: "Shop No. K-368, New Market Yard, Jalna", color: "text-rose-500 bg-rose-50" },
                    ].map(item => (
                      <div key={item.label} className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                          <item.icon size={14} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</p>
                          <p className="text-sm font-semibold text-slate-700">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>

              <FadeIn delay={160}>
                <div className="bg-[#006194] rounded-2xl p-6 text-white shadow-lg shadow-[#006194]/20">
                  <h3 className="font-extrabold mb-2">Ready to Try StockEase?</h3>
                  <p className="text-sm text-white/75 mb-5">Sign up free — no credit card required. Full access in 30 seconds.</p>
                  <Link to="/register" className="flex items-center justify-center gap-2 py-3 bg-white text-[#006194] font-bold rounded-xl hover:bg-blue-50 transition-all text-sm">
                    Get Started Free <ArrowRight size={14} />
                  </Link>
                </div>
              </FadeIn>

              <FadeIn delay={200}>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-extrabold text-slate-900 mb-4">Report a Bug</h3>
                  <p className="text-sm text-slate-500 mb-4 leading-relaxed">Found something broken? We want to know. Open an issue directly on GitHub.</p>
                  <a
                    href="https://github.com/meghraj2004/StockEase-Final-Version"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 py-2.5 px-4 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-all"
                  >
                    <Github size={14} /> Open GitHub Issues
                  </a>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* ── TEAM CONTACTS ───────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Our Team</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Contact Individual Members</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">
                Each team member handles a different aspect of StockEase. Reach out to the right person directly.
              </p>
            </div>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TEAM.map((member, i) => (
              <FadeIn key={member.name} delay={i * 70}>
                <div className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-xl hover:-translate-y-1 transition-all">
                  <div className={`w-14 h-14 rounded-2xl ${member.color} text-white text-lg font-extrabold flex items-center justify-center mb-4 group-hover:scale-105 transition-transform`}>
                    {member.initials}
                  </div>
                  <h3 className="font-extrabold text-slate-900 mb-0.5">{member.name}</h3>
                  <p className="text-xs text-[#006194] font-bold mb-3">{member.role}</p>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">{member.desc}</p>
                  <div className="flex flex-wrap gap-1.5">
                    <a href={`mailto:${member.email}`} className="flex items-center gap-1 px-2.5 py-1.5 bg-[#006194]/8 text-[#006194] text-[10px] font-bold rounded-lg hover:bg-[#006194]/15 transition-colors">
                      <Mail size={10} /> Email
                    </a>
                    <a href={member.github} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg hover:bg-slate-200 transition-colors">
                      <Github size={10} /> GitHub
                    </a>
                    <a href={member.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-lg hover:bg-blue-100 transition-colors">
                      <Linkedin size={10} /> LinkedIn
                    </a>
                    <a href={member.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-1 px-2.5 py-1.5 bg-pink-50 text-pink-600 text-[10px] font-bold rounded-lg hover:bg-pink-100 transition-colors">
                      <Instagram size={10} /> Insta
                    </a>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">FAQ</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Frequently Asked Questions</h2>
              <p className="text-slate-500">Everything you need to know before reaching out.</p>
            </div>
          </FadeIn>

          <div className="space-y-3">
            {FAQ.map((f, i) => (
              <FadeIn key={f.q} delay={i * 50}>
                <div
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <button
                    onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left"
                  >
                    <span className="font-bold text-slate-900 text-sm pr-4">{f.q}</span>
                    <div className={`w-6 h-6 rounded-full bg-[#006194]/10 flex items-center justify-center flex-shrink-0 transition-transform ${activeFaq === i ? "rotate-45" : ""}`}>
                      <span className="text-[#006194] font-bold text-sm leading-none">+</span>
                    </div>
                  </button>
                  {activeFaq === i && (
                    <div className="px-6 pb-5 text-sm text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
                      {f.a}
                    </div>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn delay={100}>
            <div className="mt-10 text-center">
              <p className="text-sm text-slate-500">Still have questions?</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-[#006194] hover:underline"
              >
                Send us a message <ArrowRight size={13} />
              </button>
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
          <p className="text-xs">© {new Date().getFullYear()} StockEase · Built at GCOE Jalgaon</p>
          <div className="flex gap-4 text-xs">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <Link to="/about" className="hover:text-white transition-colors">About</Link>
            <Link to="/register" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ContactUs;
