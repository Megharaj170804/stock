import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PublicNavbar from "@/components/PublicNavbar";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, limit, where, Timestamp } from "firebase/firestore";
import {
  Package, ArrowRight, BarChart3, Users, TrendingUp, Shield, Zap,
  Bell, Database, CheckCircle2, ChevronRight, RefreshCw,
  Star, Activity, Receipt
} from "lucide-react";

/* ── scroll-based fade-in ── */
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

/* ── Animated counter ── */
const Counter = ({ target, prefix = "", suffix = "" }: { target: number; prefix?: string; suffix?: string }) => {
  const [count, setCount] = useState(0);
  const { ref, visible } = useInView();
  useEffect(() => {
    if (!visible || target === 0) return;
    let start = 0;
    const step = target / 40;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 30);
    return () => clearInterval(timer);
  }, [visible, target]);
  return <span ref={ref}>{prefix}{count}{suffix}</span>;
};

/* ── Static feature highlights ── */
const FEATURES = [
  { icon: Package, title: "Inventory Management", desc: "Track every product in real-time. SKU codes, categories, cost & selling price, stock levels.", color: "text-[#006194] bg-[#006194]/10" },
  { icon: Receipt, title: "Sales & Billing", desc: "Record sales in seconds. Generate PDF invoices, track payment methods, view full history.", color: "text-emerald-600 bg-emerald-50" },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "Live revenue charts, category breakdowns, product performance, and daily sales patterns.", color: "text-violet-600 bg-violet-50" },
  { icon: Bell, title: "Stock Alerts", desc: "Auto-alerts when inventory drops below your custom thresholds. Never stock out again.", color: "text-amber-600 bg-amber-50" },
  { icon: Database, title: "Supplier Management", desc: "Centralized supplier directory with contacts, linked products, and active/inactive status.", color: "text-teal-600 bg-teal-50" },
  { icon: Shield, title: "Secure Multi-User", desc: "Admin and employee roles. Firebase Auth. Every page protected with role-based access control.", color: "text-rose-500 bg-rose-50" },
];

const TESTIMONIALS = [
  { name: "Priya Sharma", role: "Retail Store Owner, Mumbai", rating: 5, text: "StockEase completely transformed how we manage our inventory. We cut stock-outs by 80% in just one month." },
  { name: "Rahul Mehta", role: "Warehouse Manager, Pune", rating: 5, text: "The real-time sync is incredible. My whole team sees the same numbers instantly. No more spreadsheet chaos." },
  { name: "Anjali Verma", role: "Shop Owner, Bangalore", rating: 5, text: "The analytics dashboard alone is worth it. I finally understand which products are actually making me money." },
];

const WHY_ITEMS = [
  { icon: Zap, title: "Built for Speed", desc: "Every action — adding stock, recording a sale, generating a report — takes seconds, not minutes." },
  { icon: RefreshCw, title: "Always in Sync", desc: "Firestore real-time listeners push every change to all devices instantly. No refresh needed." },
  { icon: Users, title: "One Shop, Full Control", desc: "Designed specifically for single-store businesses. No enterprise bloat. Just what you actually need." },
  { icon: Activity, title: "Data You Can Act On", desc: "Live charts and KPIs make it obvious what's selling, what's slow, and where your money is going." },
];

/* ═══════════════════════════════════════════════════════ */

