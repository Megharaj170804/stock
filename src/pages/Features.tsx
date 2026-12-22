import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import {
  Package, BarChart3, Users, TrendingUp, Shield, Zap, Bell, Database,
  Globe, FileText, Receipt, Tag, ArrowRight, CheckCircle2, ChevronRight,
  Lock, RefreshCw, Download, Search, Filter, AlertTriangle, PieChart,
  Smartphone, Clock, Layout, Settings
} from "lucide-react";

const useInView = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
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

/* ── Feature categories ── */
const FEATURE_GROUPS = [
  {
    id: "inventory",
    icon: Package,
    label: "Inventory Management",
    color: "text-[#006194] bg-[#006194]/10",
    accent: "#006194",
    headline: "Complete Control Over Every Product",
    desc: "Track, manage, and optimize your entire product catalog with surgical precision. From adding new items to monitoring stock in real-time, StockEase keeps you in full control.",
    features: [
      { icon: Package, title: "Product Catalog", desc: "Add, edit, and manage unlimited products with SKU, category, cost price, selling price, and stock quantity." },
      { icon: Tag, title: "Category Management", desc: "Organize products into categories for faster searching, filtering, and reporting." },
      { icon: AlertTriangle, title: "Low Stock Alerts", desc: "Set custom thresholds per product. Get instant alerts when stock falls below the minimum level." },
      { icon: Search, title: "Smart Search & Filter", desc: "Find any product instantly by name, SKU, or category. Filter by stock level, price range, or supplier." },
      { icon: RefreshCw, title: "Real-time Stock Updates", desc: "Every sale automatically deducts from inventory. No manual reconciliation required." },
      { icon: Download, title: "Bulk Import / Export", desc: "Import products via CSV or export your full inventory as a JSON or spreadsheet file." },
    ],
  },
  {
    id: "sales",
    icon: Receipt,
    label: "Sales & Billing",
    color: "text-emerald-600 bg-emerald-50",
    accent: "#10b981",
    headline: "Record Sales in Seconds",
    desc: "A streamlined point-of-sale experience built for speed. Select products, apply discounts, record payment, and generate an invoice — all in under 30 seconds.",
    features: [
      { icon: Receipt, title: "Quick Sale Entry", desc: "Select multiple products, set quantities, apply discounts, and complete a sale in seconds." },
      { icon: FileText, title: "Invoice Generation", desc: "Auto-generate professional PDF invoices for every sale with one click." },
      { icon: Shield, title: "Payment Method Tracking", desc: "Record Cash and Online payments separately. Track the split across all transactions." },
      { icon: Users, title: "Customer Linking", desc: "Optionally attach a customer name or contact to each sale for history tracking." },
      { icon: Clock, title: "Transaction History", desc: "Full searchable log of every sale ever recorded. Filter by date, product, or payment method." },
      { icon: TrendingUp, title: "Daily Sales Summary", desc: "See today's total revenue, number of transactions, and top-selling products at a glance." },
    ],
  },
  {
    id: "analytics",
    icon: BarChart3,
    label: "Analytics & Reports",
    color: "text-violet-600 bg-violet-50",
    accent: "#8b5cf6",
    headline: "Data That Drives Decisions",
    desc: "Turn raw sales and inventory data into clear, actionable insights. Understand which products are performing, when your peak sales happen, and where you're making money.",
    features: [
      { icon: BarChart3, title: "Revenue Chart (6M / Yearly)", desc: "Bar chart showing monthly revenue for the last 6 months or the full current year. Switchable with one click." },
      { icon: PieChart, title: "Category Breakdown", desc: "Pie chart of revenue distribution across product categories — identify your most profitable segment." },
      { icon: TrendingUp, title: "Product Performance", desc: "Grouped bar chart comparing revenue, cost, and profit per product. Spot your winners instantly." },
      { icon: Clock, title: "Daily Sales Pattern", desc: "7-day bar chart showing which days of the week generate the most revenue." },
      { icon: Filter, title: "Time Range Filter", desc: "Filter all analytics by Past Week, Month, Quarter, Year, or All Time — all charts update instantly." },
      { icon: FileText, title: "Report Export", desc: "Generate and download detailed PDF and CSV reports for sales, inventory, and supplier data." },
    ],
  },
  {
    id: "suppliers",
    icon: Database,
    label: "Supplier Management",
    color: "text-teal-600 bg-teal-50",
    accent: "#0d9488",
    headline: "Know Your Supply Chain",
    desc: "Maintain a complete supplier directory with contact details, linked products, and active/inactive status. Never lose track of where your products come from.",
    features: [
      { icon: Database, title: "Supplier Directory", desc: "Store supplier name, company, email, phone, address, and status in one centralized place." },
      { icon: Package, title: "Products Linkage", desc: "See which products come from which supplier, making reorders and negotiations easier." },
      { icon: CheckCircle2, title: "Active / Inactive Status", desc: "Mark suppliers as active or inactive without deleting any records. Instant status toggle." },
      { icon: Search, title: "Search & Filter", desc: "Find any supplier instantly. Filter by status, name, or associated products." },
      { icon: FileText, title: "Contact Management", desc: "Store all supplier contact info with direct email/phone links for quick communication." },
      { icon: Clock, title: "Supplier History", desc: "Track when each supplier record was created and last updated." },
    ],
  },
  {
    id: "users",
    icon: Users,
    label: "User & Access Control",
    color: "text-amber-600 bg-amber-50",
    accent: "#d97706",
    headline: "Right Access for Every Role",
    desc: "Manage who can see and do what inside StockEase. Admins get full control while employees have access to exactly what they need — no more, no less.",
    features: [
      { icon: Users, title: "Admin & Employee Roles", desc: "Two-tier role system. Admins manage everything. Employees can record sales and view inventory." },
      { icon: Lock, title: "Route Protection", desc: "Admin-only pages (Users, Analytics, Settings) are fully protected. Unauthorized access is blocked." },
      { icon: Shield, title: "Firebase Authentication", desc: "Secure login with email/password via Firebase Auth. Sessions are managed securely." },
      { icon: Settings, title: "User Management", desc: "Admins can view all registered users, see their roles, and manage account status." },
      { icon: FileText, title: "Activity by User", desc: "Sales can be attributed to specific users for accountability tracking." },
      { icon: RefreshCw, title: "Real-time Role Updates", desc: "Role changes take effect immediately without requiring a re-login." },
    ],
  },
  {
    id: "platform",
    icon: Globe,
    label: "Platform & Security",
    color: "text-slate-700 bg-slate-100",
    accent: "#475569",
    headline: "Enterprise-Grade Under the Hood",
    desc: "Built on Firebase — a Google infrastructure product. Your data is always available, always encrypted, and always backed up automatically.",
    features: [
      { icon: Globe, title: "100% Web-Based", desc: "No installation. No desktop app. Full feature access from any browser on any device." },
      { icon: Smartphone, title: "Fully Responsive", desc: "Optimized for mobile, tablet, and desktop. Tables become cards on small screens automatically." },
      { icon: Zap, title: "Real-time Sync", desc: "All data syncs instantly via Firestore onSnapshot. Everyone sees the same live numbers." },
      { icon: Shield, title: "Firestore Security Rules", desc: "Data access is enforced server-side. Even direct API calls can't bypass your security rules." },
      { icon: Layout, title: "Settings & Preferences", desc: "Customize business name, currency, logo, notification thresholds, and email preferences." },
      { icon: Database, title: "Backup & Export", desc: "One-click data backup to Firestore and full export to JSON. Your data, always accessible." },
    ],
  },
];

