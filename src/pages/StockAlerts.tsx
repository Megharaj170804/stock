import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/components/ui/use-toast";
import { InventoryItem, formatToRupees } from "@/types/inventory";
import { AlertTriangle, Search, Package, ShoppingCart, RefreshCw } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

const StockAlerts = () => {
  const [allItems, setAllItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "inventory"), orderBy("updatedAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items: InventoryItem[] = snap.docs.map((doc) => {
          const d = doc.data();
          return {
            id: doc.id,
            name: d.name || "",
            description: d.description || "",
            price: d.price || 0,
            quantity: d.quantity || 0,
            imageUrl: d.imageUrl || "",
            sku: d.sku || "",
            category: d.category || "Uncategorized",
            costPrice: d.costPrice || 0,
            reorderLevel: d.reorderLevel || 10,
            createdAt: d.createdAt?.toDate() || new Date(),
            updatedAt: d.updatedAt?.toDate() || new Date(),
          } as InventoryItem;
        });
        setAllItems(items);
        setLastUpdated(new Date());
        setIsLoading(false);
      },
      (error) => {
        console.error("StockAlerts error:", error);
        toast({ title: "Error", description: "Failed to load inventory data.", variant: "destructive" });
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [toast]);

  const alertItems = allItems.filter((i) => i.quantity === 0 || (i.quantity > 0 && i.quantity <= i.reorderLevel));
  const outOfStockItems = alertItems.filter((i) => i.quantity === 0);
  const lowStockItems = alertItems.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel);
  const filteredAlerts = alertItems.filter(
    (i) =>
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAlertPriority = (item: InventoryItem) => {
    if (item.quantity === 0) return "Critical";
    if (item.quantity <= Math.ceil(item.reorderLevel * 0.5)) return "High";
    if (item.quantity <= item.reorderLevel) return "Medium";
    return "Low";
  };

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const PriorityBadge = ({ priority }: { priority: string }) => {
    const map: Record<string, string> = {
      Critical: "bg-red-50 text-red-700 border-red-100",
      High: "bg-orange-50 text-orange-700 border-orange-100",
      Medium: "bg-amber-50 text-amber-700 border-amber-100",
      Low: "bg-blue-50 text-blue-600 border-blue-100",
    };
    return (
      <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full border ${map[priority] ?? "bg-slate-50 text-slate-500 border-slate-100"}`}>
        {priority}
      </span>
    );
  };

  const StatusBadge = ({ item }: { item: InventoryItem }) => {
    if (item.quantity === 0)
      return <span className="inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-50 text-red-700 border border-red-100">Out of Stock</span>;
    return <span className="inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-100">Low Stock</span>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Stock Alerts</h2>
            <p className="text-sm text-slate-500">
              Monitor low stock and out-of-stock items in real-time.
              {lastUpdated && <span className="ml-2 text-slate-400">Updated {lastUpdated.toLocaleTimeString()}</span>}
            </p>
          </div>
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-500 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Stat Chips */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-red-50 border border-red-100 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Out of Stock</p>
              <p className="text-xl font-extrabold text-red-700">{outOfStockItems.length}</p>
              <p className="text-[10px] text-red-500">Immediate action required</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-amber-50 border border-amber-100 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
              <Package className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Low Stock</p>
              <p className="text-xl font-extrabold text-amber-700">{lowStockItems.length}</p>
              <p className="text-[10px] text-amber-500">Below reorder level</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-[#006194]/5 border border-[#006194]/10 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-[#006194]/10 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4 text-[#006194]" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#006194]/60 uppercase tracking-wider">Total Alerts</p>
              <p className="text-xl font-extrabold text-[#006194]">{alertItems.length}</p>
              <p className="text-[10px] text-[#006194]/50">Items needing attention</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              placeholder="Search by name, SKU, or category…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
            />
          </div>
          <p className="text-xs text-slate-400 whitespace-nowrap">
            <span className="font-bold text-slate-600">{filteredAlerts.length}</span> of {alertItems.length} alerts
          </p>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {/* Table Header — Desktop only */}
          <div className="hidden md:grid grid-cols-9 gap-2 px-5 py-3 border-b border-slate-100 bg-slate-50">
            {["Item Name", "SKU", "Category", "Current Stock", "Reorder Level", "Status", "Priority", "Unit Price", "Stock Value"].map((h, i) => (
              <p key={i} className={`text-[10px] font-bold text-slate-400 uppercase tracking-wider ${i >= 3 && i <= 4 ? "text-right" : i >= 7 ? "text-right" : ""}`}>{h}</p>
            ))}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-16 gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#006194]" />
              <span className="text-sm text-slate-400">Loading stock alerts…</span>
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Package className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">{searchTerm ? "No matching alerts" : "No stock alerts"}</p>
              <p className="text-xs mt-1">{searchTerm ? "Try adjusting your search." : "All items are adequately stocked."}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredAlerts.map((item) => {
                const priority = getAlertPriority(item);
                const isOut = item.quantity === 0;
                return (
                  <div key={item.id}>
                    {/* ── Desktop row ── */}
                    <div className={`hidden md:grid grid-cols-9 gap-2 px-5 py-3.5 items-center transition-colors ${isOut ? "bg-red-50/40 hover:bg-red-50/60" : "hover:bg-slate-50/60"}`}>
                      <p className="font-semibold text-sm text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs font-mono text-slate-400 uppercase">{item.sku}</p>
                      <p className="text-xs text-slate-500 truncate">{item.category}</p>
                      <div className="flex justify-end"><span className={`text-sm font-bold tabular-nums ${isOut ? "text-red-600" : "text-amber-600"}`}>{item.quantity}</span></div>
                      <p className="text-xs text-slate-500 text-right">{item.reorderLevel}</p>
                      <div><StatusBadge item={item} /></div>
                      <div><PriorityBadge priority={priority} /></div>
                      <p className="text-sm font-semibold text-slate-900 text-right tabular-nums">{formatToRupees(item.price)}</p>
                      <p className="text-sm font-semibold text-slate-900 text-right tabular-nums">{formatToRupees(item.quantity * item.price)}</p>
                    </div>

                    {/* ── Mobile card ── */}
                    <div className={`md:hidden px-4 py-3.5 transition-colors ${isOut ? "bg-red-50/40" : ""}`}>
                      <div className="flex items-start justify-between mb-2.5">
                        <div className="flex-1 min-w-0 pr-3">
                          <p className="font-semibold text-sm text-slate-900 truncate">{item.name}</p>
                          <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">{item.sku} · {item.category}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                          <StatusBadge item={item} />
                          <PriorityBadge priority={priority} />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Stock</p>
                          <p className={`text-sm font-extrabold ${isOut ? "text-red-600" : "text-amber-600"}`}>{item.quantity}</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Reorder</p>
                          <p className="text-sm font-bold text-slate-700">{item.reorderLevel}</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Value</p>
                          <p className="text-xs font-bold text-[#006194]">{formatToRupees(item.quantity * item.price)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions callout */}
        {alertItems.length > 0 && (
          <div className="bg-[#006194]/5 border border-[#006194]/10 rounded-xl p-5">
            <h3 className="text-sm font-bold text-[#006194] mb-3">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600">
              <p className="flex items-start gap-2"><span className="text-[#006194] font-bold mt-0.5">•</span>Review out-of-stock items immediately to avoid lost sales</p>
              <p className="flex items-start gap-2"><span className="text-[#006194] font-bold mt-0.5">•</span>Consider placing orders for low-stock items</p>
              <p className="flex items-start gap-2"><span className="text-[#006194] font-bold mt-0.5">•</span>Update reorder levels if needed to optimize inventory</p>
              <p className="flex items-start gap-2"><span className="text-[#006194] font-bold mt-0.5">•</span>Check with suppliers for availability and lead times</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StockAlerts;