const Home = () => {
  const { currentUser } = useAuth();

  /* ── Live Stats from Firestore (only when logged in) ── */
  const [liveStats, setLiveStats] = useState({
    totalProducts: 0,
    totalSales: 0,
    totalRevenue: 0,
    lowStockCount: 0,
    recentSales: [] as { name: string; total: number; date: string }[],
    topProducts: [] as { name: string; value: number }[],
  });
  const [statsLoaded, setStatsLoaded] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const THRESHOLD = 10;
    const unsubs: (() => void)[] = [];

    // Inventory stats
    const invUnsub = onSnapshot(collection(db, "inventory"), (snap) => {
      let low = 0;
      snap.forEach(doc => { if ((doc.data().quantity || 0) <= THRESHOLD) low++; });
      setLiveStats(p => ({ ...p, totalProducts: snap.size, lowStockCount: low }));
      setStatsLoaded(true);
    });
    unsubs.push(invUnsub);

    // Sales stats
    const salesUnsub = onSnapshot(collection(db, "sales"), (snap) => {
      let revenue = 0;
      const productMap: Record<string, number> = {};
      snap.forEach(doc => {
        const d = doc.data();
        revenue += d.total || 0;
        if (Array.isArray(d.items)) {
          d.items.forEach((item: any) => {
            productMap[item.name] = (productMap[item.name] || 0) + (item.total || 0);
          });
        }
      });
      const topProducts = Object.entries(productMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 4);
      setLiveStats(p => ({ ...p, totalSales: snap.size, totalRevenue: revenue, topProducts }));
    });
    unsubs.push(salesUnsub);

    // Recent 5 sales
    const recentUnsub = onSnapshot(
      query(collection(db, "sales"), orderBy("timestamp", "desc"), limit(5)),
      (snap) => {
        const recentSales = snap.docs.map(doc => {
          const d = doc.data();
          const date = d.timestamp?.toDate?.();
          return {
            name: d.customerName || d.items?.[0]?.name || "Sale",
            total: d.total || 0,
            date: date ? date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—",
          };
        });
        setLiveStats(p => ({ ...p, recentSales }));
      }
    );
    unsubs.push(recentUnsub);

    return () => unsubs.forEach(u => u());
  }, [currentUser]);

  const formatRs = (n: number) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` :
    n >= 1000   ? `₹${(n / 1000).toFixed(1)}K`   : `₹${n}`;

  return (
    <div className="min-h-screen bg-white font-sans">
      <PublicNavbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/40 pt-16">
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-[#006194]/6 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#006194]/8 border border-[#006194]/15 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#006194] animate-pulse" />
              <span className="text-xs font-bold text-[#006194]">Real-time Inventory & Sales Management</span>
            </div>

            <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight mb-6">
              Run Your Shop<br />
              <span className="text-[#006194]">Smarter</span>, Not Harder
            </h1>

            <p className="text-lg text-slate-500 leading-relaxed mb-8 max-w-lg">
              StockEase is an all-in-one Inventory & Sales Management System built for single-store businesses. Track stock, record sales, generate invoices, and see live analytics — all in one place.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              {["No spreadsheets needed", "Real-time sync", "Works on any device"].map(t => (
                <div key={t} className="flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />{t}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              {currentUser ? (
                <Link to="/dashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:-translate-y-0.5">
                  Open Dashboard <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 bg-[#006194] hover:bg-[#005280] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#006194]/20 hover:-translate-y-0.5">
                    Get Started Free <ArrowRight size={16} />
                  </Link>
                  <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 font-bold rounded-xl transition-all hover:bg-slate-50">
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right — Live Dashboard Mockup (real data if logged in) */}
          <div className="relative hidden lg:block">
            <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
              {/* Fake browser bar */}
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-slate-100 bg-slate-50">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <div className="flex-1 mx-4 h-5 bg-white border border-slate-200 rounded-md flex items-center px-2">
                  <span className="text-[9px] text-slate-400 font-medium">stockease.app/dashboard</span>
                </div>
                {currentUser && statsLoaded && (
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-bold text-emerald-600">LIVE</span>
                  </div>
                )}
              </div>

              <div className="p-5 space-y-4 bg-slate-50/50">
                {/* KPI cards */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["Total Revenue", currentUser && statsLoaded ? formatRs(liveStats.totalRevenue) : "₹—", "text-[#006194]"],
                    ["Products",      currentUser && statsLoaded ? `${liveStats.totalProducts}` : "—", "text-slate-800"],
                    ["Sales",         currentUser && statsLoaded ? `${liveStats.totalSales}` : "—", "text-emerald-600"],
                  ].map(([l, v, c]) => (
                    <div key={l} className="bg-white border border-slate-100 rounded-xl p-3 shadow-sm">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{l}</p>
                      <p className={`text-lg font-extrabold mt-0.5 ${c}`}>{v}</p>
                    </div>
                  ))}
                </div>

                {/* Chart bars */}
                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Monthly Revenue</p>
                  <div className="flex items-end gap-1.5 h-16">
                    {[30, 55, 40, 70, 60, 85, 45, 90, 65, 75, 50, 80].map((h, i) => (
                      <div key={i} className="flex-1 bg-[#006194]/12 rounded-t-md relative overflow-hidden">
                        <div className="absolute bottom-0 w-full bg-[#006194] rounded-t-md" style={{ height: `${h}%` }} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent sales or top products */}
                <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
                  <div className="px-3 py-2 border-b border-slate-50 bg-slate-50/80 flex justify-between items-center">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      {currentUser && liveStats.recentSales.length > 0 ? "Recent Sales" : "Top Products"}
                    </p>
                    {currentUser && statsLoaded && liveStats.lowStockCount > 0 && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-full">
                        ⚠ {liveStats.lowStockCount} low stock
                      </span>
                    )}
                  </div>
                  {currentUser && liveStats.recentSales.length > 0 ? (
                    liveStats.recentSales.slice(0, 3).map((s, i) => (
                      <div key={i} className="grid grid-cols-3 px-3 py-2 border-b border-slate-50 last:border-0">
                        <p className="text-[10px] font-semibold text-slate-700 col-span-2 truncate">{s.name}</p>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-[#006194]">{formatRs(s.total)}</p>
                          <p className="text-[8px] text-slate-400">{s.date}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    [["Laptop Pro X", "₹48k"], ["USB-C Hub", "₹6k"], ["Keyboard MX", "₹12k"]].map(([p, s]) => (
                      <div key={p} className="grid grid-cols-3 px-3 py-2 border-b border-slate-50 last:border-0">
                        <p className="text-[10px] font-semibold text-slate-700 col-span-2 truncate">{p}</p>
                        <p className="text-[10px] font-bold text-[#006194] text-right">{s}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Floating badges */}
            <div className="absolute -bottom-4 -left-4 bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Revenue</p>
                <p className="text-sm font-extrabold text-emerald-600">
                  {currentUser && statsLoaded ? formatRs(liveStats.totalRevenue) : "Live Data"}
                </p>
              </div>
            </div>
            <div className="absolute -top-3 -right-3 bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-600">Real-time</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── LIVE STATS BAR (real data if logged in) ────────────── */}
      <section className="border-y border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {currentUser && statsLoaded ? (
              <>
                {[
                  { value: liveStats.totalProducts, label: "Products in Stock", suffix: "" },
                  { value: liveStats.totalSales, label: "Sales Recorded", suffix: "" },
                  { value: Math.round(liveStats.totalRevenue / 1000), label: "Revenue (₹K)", suffix: "K" },
                  { value: liveStats.lowStockCount, label: "Low Stock Alerts", suffix: "" },
                ].map((s, i) => (
                  <FadeIn key={s.label} delay={i * 80}>
                    <div className="text-center">
                      <p className="text-3xl font-extrabold text-[#006194]">
                        <Counter target={s.value} suffix={s.suffix} />
                      </p>
                      <p className="text-sm text-slate-500 font-medium mt-1">{s.label}</p>
                    </div>
                  </FadeIn>
                ))}
              </>
            ) : (
              <>
                {[
                  { value: "∞", label: "Products Supported" },
                  { value: "< 1s", label: "Sync Speed" },
                  { value: "99.9%", label: "Uptime" },
                  { value: "Free", label: "To Get Started" },
                ].map((s, i) => (
                  <FadeIn key={s.label} delay={i * 80}>
                    <div className="text-center">
                      <p className="text-3xl font-extrabold text-[#006194]">{s.value}</p>
                      <p className="text-sm text-slate-500 font-medium mt-1">{s.label}</p>
                    </div>
                  </FadeIn>
                ))}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Features</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Everything Your Shop Needs</h2>
              <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                StockEase brings together inventory, sales, analytics, and supplier management in one beautifully simple platform. Designed specifically for single-store business owners.
              </p>
            </div>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 60}>
                <div className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                  <div className={`w-10 h-10 rounded-xl ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <f.icon size={18} />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn>
            <div className="text-center">
              <Link to="/features" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006194] hover:underline">
                See all features <ChevronRight size={14} />
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── WHY STOCKEASE (replaces pricing) ────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Built for Single-Store</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Why Business Owners Choose StockEase</h2>
              <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                We didn't build another generic SaaS tool. StockEase was designed from the ground up for single-store, real-world business owners who need clarity, speed, and reliability.
              </p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {WHY_ITEMS.map((item, i) => (
              <FadeIn key={item.title} delay={i * 80}>
                <div className="flex gap-5 p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                  <div className="w-11 h-11 rounded-2xl bg-[#006194]/10 text-[#006194] flex items-center justify-center flex-shrink-0">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 mb-1.5">{item.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Before/After comparison */}
          <FadeIn>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">❌ Without StockEase</p>
                <ul className="space-y-3">
                  {["Manual spreadsheet tracking", "Errors from manual data entry", "No idea which products are profitable", "Inventory mismatches discovered too late", "Lost invoices and sales records", "No alerts for low stock"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-sm text-slate-500">
                      <span className="w-4 h-4 rounded-full bg-red-100 text-red-500 flex items-center justify-center text-[10px] font-bold flex-shrink-0">✕</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#006194]/5 rounded-2xl border border-[#006194]/20 p-6">
                <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-4">✅ With StockEase</p>
                <ul className="space-y-3">
                  {["Real-time inventory tracking", "Zero data entry errors", "Live profit analytics per product", "Instant low-stock alerts", "Auto-generated PDF invoices", "Full sales history, always accessible"].map(t => (
                    <li key={t} className="flex items-center gap-2 text-sm text-slate-700 font-semibold">
                      <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── TESTIMONIALS (replaces team preview) ─────────────────── */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">Testimonials</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">What Shop Owners Are Saying</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">Real feedback from business owners who switched from spreadsheets to StockEase.</p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeIn key={t.name} delay={i * 80}>
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                  <div className="flex gap-0.5 mb-4">
                    {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={14} className="text-amber-400 fill-amber-400" />)}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#006194]/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-extrabold text-[#006194]">{t.name.split(" ").map(n => n[0]).join("")}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{t.name}</p>
                      <p className="text-xs text-slate-400">{t.role}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <div className="text-center mb-16">
              <p className="text-xs font-bold text-[#006194] uppercase tracking-widest mb-3">How It Works</p>
              <h2 className="text-4xl font-extrabold text-slate-900 mb-4">Up & Running in 3 Steps</h2>
              <p className="text-lg text-slate-500 max-w-xl mx-auto">No training required. No installation. Sign up and start managing your shop today.</p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-10 relative">
            <div className="hidden md:block absolute top-8 left-1/3 right-1/3 h-px border-t-2 border-dashed border-slate-200 z-0" />
            {[
              { step: "1", title: "Create Your Account", desc: "Sign up free in 30 seconds. No credit card required. Your admin account is ready immediately." },
              { step: "2", title: "Add Your Inventory", desc: "Add products with prices, categories, and stock levels. Import existing data or start fresh." },
              { step: "3", title: "Track & Grow", desc: "Record sales, view live analytics, generate reports, and manage your shop with confidence every day." },
            ].map((s, i) => (
              <FadeIn key={s.step} delay={i * 100}>
                <div className="relative z-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#006194] text-white text-xl font-extrabold flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#006194]/20">
                    {s.step}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-24 bg-[#006194] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <FadeIn>
            <h2 className="text-4xl font-extrabold text-white mb-4">Ready to Simplify Your Shop?</h2>
            <p className="text-lg text-white/75 mb-8">
              StockEase gives your shop professional-grade inventory management — completely free to get started.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {currentUser ? (
                <Link to="/dashboard" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-[#006194] font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg">
                  Open Dashboard <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-[#006194] font-bold rounded-xl hover:bg-blue-50 transition-all shadow-lg">
                    Start for Free <ArrowRight size={16} />
                  </Link>
                  <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-3.5 bg-white/10 border border-white/20 text-white font-bold rounded-xl hover:bg-white/20 transition-all">
                    Ask a Question
                  </Link>
                </>
              )}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-10 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-[#006194] flex items-center justify-center">
                  <Package size={14} className="text-white" />
                </div>
                <span className="font-extrabold text-white tracking-tight">StockEase</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
                A modern, web-based Inventory & Sales Management System built specifically for single-store business owners.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-3">Product</p>
              <ul className="space-y-2 text-sm">
                {[["Features", "/features"], ["About", "/about"], ["Contact", "/contact"]].map(([l, href]) => (
                  <li key={l}><Link to={href} className="hover:text-white transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-widest mb-3">Account</p>
              <ul className="space-y-2 text-sm">
                {[["Sign In", "/login"], ["Register", "/register"], ["Dashboard", "/dashboard"]].map(([l, href]) => (
                  <li key={l}><Link to={href} className="hover:text-white transition-colors">{l}</Link></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} StockEase. All rights reserved.</p>
            <p className="text-xs text-slate-600">Built with ❤️ by the StockEase Team · Problems Busters, Walchand Institute of Technology, Solapur</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
