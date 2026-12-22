import { useState, useEffect, useRef, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import AdminRoute from "@/components/AdminRoute";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import {
  doc, updateDoc, getDoc, setDoc, collection,
  query, orderBy, limit, onSnapshot, Timestamp
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Cloud, Settings as SettingsIcon, Save, RefreshCw, Database, Activity,
  Download, Package, TrendingDown, TrendingUp, Calendar, Receipt,
  CheckCircle2, Wifi, WifiOff, FileText
} from "lucide-react";

/* ── shared primitives ─────────────────────────────────────────────────── */
const inp = "w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all";

const FL = ({ id, label, hint }: { id?: string; label: string; hint?: string }) => (
  <div className="mb-1.5">
    <label htmlFor={id} className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</label>
    {hint && <p className="text-[10px] text-slate-400 mt-0.5">{hint}</p>}
  </div>
);

const SectionCard = ({
  title, desc, children, footer, badge
}: {
  title: string; desc: string; children: React.ReactNode; footer?: React.ReactNode; badge?: React.ReactNode
}) => (
  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
      <div>
        <h4 className="font-bold text-slate-900 text-sm">{title}</h4>
        <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
      </div>
      {badge}
    </div>
    <div className="p-6 space-y-5">{children}</div>
    {footer && <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">{footer}</div>}
  </div>
);

const SwitchRow = ({
  id, label, hint, checked, onCheckedChange, saving
}: {
  id: string; label: string; hint?: string; checked: boolean;
  onCheckedChange: (v: boolean) => void; saving?: boolean
}) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
    <div className="flex-1 pr-4">
      <p className="text-sm font-semibold text-slate-700">{label}</p>
      {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
    </div>
    <div className="flex items-center gap-2">
      {saving && <span className="animate-spin h-3.5 w-3.5 border-2 border-[#006194] border-t-transparent rounded-full" />}
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={saving} />
    </div>
  </div>
);

const SaveBtn = ({ onClick, disabled, saved, label = "Save Changes" }: {
  onClick: () => void; disabled: boolean; saved?: boolean; label?: string
}) => (
  <button onClick={onClick} disabled={disabled}
    className={`flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-lg transition-all shadow-sm disabled:opacity-60 ${saved ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-[#006194] hover:bg-[#005280] text-white"}`}>
    {disabled
      ? <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
      : saved ? <CheckCircle2 size={14} /> : <Save size={14} />}
    {disabled ? "Saving…" : saved ? "Saved!" : label}
  </button>
);

const OutlineBtn = ({ onClick, disabled, children }: {
  onClick: () => void; disabled?: boolean; children: React.ReactNode
}) => (
  <button onClick={onClick} disabled={disabled}
    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all disabled:opacity-50">
    {children}
  </button>
);

const StatMini = ({
  icon: Icon, label, value, color, pulse
}: {
  icon: any; label: string; value: React.ReactNode; color: string; pulse?: boolean
}) => (
  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 relative overflow-hidden">
    {pulse && (
      <span className="absolute top-2 right-2 flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
      </span>
    )}
    <div className="flex items-center gap-2 mb-2">
      <Icon className={`h-4 w-4 ${color}`} />
      <span className="text-xs font-bold text-slate-500">{label}</span>
    </div>
    <p className="text-2xl font-extrabold text-slate-900">{value}</p>
  </div>
);

const LiveBadge = ({ live }: { live: boolean }) => (
  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${live ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-100"}`}>
    {live ? <><Wifi className="h-3 w-3" /> LIVE</> : <><WifiOff className="h-3 w-3" /> OFFLINE</>}
  </div>
);

const TAB_LABELS = [
  { id: "general", icon: SettingsIcon, label: "Business" },
  { id: "inventory", icon: Package, label: "Inventory" },
  { id: "hours", icon: Calendar, label: "Hours" },
  { id: "system", icon: Activity, label: "Live Stats" },
  { id: "database", icon: Database, label: "Database" },
];

/* ═══════════════════════════════════════════════════════════════════════ */

const Settings = () => {
  /* ── Business Info ── */
  const [companyName, setCompanyName] = useState("StockEase Inc.");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [taxId, setTaxId] = useState("");
  const [vatRate, setVatRate] = useState("18");
  const [currency, setCurrency] = useState("INR");
  const [receiptFooter, setReceiptFooter] = useState("Thank you for your business!");

  /* ── Preferences ── */
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [autoBackup, setAutoBackup] = useState(true);
  const [lowStockThreshold, setLowStockThreshold] = useState("10");
  const [savingToggle, setSavingToggle] = useState<string | null>(null);

  /* ── Business Hours ── */
  const [businessHours, setBusinessHours] = useState({
    monday: { open: "09:00", close: "18:00", closed: false },
    tuesday: { open: "09:00", close: "18:00", closed: false },
    wednesday: { open: "09:00", close: "18:00", closed: false },
    thursday: { open: "09:00", close: "18:00", closed: false },
    friday: { open: "09:00", close: "18:00", closed: false },
    saturday: { open: "10:00", close: "16:00", closed: false },
    sunday: { open: "10:00", close: "16:00", closed: true },
  });

  /* ── Database ── */
  const [autoCleanup, setAutoCleanup] = useState(true);
  const [cleanupDays, setCleanupDays] = useState("30");
  const [backupFrequency, setBackupFrequency] = useState("daily");
  const [dataRetention, setDataRetention] = useState("365");
  const [backupHistory, setBackupHistory] = useState<any[]>([]);

  /* ── Live Stats (onSnapshot) ── */
  const [liveStats, setLiveStats] = useState({
    totalProducts: 0,
    lowStockItems: 0,
    totalSales: 0,
    todaySales: 0,
    totalRevenue: 0,
    topSellingProduct: "N/A",
    recentSales: [] as any[],
  });
  const [dbStats, setDbStats] = useState({ records: 0, storage: "0 KB", transactions: 0 });
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /* ── UI State ── */
  const [isLoading, setIsLoading] = useState(false);
  const [isBackupInProgress, setIsBackupInProgress] = useState(false);
  const [isExportInProgress, setIsExportInProgress] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [savedSections, setSavedSections] = useState<Record<string, boolean>>({});

  const { toast } = useToast();
  const { theme } = useTheme();
  const { currentUser } = useAuth();

  const thresholdRef = useRef(lowStockThreshold);
  thresholdRef.current = lowStockThreshold;

  /* ── Mark section saved (resets after 3s) ── */
  const markSaved = (section: string) => {
    setSavedSections(p => ({ ...p, [section]: true }));
    setTimeout(() => setSavedSections(p => ({ ...p, [section]: false })), 3000);
  };

  /* ── Load settings from Firestore once on mount ── */
  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "userSettings", currentUser.uid));
        if (snap.exists()) {
          const d = snap.data();
          if (d.businessInfo) {
            setCompanyName(d.businessInfo.companyName || "StockEase Inc.");
            setAddress(d.businessInfo.address || "");
            setPhone(d.businessInfo.phone || "");
            setEmail(d.businessInfo.email || "");
            setTaxId(d.businessInfo.taxId || "");
            setVatRate(d.businessInfo.vatRate || "18");
            setCurrency(d.businessInfo.currency || "INR");
            setReceiptFooter(d.businessInfo.receiptFooter || "Thank you for your business!");
          }
          if (d.preferences) {
            setLowStockAlerts(d.preferences.lowStockAlerts ?? true);
            setEmailNotifications(d.preferences.emailNotifications ?? true);
            setAutoBackup(d.preferences.autoBackup ?? true);
            setLowStockThreshold(d.preferences.lowStockThreshold || "10");
          }
          if (d.businessHours) setBusinessHours(d.businessHours);
          if (d.cleanup) {
            setAutoCleanup(d.cleanup.autoCleanup ?? true);
            setCleanupDays(d.cleanup.cleanupDays || "30");
          }
          if (d.database) {
            setBackupFrequency(d.database.backupFrequency || "daily");
            setDataRetention(d.database.dataRetention || "365");
          }
        }
      } catch (err) { console.error("Load settings error:", err); }
    };
    load();
  }, [currentUser]);


  /* ── onSnapshot live listeners for inventory + sales ── */
  useEffect(() => {
    if (!currentUser) return;

    let invData: any[] = [];
    let salesData: any[] = [];
    let recentData: any[] = [];

    const derive = () => {
      const threshold = parseInt(thresholdRef.current) || 10;
      const today = new Date(); today.setHours(0, 0, 0, 0);

      const todaySales = salesData.filter(s => {
        if (!s.date) return false;
        const d = s.date?.toDate ? s.date.toDate() : new Date(s.date);
        return d >= today;
      });

      const prodSales: Record<string, number> = {};
      salesData.forEach(s => {
        if (s.items && Array.isArray(s.items)) {
          s.items.forEach((i: any) => {
            if (i.name) prodSales[i.name] = (prodSales[i.name] || 0) + (i.quantity || 0);
          });
        }
      });
      const top = Object.keys(prodSales).length > 0
        ? Object.keys(prodSales).reduce((a, b) => prodSales[a] > prodSales[b] ? a : b)
        : "N/A";

      const totalRevenue = salesData.reduce((sum, s) => sum + (parseFloat(s.total) || 0), 0);

      setLiveStats({
        totalProducts: invData.length,
        lowStockItems: invData.filter(i => i.quantity <= threshold).length,
        totalSales: salesData.length,
        todaySales: todaySales.length,
        totalRevenue,
        topSellingProduct: top,
        recentSales: recentData,
      });

      const total = invData.length + salesData.length;
      setDbStats({
        records: total,
        storage: `${(total * 2.4).toFixed(1)} KB`,
        transactions: salesData.length,
      });

      setLastUpdated(new Date());
      setIsLive(true);
    };

    // Inventory listener
    const unsubInv = onSnapshot(collection(db, "inventory"), snap => {
      invData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      derive();
    }, () => setIsLive(false));

    // Sales listener
    const unsubSales = onSnapshot(collection(db, "sales"), snap => {
      salesData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      derive();
    }, () => setIsLive(false));

    // Recent 5 sales listener
    const recentQ = query(collection(db, "sales"), orderBy("date", "desc"), limit(5));
    const unsubRecent = onSnapshot(recentQ, snap => {
      recentData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      derive();
    }, () => {});

    // Backup history listener
    const backupQ = query(collection(db, "backups"), orderBy("timestamp", "desc"), limit(5));
    const unsubBackup = onSnapshot(backupQ, snap => {
      setBackupHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, () => {});

    return () => {
      unsubInv();
      unsubSales();
      unsubRecent();
      unsubBackup();
    };
  }, [currentUser]);

  /* ── Firestore upsert helper ── */
  const saveDoc = useCallback(async (field: string, data: any) => {
    if (!currentUser) return;
    const ref = doc(db, "userSettings", currentUser.uid);
    const snap = await getDoc(ref);
    const payload = { [field]: data, updatedAt: Timestamp.now() };
    if (snap.exists()) await updateDoc(ref, payload);
    else await setDoc(ref, { ...payload, createdAt: Timestamp.now() });
  }, [currentUser]);

  /* ── Auto-save a toggle preference immediately ── */
  const autoSavePref = useCallback(async (field: string, value: any) => {
    setSavingToggle(field);
    try {
      const snap = await getDoc(doc(db, "userSettings", currentUser!.uid));
      const existing = snap.exists() ? (snap.data().preferences || {}) : {};
      await saveDoc("preferences", { ...existing, [field]: value });
    } catch { toast({ title: "Could not save preference", variant: "destructive" }); }
    finally { setSavingToggle(null); }
  }, [currentUser, saveDoc, toast]);

  /* ── Save handlers ── */
  const handleSaveGeneral = async () => {
    setIsLoading(true);
    try {
      await saveDoc("businessInfo", { companyName, address, phone, email, taxId, vatRate, currency, receiptFooter });
      markSaved("general");
      toast({ title: "Business settings saved", description: `Updated at ${new Date().toLocaleTimeString()}` });
    } catch { toast({ title: "Error saving", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  const handleSaveInventory = async () => {
    setIsLoading(true);
    try {
      await saveDoc("preferences", { lowStockAlerts, emailNotifications, autoBackup, lowStockThreshold });
      markSaved("inventory");
      toast({ title: "Inventory preferences saved", description: `Low stock threshold set to ${lowStockThreshold} units` });
    } catch { toast({ title: "Error saving", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  const handleSaveHours = async () => {
    setIsLoading(true);
    try {
      await saveDoc("businessHours", businessHours);
      markSaved("hours");
      toast({ title: "Business hours saved" });
    } catch { toast({ title: "Error saving", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  const handleSaveDatabase = async () => {
    setIsLoading(true);
    try {
      await saveDoc("database", { backupFrequency, dataRetention });
      await saveDoc("cleanup", { autoCleanup, cleanupDays });
      markSaved("database");
      toast({ title: "Database settings saved" });
    } catch { toast({ title: "Error saving", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  /* ── Backup Now ── */
  const handleBackupNow = async () => {
    if (!currentUser) return;
    setIsBackupInProgress(true);
    try {
      const backupId = `backup_${Date.now()}`;
      await setDoc(doc(db, "backups", backupId), {
        userId: currentUser.uid,
        timestamp: Timestamp.now(),
        status: "completed",
        size: `${(dbStats.records * 2.4 / 1024).toFixed(2)} MB`,
        type: "manual",
        records: dbStats.records,
        transactions: dbStats.transactions,
      });
      toast({ title: "✅ Backup complete", description: `${dbStats.records} records backed up successfully.` });
    } catch {
      toast({ title: "Backup failed", variant: "destructive" });
    } finally {
      setIsBackupInProgress(false);
    }
  };

  /* ── Export full data dump ── */
  const handleExportData = async () => {
    if (!currentUser) return;
    setIsExportInProgress(true);
    try {
      // Fetch current live data for export
      const [invSnap, salesSnap, supSnap] = await Promise.all([
        new Promise<any[]>(res => {
          const u = onSnapshot(collection(db, "inventory"), s => { res(s.docs.map(d => ({ id: d.id, ...d.data() }))); u(); });
        }),
        new Promise<any[]>(res => {
          const u = onSnapshot(collection(db, "sales"), s => { res(s.docs.map(d => ({ id: d.id, ...d.data() }))); u(); });
        }),
        new Promise<any[]>(res => {
          const u = onSnapshot(collection(db, "suppliers"), s => { res(s.docs.map(d => ({ id: d.id, ...d.data() }))); u(); });
        }),
      ]);

      const exportPayload = {
        exportedAt: new Date().toISOString(),
        exportedBy: currentUser.email,
        company: companyName,
        currency,
        summary: {
          totalInventoryItems: invSnap.length,
          totalSalesTransactions: salesSnap.length,
          totalSuppliers: supSnap.length,
          totalRevenue: liveStats.totalRevenue,
        },
        inventory: invSnap,
        sales: salesSnap,
        suppliers: supSnap,
      };

      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stockease-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "✅ Export complete",
        description: `${invSnap.length} products, ${salesSnap.length} sales, ${supSnap.length} suppliers exported.`
      });
    } catch {
      toast({ title: "Export failed", variant: "destructive" });
    } finally {
      setIsExportInProgress(false);
    }
  };

  const updateBusinessHours = (day: string, field: string, value: any) =>
    setBusinessHours(prev => ({ ...prev, [day]: { ...prev[day as keyof typeof prev], [field]: value } }));

  /* ── Render ── */
  return (
    <AdminRoute>
      <DashboardLayout>
        <div className="space-y-6 p-1">

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System Settings</h2>
              <div className="flex items-center gap-2">
                <p className="text-sm text-slate-500">Configure your inventory and sales system.</p>
                {lastUpdated && (
                  <span className="text-[10px] text-slate-400 font-medium">
                    · Stats updated {lastUpdated.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <OutlineBtn onClick={handleExportData} disabled={isExportInProgress}>
                {isExportInProgress
                  ? <span className="animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />
                  : <Download size={14} />}
                {isExportInProgress ? "Exporting…" : "Export Data"}
              </OutlineBtn>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit flex-wrap">
            {TAB_LABELS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === t.id ? "bg-white text-[#006194] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                <t.icon size={12} /> {t.label}
                {t.id === "system" && isLive && (
                  <span className="ml-0.5 inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                )}
              </button>
            ))}
          </div>

          {/* ── BUSINESS TAB ─────────────────────────────────────────────── */}
          {activeTab === "general" && (
            <SectionCard
              title="Business Information"
              desc="Update your company details that appear on receipts and reports"
              footer={<SaveBtn onClick={handleSaveGeneral} disabled={isLoading} saved={savedSections["general"]} />}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <FL id="s-company" label="Company Name" />
                  <input id="s-company" className={inp} value={companyName} onChange={e => setCompanyName(e.target.value)} />
                </div>
                <div>
                  <FL id="s-address" label="Address" />
                  <input id="s-address" className={inp} value={address} onChange={e => setAddress(e.target.value)} />
                </div>
                <div>
                  <FL id="s-phone" label="Phone Number" />
                  <input id="s-phone" className={inp} value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
                <div>
                  <FL id="s-email" label="Business Email" />
                  <input id="s-email" type="email" className={inp} value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div>
                  <FL id="s-tax" label="Tax / GST ID" />
                  <input id="s-tax" className={inp} value={taxId} onChange={e => setTaxId(e.target.value)} />
                </div>
                <div>
                  <FL id="s-currency" label="Default Currency" />
                  <select id="s-currency" className={inp} value={currency} onChange={e => setCurrency(e.target.value)}>
                    <option value="INR">INR (₹) — Indian Rupee</option>
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <div className="max-w-xs">
                  <FL id="s-vat" label="Default GST / Tax Rate (%)" hint="Applied automatically to new sales" />
                  <input id="s-vat" type="number" min="0" max="100" className={inp} value={vatRate} onChange={e => setVatRate(e.target.value)} />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <FL id="s-footer" label="Receipt Footer Message" hint="Appears at the bottom of every receipt" />
                <Textarea id="s-footer" className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm resize-none" rows={3} value={receiptFooter} onChange={e => setReceiptFooter(e.target.value)} />
              </div>
            </SectionCard>
          )}

          {/* ── INVENTORY TAB ──────────────────────────────────────────────── */}
          {activeTab === "inventory" && (
            <SectionCard
              title="Inventory & Notifications"
              desc="Configure stock alert thresholds and notification preferences"
              footer={<SaveBtn onClick={handleSaveInventory} disabled={isLoading} saved={savedSections["inventory"]} label="Save Preferences" />}
            >
              <div>
                <FL id="s-threshold" label="Low Stock Alert Threshold" hint="Items with qty ≤ this value will appear in Stock Alerts" />
                <div className="flex items-center gap-3 max-w-xs">
                  <input id="s-threshold" type="number" min="1" max="1000" className={inp} value={lowStockThreshold} onChange={e => setLowStockThreshold(e.target.value)} />
                  <div className="flex-shrink-0 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                    <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Current alerts</p>
                    <p className="text-lg font-extrabold text-amber-700">{liveStats.lowStockItems}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 mt-2">Currently <span className="font-bold text-amber-600">{liveStats.lowStockItems}</span> of <span className="font-bold text-slate-700">{liveStats.totalProducts}</span> products are at or below this threshold.</p>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notification Settings</p>
                <SwitchRow
                  id="s-low-alerts"
                  label="Low Stock Alerts"
                  hint="Show in-app alerts when items fall below threshold"
                  checked={lowStockAlerts}
                  saving={savingToggle === "lowStockAlerts"}
                  onCheckedChange={v => { setLowStockAlerts(v); autoSavePref("lowStockAlerts", v); }}
                />
                <SwitchRow
                  id="s-email-notif"
                  label="Email Notifications"
                  hint="Receive email alerts for low stock and critical events"
                  checked={emailNotifications}
                  saving={savingToggle === "emailNotifications"}
                  onCheckedChange={v => { setEmailNotifications(v); autoSavePref("emailNotifications", v); }}
                />
                <SwitchRow
                  id="s-auto-backup"
                  label="Automatic Backup"
                  hint="Automatically backup your data per the schedule in Database settings"
                  checked={autoBackup}
                  saving={savingToggle === "autoBackup"}
                  onCheckedChange={v => { setAutoBackup(v); autoSavePref("autoBackup", v); }}
                />
              </div>
            </SectionCard>
          )}

          {/* ── BUSINESS HOURS TAB ─────────────────────────────────────────── */}
          {activeTab === "hours" && (
            <SectionCard
              title="Business Hours"
              desc="Set your operating hours for reports and analytics"
              footer={<SaveBtn onClick={handleSaveHours} disabled={isLoading} saved={savedSections["hours"]} label="Save Hours" />}
            >
              <div className="space-y-2">
                {Object.entries(businessHours).map(([day, hours]) => (
                  <div key={day} className="flex flex-wrap items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors">
                    <span className="w-24 text-sm font-semibold text-slate-700 capitalize">{day}</span>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={!hours.closed}
                        onCheckedChange={v => updateBusinessHours(day, "closed", !v)}
                      />
                      <span className={`text-xs font-bold ${hours.closed ? "text-slate-400" : "text-emerald-600"}`}>
                        {hours.closed ? "Closed" : "Open"}
                      </span>
                    </div>
                    {!hours.closed && (
                      <div className="flex items-center gap-2 ml-auto">
                        <input type="time" value={hours.open}
                          onChange={e => updateBusinessHours(day, "open", e.target.value)}
                          className="px-2 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194]" />
                        <span className="text-xs text-slate-400 font-semibold">to</span>
                        <input type="time" value={hours.close}
                          onChange={e => updateBusinessHours(day, "close", e.target.value)}
                          className="px-2 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {/* ── LIVE STATS TAB ──────────────────────────────────────────────── */}
          {activeTab === "system" && (
            <div className="space-y-5">
              <SectionCard
                title="Live Database Statistics"
                desc="Real-time counts updated automatically as data changes"
                badge={<LiveBadge live={isLive} />}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatMini icon={Package} label="Products" value={liveStats.totalProducts} color="text-[#006194]" pulse={isLive} />
                  <StatMini icon={TrendingDown} label="Low Stock" value={liveStats.lowStockItems} color="text-amber-500" pulse={isLive} />
                  <StatMini icon={TrendingUp} label="Total Sales" value={liveStats.totalSales} color="text-emerald-600" pulse={isLive} />
                  <StatMini icon={Activity} label="Today's Sales" value={liveStats.todaySales} color="text-violet-600" pulse={isLive} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div className="bg-[#006194]/5 border border-[#006194]/10 rounded-xl p-4">
                    <p className="text-[10px] font-bold text-[#006194]/60 uppercase tracking-wider mb-1">Total Revenue</p>
                    <p className="text-2xl font-extrabold text-[#006194]">
                      {currency === "INR" ? "₹" : currency === "USD" ? "$" : currency === "EUR" ? "€" : "£"}
                      {liveStats.totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Top Selling Product</p>
                    <p className="text-sm font-extrabold text-slate-900 truncate">{liveStats.topSellingProduct}</p>
                  </div>
                </div>

                {liveStats.recentSales.length > 0 && (
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Recent Sales</p>
                    <div className="space-y-2">
                      {liveStats.recentSales.map((sale: any, i: number) => {
                        const d = sale.date?.toDate ? sale.date.toDate() : null;
                        return (
                          <div key={sale.id || i} className="flex items-center justify-between px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-[#006194]/20 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-7 h-7 rounded-full bg-[#006194]/10 flex items-center justify-center flex-shrink-0">
                                <Receipt className="h-3.5 w-3.5 text-[#006194]" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">
                                  {sale.customerName || `Sale #${(sale.id || "").substring(0, 6)}`}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {d ? d.toLocaleDateString() + " · " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "N/A"}
                                </p>
                              </div>
                            </div>
                            <p className="text-sm font-extrabold text-[#006194] tabular-nums">
                              {currency === "INR" ? "₹" : "$"}{parseFloat(sale.total || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </SectionCard>
            </div>
          )}

          {/* ── DATABASE TAB ─────────────────────────────────────────────────── */}
          {activeTab === "database" && (
            <div className="space-y-5">
              {/* Config card */}
              <SectionCard
                title="Database Management"
                desc="Configure data backup, cleanup, and retention policies"
                footer={<SaveBtn onClick={handleSaveDatabase} disabled={isLoading} saved={savedSections["database"]} label="Save Database Settings" />}
              >
                <div>
                  <FL id="s-backup-freq" label="Automatic Backup Frequency" />
                  <select id="s-backup-freq" value={backupFrequency} onChange={e => setBackupFrequency(e.target.value)}
                    className="w-full max-w-sm px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all">
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <SwitchRow
                    id="s-cleanup"
                    label="Auto Cleanup Old Data"
                    hint="Automatically remove old transaction logs beyond the retention period"
                    checked={autoCleanup}
                    onCheckedChange={setAutoCleanup}
                  />
                  {autoCleanup && (
                    <div className="mt-3 pl-1">
                      <FL id="s-cleanup-days" label="Cleanup after (days)" />
                      <input id="s-cleanup-days" type="number" min="7" max="365" className={`${inp} max-w-xs`}
                        value={cleanupDays} onChange={e => setCleanupDays(e.target.value)} />
                    </div>
                  )}
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <FL id="s-retention" label="Data Retention Period (days)" hint="How long to keep detailed transaction history" />
                  <input id="s-retention" type="number" min="30" className={`${inp} max-w-xs`}
                    value={dataRetention} onChange={e => setDataRetention(e.target.value)} />
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Manual Backup</p>
                  <p className="text-xs text-slate-500 mb-3">Creates a timestamped backup record in your database right now.</p>
                  <OutlineBtn onClick={handleBackupNow} disabled={isBackupInProgress}>
                    {isBackupInProgress
                      ? <span className="animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />
                      : <Cloud size={14} />}
                    {isBackupInProgress ? "Backing up…" : "Backup Now"}
                  </OutlineBtn>
                </div>
              </SectionCard>

              {/* Stats card */}
              <SectionCard
                title="Database Statistics"
                desc="Real-time usage and performance — updates automatically"
                badge={<LiveBadge live={isLive} />}
              >
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <StatMini icon={Database} label="Total Records" value={dbStats.records.toLocaleString()} color="text-[#006194]" pulse={isLive} />
                  <StatMini icon={Cloud} label="Est. Storage" value={dbStats.storage} color="text-emerald-600" pulse={isLive} />
                  <StatMini icon={Receipt} label="Transactions" value={dbStats.transactions.toLocaleString()} color="text-violet-600" pulse={isLive} />
                </div>
              </SectionCard>

              {/* Backup history */}
              {backupHistory.length > 0 && (
                <SectionCard title="Backup History" desc="Last 5 manual backup records">
                  <div className="space-y-2">
                    {backupHistory.map((b: any) => {
                      const d = b.timestamp?.toDate ? b.timestamp.toDate() : null;
                      return (
                        <div key={b.id} className="flex items-center justify-between px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800 capitalize">{b.type || "manual"} backup</p>
                              <p className="text-[10px] text-slate-400">
                                {d ? d.toLocaleDateString() + " " + d.toLocaleTimeString() : "N/A"}
                                {b.records != null && ` · ${b.records} records`}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {b.status || "completed"}
                            </span>
                            <p className="text-[10px] text-slate-400 mt-0.5">{b.size}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              )}
            </div>
          )}
        </div>
      </DashboardLayout>
    </AdminRoute>
  );
};

export default Settings;