const COMPARISON = [
  { feature: "Real-time inventory sync",        stockease: true,  spreadsheet: false, generic: true  },
  { feature: "Invoice PDF generation",          stockease: true,  spreadsheet: false, generic: true  },
  { feature: "Role-based access control",       stockease: true,  spreadsheet: false, generic: true  },
  { feature: "Low stock auto-alerts",           stockease: true,  spreadsheet: false, generic: false },
  { feature: "Supplier management",             stockease: true,  spreadsheet: true,  generic: false },
  { feature: "Interactive analytics charts",    stockease: true,  spreadsheet: false, generic: true  },
  { feature: "Mobile responsive UI",            stockease: true,  spreadsheet: false, generic: false },
  { feature: "Automatic data backup",           stockease: true,  spreadsheet: false, generic: true  },
  { feature: "No installation required",        stockease: true,  spreadsheet: true,  generic: false },
  { feature: "Free to use",                     stockease: true,  spreadsheet: true,  generic: false },
];

/* ═══════════════════════════════════════════════════════ */

const Features = () => {
  const [activeGroup, setActiveGroup] = useState("inventory");
  const current = FEATURE_GROUPS.find(g => g.id === activeGroup)!;

  return (
    <div className="min-h-screen bg-white font-sans">
      <PublicNavbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 overflow-hidden">
        <div className="absolute top-20 right-0 w-96 h-96 bg-[#006194]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#006194]/8 border border-[#006194]/15 rounded-full mb-6">
            <Layout size={12} className="text-[#006194]" />
            <span className="text-xs font-bold text-[#006194]">Everything in one platform</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 leading-tight mb-5">
            Powerful Features,<br />
            <span className="text-[#006194]">Zero Complexity</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            StockEase is packed with everything a single-store business needs — inventory, sales, analytics, supplier management, and security — all in one beautifully simple platform.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20">
              Try It Free <ArrowRight size={15} />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all">
              Ask a Question
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURE CATEGORY NAV ────────────────────────────── */}
      <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 py-3 overflow-x-auto no-scrollbar">
            {FEATURE_GROUPS.map(g => (
              <button
                key={g.id}
                onClick={() => setActiveGroup(g.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  activeGroup === g.id
                    ? "bg-[#006194] text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                }`}
              >
                <g.icon size={13} />
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── ACTIVE FEATURE GROUP ─────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="flex items-start gap-4 mb-12">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${current.color}`}>
                <current.icon size={22} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: current.accent }}>{current.label}</p>
                <h2 className="text-3xl font-extrabold text-slate-900 mb-2">{current.headline}</h2>
                <p className="text-slate-500 max-w-2xl leading-relaxed">{current.desc}</p>
              </div>
            </div>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {current.features.map((f, i) => (
              <FadeIn key={f.title} delay={i * 60}>
                <div className="bg-slate-50 rounded-2xl border border-slate-100 p-5 hover:bg-white hover:shadow-lg hover:-translate-y-0.5 transition-all group">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${current.color} group-hover:scale-110 transition-transform`}>
                    <f.icon size={16} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1.5 text-sm">{f.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Group navigation arrows */}
          <div className="flex justify-between mt-10">
            <button
              onClick={() => {
                const idx = FEATURE_GROUPS.findIndex(g => g.id === activeGroup);
                if (idx > 0) setActiveGroup(FEATURE_GROUPS[idx - 1].id);
              }}
              disabled={activeGroup === FEATURE_GROUPS[0].id}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900 disabled:opacity-30 transition-all"
            >
              ← Previous
            </button>
            <button
              onClick={() => {
                const idx = FEATURE_GROUPS.findIndex(g => g.id === activeGroup);
                if (idx < FEATURE_GROUPS.length - 1) setActiveGroup(FEATURE_GROUPS[idx + 1].id);
              }}
              disabled={activeGroup === FEATURE_GROUPS[FEATURE_GROUPS.length - 1].id}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-[#006194] hover:text-[#005280] disabled:opacity-30 transition-all"
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>

      {/* ── ALL FEATURES OVERVIEW ───────────────────────────── */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Everything at a Glance</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Every Feature, Every Module</h2>
            </div>
          </FadeIn>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURE_GROUPS.map((g, gi) => (
              <FadeIn key={g.id} delay={gi * 50}>
                <div
                  className="bg-white rounded-2xl border border-slate-200 p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all"
                  onClick={() => { setActiveGroup(g.id); window.scrollTo({ top: 400, behavior: "smooth" }); }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${g.color}`}>
                      <g.icon size={16} />
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-sm">{g.label}</h3>
                  </div>
                  <ul className="space-y-1.5">
                    {g.features.slice(0, 3).map(f => (
                      <li key={f.title} className="flex items-center gap-2 text-xs text-slate-500">
                        <CheckCircle2 size={11} className="text-emerald-500 flex-shrink-0" />
                        {f.title}
                      </li>
                    ))}
                    <li className="text-xs text-[#006194] font-bold pt-1">+{g.features.length - 3} more →</li>
                  </ul>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ─────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-14">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Why StockEase?</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">StockEase vs. The Alternatives</h2>
              <p className="text-slate-500 max-w-xl mx-auto">See why dedicated inventory software beats spreadsheets and generic tools.</p>
            </div>
          </FadeIn>

          <FadeIn delay={100}>
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left py-4 px-5 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/2">Feature</th>
                    <th className="py-4 px-3 text-center text-xs font-extrabold text-[#006194] uppercase tracking-wider">StockEase</th>
                    <th className="py-4 px-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Spreadsheet</th>
                    <th className="py-4 px-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Generic SaaS</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map((row, i) => (
                    <tr key={row.feature} className={`border-b border-slate-100 ${i % 2 === 0 ? "bg-white" : "bg-slate-50/50"}`}>
                      <td className="py-3.5 px-5 text-sm font-semibold text-slate-700">{row.feature}</td>
                      {[row.stockease, row.spreadsheet, row.generic].map((v, j) => (
                        <td key={j} className="py-3.5 px-3 text-center">
                          {v ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50">
                              <CheckCircle2 size={13} className="text-emerald-500" />
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100">
                              <span className="text-slate-300 font-bold text-xs">✕</span>
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-20 bg-[#006194] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-10 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-2xl mx-auto px-4 text-center">
          <FadeIn>
            <h2 className="text-3xl font-extrabold text-white mb-4">Ready to Experience All These Features?</h2>
            <p className="text-white/70 mb-8">Sign up free and get full access to every feature listed here — no credit card, no trial period.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 px-7 py-3 bg-white text-[#006194] font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg">
                Get Started Free <ArrowRight size={15} />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-2 px-7 py-3 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all">
                Learn About the Project
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-500 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#006194] flex items-center justify-center">
              <Package size={12} className="text-white" />
            </div>
            <span className="font-extrabold text-white text-sm">StockEase</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} StockEase · Problems Busters, Walchand Institute of Technology, Solapur</p>
          <div className="flex gap-4 text-xs">
            {[["Home", "/"], ["About", "/about"], ["Contact", "/contact"]].map(([l, h]) => (
              <Link key={l} to={h} className="hover:text-white transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Features;
