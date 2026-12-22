import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import AdminRoute from "@/components/AdminRoute";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, limit, where, Timestamp } from "firebase/firestore";
import {
  Activity, Package, ShoppingCart, Building, Users, Settings,
  Search, Calendar, Filter, ChevronDown, LogIn,
} from "lucide-react";
import {
  ACTION_LABELS, ACTION_COLORS, getActionCategory,
  type ActionType,
} from "@/services/activityLogService";

interface LogEntry {
  id: string;
  action: ActionType;
  userEmail: string;
  userRole: string;
  targetName: string;
  details?: string;
  timestamp: Date;
}

const CATEGORY_ICONS: Record<string, any> = {
  product: Package, sale: ShoppingCart, supplier: Building, user: Users, auth: LogIn, settings: Settings,
};

const FILTER_CATEGORIES = [
  { value: "all",      label: "All Actions" },
  { value: "product",  label: "Products" },
  { value: "sale",     label: "Sales" },
  { value: "supplier", label: "Suppliers" },
  { value: "auth",     label: "Logins" },
  { value: "user",     label: "Users" },
  { value: "settings", label: "Settings" },
];

const ActivityLog = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<"today" | "week" | "month" | "all">("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const constraints: any[] = [orderBy("timestamp", "desc"), limit(500)];

    if (dateFilter !== "all") {
      const now = new Date();
      let from: Date;
      if (dateFilter === "today") {
        from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (dateFilter === "week") {
        from = new Date(now); from.setDate(from.getDate() - 7);
      } else {
        from = new Date(now); from.setMonth(from.getMonth() - 1);
      }
      constraints.unshift(where("timestamp", ">=", Timestamp.fromDate(from)));
    }

    const q = query(collection(db, "activityLog"), ...constraints);
    const unsub = onSnapshot(q, (snap) => {
      const entries: LogEntry[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          action: data.action,
          userEmail: data.userEmail || "",
          userRole: data.userRole || "",
          targetName: data.targetName || "",
          details: data.details || "",
          timestamp: data.timestamp?.toDate() || new Date(),
        };
      });
      setLogs(entries);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [dateFilter]);

  const filteredLogs = logs.filter((l) => {
    const matchesCategory = categoryFilter === "all" || getActionCategory(l.action) === categoryFilter;
    const matchesSearch = search === "" ||
      l.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      l.targetName.toLowerCase().includes(search.toLowerCase()) ||
      ACTION_LABELS[l.action]?.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const todayCount = logs.filter((l) => {
    const today = new Date();
    return l.timestamp.toDateString() === today.toDateString();
  }).length;

  const formatTime = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const formatDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  /* Group logs by date */
  const grouped: Record<string, LogEntry[]> = {};
  filteredLogs.forEach((l) => {
    const key = l.timestamp.toDateString();
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(l);
  });

  return (
    <AdminRoute>
      <DashboardLayout>
        <div className="space-y-6 p-1">
          {/* Header */}
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Activity Log</h2>
            <p className="text-sm text-slate-500">Monitor all system actions by users in real-time.</p>
          </div>

          {/* Stat chips */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-[#006194]/10 flex items-center justify-center">
                <Activity className="h-3.5 w-3.5 text-[#006194]" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Actions</p>
                <p className="text-sm font-extrabold text-slate-900">{logs.length}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today</p>
                <p className="text-sm font-extrabold text-emerald-700">{todayCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-sky-50 flex items-center justify-center">
                <LogIn className="h-3.5 w-3.5 text-sky-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Logins</p>
                <p className="text-sm font-extrabold text-sky-700">{logs.filter((l) => l.action === "user_login").length}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center">
                <Users className="h-3.5 w-3.5 text-violet-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unique Users</p>
                <p className="text-sm font-extrabold text-violet-700">{new Set(logs.filter((l) => l.action === "user_login").map((l) => l.userEmail)).size}</p>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                placeholder="Search user, action, target…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
              />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {/* Date filter */}
              {(["all", "today", "week", "month"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDateFilter(d)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all capitalize ${
                    dateFilter === d
                      ? "bg-[#006194] text-white border-[#006194]"
                      : "bg-white text-slate-500 border-slate-200 hover:border-[#006194]/30"
                  }`}
                >
                  {d === "all" ? "All Time" : d}
                </button>
              ))}

              {/* Category filter toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                  categoryFilter !== "all"
                    ? "bg-[#006194] text-white border-[#006194]"
                    : "bg-white text-slate-500 border-slate-200 hover:border-[#006194]/30"
                }`}
              >
                <Filter className="h-3 w-3" /> Category <ChevronDown className={`h-3 w-3 transition-transform ${showFilters ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>

          {/* Category filter pills */}
          {showFilters && (
            <div className="flex flex-wrap gap-2">
              {FILTER_CATEGORIES.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setCategoryFilter(f.value)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all ${
                    categoryFilter === f.value
                      ? "bg-[#006194] text-white border-[#006194]"
                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {/* Timeline */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex justify-center items-center py-16">
                <div className="animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-[#006194]" />
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <Activity className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-semibold text-sm">No activity found</p>
                <p className="text-xs mt-1">Actions will appear here as users interact with the system.</p>
              </div>
            ) : (
              <div>
                {Object.entries(grouped).map(([dateStr, entries]) => (
                  <div key={dateStr}>
                    {/* Date header */}
                    <div className="sticky top-0 z-10 px-5 py-2.5 bg-slate-50 border-b border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {new Date().toDateString() === dateStr ? "Today" : formatDate(new Date(dateStr))}
                      </p>
                    </div>

                    {/* Entries */}
                    <div className="divide-y divide-slate-50">
                      {entries.map((l) => {
                        const cat = getActionCategory(l.action);
                        const colors = ACTION_COLORS[cat] || ACTION_COLORS.settings;
                        const Icon = CATEGORY_ICONS[cat] || Activity;
                        return (
                          <div key={l.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50/40 transition-colors">
                            {/* Icon */}
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${colors.bg}`}>
                              <Icon className={`h-3.5 w-3.5 ${colors.text}`} />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className={`inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded border ${colors.bg} ${colors.text} ${colors.border}`}>
                                  {ACTION_LABELS[l.action] || l.action}
                                </span>
                                <span className="text-sm font-semibold text-slate-900 truncate">{l.targetName}</span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-slate-400">{l.userEmail}</span>
                                <span className={`inline-flex px-1.5 py-0.5 text-[9px] font-bold rounded-full uppercase ${
                                  l.userRole === "admin" ? "bg-violet-50 text-violet-600 border border-violet-100" : "bg-slate-50 text-slate-500 border border-slate-100"
                                }`}>{l.userRole}</span>
                              </div>
                              {l.details && <p className="text-xs text-slate-400 mt-1">{l.details}</p>}
                            </div>

                            {/* Time */}
                            <p className="text-[11px] text-slate-400 font-semibold tabular-nums flex-shrink-0">{formatTime(l.timestamp)}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DashboardLayout>
    </AdminRoute>
  );
};

export default ActivityLog;
