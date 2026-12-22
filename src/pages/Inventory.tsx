
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { InventoryItem, formatToRupees } from "@/types/inventory";
import { Package, Plus, Search, Edit2, AlertTriangle, Trash2, Lock, Download, Upload, Filter } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, updateDoc, deleteDoc, doc, Timestamp, query, orderBy, onSnapshot } from "firebase/firestore";
import { logActivity } from "@/services/activityLogService";

/* ── shared primitives (OUTSIDE the component to avoid re-creation) ── */
const FormField = ({ id, label, children }: { id?: string; label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
    {children}
  </div>
);

const inputCls =
  "w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all";

const categories = [
  "Edible Cooking Oils (Wholesale B2B)", "Industrial and Lubricating Oils", "Specialty and Cold-Pressed Oils",
];

/**
 * ItemDialogForm — MOVED OUTSIDE Inventory component to prevent
 * re-mounting on every keystroke (which was causing focus loss).
 */
const ItemDialogForm = ({
  data, onChange, onSave, label,
}: {
  data: Partial<InventoryItem>;
  onChange: (v: Partial<InventoryItem>) => void;
  onSave: () => void;
  label: string;
}) => (
  <>
    <div className="grid gap-4 py-2">
      <div className="grid grid-cols-2 gap-4">
        <FormField id="d-name" label="Name">
          <input id="d-name" className={inputCls} value={data.name || ""} onChange={(e) => onChange({ ...data, name: e.target.value })} />
        </FormField>
        <FormField id="d-sku" label="SKU">
          <input id="d-sku" className={inputCls} value={data.sku || ""} onChange={(e) => onChange({ ...data, sku: e.target.value })} />
        </FormField>
      </div>
      <FormField label="Category">
        <Select value={data.category} onValueChange={(v) => onChange({ ...data, category: v })}>
          <SelectTrigger className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194]">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField id="d-price" label="Sale Price (₹)">
          <input id="d-price" type="number" className={inputCls} value={data.price || 0} onChange={(e) => onChange({ ...data, price: parseFloat(e.target.value) })} />
        </FormField>
        <FormField id="d-cost" label="Cost Price (₹)">
          <input id="d-cost" type="number" className={inputCls} value={data.costPrice || 0} onChange={(e) => onChange({ ...data, costPrice: parseFloat(e.target.value) })} />
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <FormField id="d-qty" label="Quantity">
          <input id="d-qty" type="number" className={inputCls} value={data.quantity || 0} onChange={(e) => onChange({ ...data, quantity: parseInt(e.target.value) })} />
        </FormField>
        <FormField id="d-reorder" label="Reorder Level">
          <input id="d-reorder" type="number" className={inputCls} value={data.reorderLevel || 0} onChange={(e) => onChange({ ...data, reorderLevel: parseInt(e.target.value) })} />
        </FormField>
      </div>
      <FormField id="d-desc" label="Description">
        <textarea id="d-desc" rows={2} className={`${inputCls} resize-none`} value={data.description || ""} onChange={(e) => onChange({ ...data, description: e.target.value })} />
      </FormField>
    </div>
    <DialogFooter className="mt-2">
      <button onClick={onSave} className="px-5 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg transition-all shadow-sm">{label}</button>
    </DialogFooter>
  </>
);

const Inventory = () => {
  const { userData } = useAuth();
  const isAdmin = userData?.role === "admin";
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: "", sku: "", category: "", price: 0, costPrice: 0, quantity: 0, reorderLevel: 5, description: "",
  });
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const { toast } = useToast();

  /* ── CSV Export (all roles) ── */
  const handleExportCSV = () => {
    if (items.length === 0) { toast({ title: "No Data", description: "No items to export.", variant: "destructive" }); return; }
    const headers = ["Name", "SKU", "Category", "Sale Price", "Cost Price", "Quantity", "Reorder Level", "Description"];
    const rows = items.map((i) => [
      `"${i.name}"`, i.sku, `"${i.category}"`, i.price, i.costPrice, i.quantity, i.reorderLevel, `"${i.description || ""}"`
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stockease-inventory-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${items.length} items saved as CSV.` });
  };

  /* ── CSV Import (admin only) ── */
  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        const lines = text.split("\n").filter((l) => l.trim());
        if (lines.length < 2) { toast({ title: "Error", description: "CSV file is empty or has no data rows.", variant: "destructive" }); return; }
        const headerLine = lines[0].toLowerCase();
        const hasHeaders = headerLine.includes("name") || headerLine.includes("sku");
        const dataLines = hasHeaders ? lines.slice(1) : lines;
        let imported = 0;
        for (const line of dataLines) {
          const cols: string[] = [];
          let cur = "", inQ = false;
          for (const ch of line.replace(/\r/g, "")) { if (ch === '"') inQ = !inQ; else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ""; } else cur += ch; }
          cols.push(cur.trim());
          if (cols.length < 3) continue;
          const t = Timestamp.now();
          await addDoc(collection(db, "inventory"), {
            name: cols[0] || "Unnamed", sku: cols[1] || "", category: cols[2] || "Uncategorized",
            price: parseFloat(cols[3]) || 0, costPrice: parseFloat(cols[4]) || 0,
            quantity: parseInt(cols[5]) || 0, reorderLevel: parseInt(cols[6]) || 5,
            description: cols[7] || "", createdAt: t, updatedAt: t,
          });
          imported++;
        }
        logActivity({ action: "product_added", userEmail: userData?.email || "", userRole: "admin", targetName: `Bulk import (${imported} items)` });
        toast({ title: "Import Complete", description: `${imported} items imported successfully.` });
        setImportDialogOpen(false);
      } catch {
        toast({ title: "Import Failed", description: "Error parsing CSV file.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  useEffect(() => {
    const q = query(collection(db, "inventory"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, ...data, createdAt: data.createdAt?.toDate() || new Date(), updatedAt: data.updatedAt?.toDate() || new Date() } as InventoryItem;
      }));
      setIsLoading(false);
    }, (err) => {
      console.error(err);
      toast({ title: "Error", description: "Failed to load inventory items.", variant: "destructive" });
      setIsLoading(false);
    });
    return () => unsub();
  }, [toast]);

  const handleAddItem = async () => {
    try {
      const t = Timestamp.now();
      await addDoc(collection(db, "inventory"), {
        ...newItem, price: Number(newItem.price), costPrice: Number(newItem.costPrice),
        quantity: Number(newItem.quantity), reorderLevel: Number(newItem.reorderLevel),
        createdAt: t, updatedAt: t,
      });
      logActivity({ action: "product_added", userEmail: userData?.email || "", userRole: userData?.role || "employee", targetName: newItem.name || "" });
      setNewItem({ name: "", sku: "", category: "", price: 0, costPrice: 0, quantity: 0, reorderLevel: 5, description: "" });
      setAddDialogOpen(false);
      toast({ title: "Item Added", description: "Inventory item added successfully." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to add inventory item.", variant: "destructive" });
    }
  };

  const handleEditItem = async () => {
    if (!editItem) return;
    try {
      await updateDoc(doc(db, "inventory", editItem.id), {
        name: editItem.name, sku: editItem.sku, category: editItem.category,
        price: Number(editItem.price), costPrice: Number(editItem.costPrice),
        quantity: Number(editItem.quantity), reorderLevel: Number(editItem.reorderLevel),
        description: editItem.description, updatedAt: Timestamp.now(),
      });
      logActivity({ action: "product_edited", userEmail: userData?.email || "", userRole: userData?.role || "employee", targetName: editItem.name });
      setEditDialogOpen(false);
      toast({ title: "Item Updated", description: "Inventory item updated successfully." });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update inventory item.", variant: "destructive" });
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteTarget) return;
    try {
      await deleteDoc(doc(db, "inventory", deleteTarget.id));
      logActivity({ action: "product_deleted", userEmail: userData?.email || "", userRole: userData?.role || "admin", targetName: deleteTarget.name });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
      toast({ title: "Item Deleted", description: "Inventory item deleted successfully." });
    } catch {
      toast({ title: "Error", description: "Failed to delete inventory item.", variant: "destructive" });
    }
  };

  const openEditDialog = (item: InventoryItem) => { setEditItem({ ...item }); setEditDialogOpen(true); };
  const openDeleteDialog = (item: InventoryItem) => { setDeleteTarget(item); setDeleteDialogOpen(true); };

  const filteredItems = items.filter(
    (i) => (categoryFilter === "all" || i.category === categoryFilter) &&
           (i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            i.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
            i.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const uniqueCategories = [...new Set(items.map((i) => i.category).filter(Boolean))];

  const lowStockCount = items.filter((i) => i.quantity <= i.reorderLevel).length;
  const totalValue = items.reduce((s, i) => s + i.price * i.quantity, 0);

  const getMargin = (price: number, cost: number) => {
    if (!cost || cost <= 0) return 0;
    return ((price - cost) / cost) * 100;
  };

  /* ── Table header columns (admin gets extra "Profit" column) ── */
  const headers = isAdmin
    ? ["Name", "SKU", "Category", "Sale Price", "Profit", "Qty", "Stock Value", ""]
    : ["Name", "SKU", "Category", "Sale Price", "Qty", "Stock Value", ""];
  const gridCols = isAdmin ? "grid-cols-8" : "grid-cols-7";

  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Inventory Management</h2>
          <p className="text-sm text-slate-500">Manage your product catalogue, pricing, and stock levels.</p>
        </div>

        {/* Summary Chips */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-7 h-7 rounded-lg bg-[#006194]/10 flex items-center justify-center"><Package className="h-3.5 w-3.5 text-[#006194]" /></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total SKUs</p>
              <p className="text-sm font-extrabold text-slate-900">{items.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center"><span className="text-emerald-600 text-xs font-bold">₹</span></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Stock Value</p>
              <p className="text-sm font-extrabold text-slate-900">{formatToRupees(totalValue)}</p>
            </div>
          </div>
          {lowStockCount > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="h-3.5 w-3.5 text-red-500" /></div>
              <div>
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Low Stock</p>
                <p className="text-sm font-extrabold text-red-600">{lowStockCount} items</p>
              </div>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              placeholder="Search by name, SKU, or category…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
            />
          </div>
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap">
                <Plus className="h-4 w-4" /> Add Item
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-slate-900">Add New Inventory Item</DialogTitle>
                <DialogDescription className="text-sm text-slate-400">Enter the details for the new inventory item.</DialogDescription>
              </DialogHeader>
              <ItemDialogForm data={newItem} onChange={setNewItem} onSave={handleAddItem} label="Add Item" />
            </DialogContent>
          </Dialog>

          {/* Category filter */}
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-36 bg-white border-slate-200 text-sm">
              <Filter className="h-3.5 w-3.5 mr-1.5 text-slate-400" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {uniqueCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>

          {/* CSV Export (all roles) */}
          <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold text-slate-600 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all" title="Export CSV">
            <Download className="h-3.5 w-3.5" /> Export
          </button>

          {/* CSV Import (admin only) */}
          {isAdmin && (
            <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold text-[#006194] bg-[#006194]/5 border border-[#006194]/20 rounded-lg hover:bg-[#006194]/10 transition-all" title="Import CSV">
                  <Upload className="h-3.5 w-3.5" /> Import
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[460px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold text-slate-900">Import Inventory from CSV</DialogTitle>
                  <DialogDescription className="text-sm text-slate-400">Upload a CSV file with columns: Name, SKU, Category, Sale Price, Cost Price, Quantity, Reorder Level, Description</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-[#006194]/30 transition-colors">
                    <Upload className="h-8 w-8 mx-auto mb-3 text-slate-300" />
                    <p className="text-sm text-slate-500 mb-3">Choose a CSV file to import</p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg cursor-pointer transition-all">
                      <Upload className="h-3.5 w-3.5" /> Select File
                      <input type="file" accept=".csv" onChange={handleImportCSV} className="hidden" />
                    </label>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Expected CSV format</p>
                    <code className="text-[10px] text-slate-500 block leading-relaxed">Name,SKU,Category,Sale Price,Cost Price,Quantity,Reorder Level,Description</code>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className={`hidden md:grid ${gridCols} gap-2 px-5 py-3 border-b border-slate-100 bg-slate-50`}>
            {headers.map((h, i) => (
              <p key={i} className={`text-[10px] font-bold text-slate-400 uppercase tracking-wider ${
                h === "Sale Price" || h === "Qty" || h === "Stock Value" || h === "Profit" ? "text-right" : i === headers.length - 1 ? "text-right" : ""
              }`}>{h}</p>
            ))}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#006194]" />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Package className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">No items found</p>
              <p className="text-xs mt-1">Add your first inventory item to get started.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredItems.map((item) => {
                const isLow = item.quantity <= item.reorderLevel;
                const margin = getMargin(item.price, item.costPrice);
                return (
                  <div key={item.id}>
                    {/* Desktop row */}
                    <div className={`hidden md:grid ${gridCols} gap-2 px-5 py-3.5 items-center hover:bg-slate-50/60 transition-colors group`}>
                      <p className="font-semibold text-sm text-slate-900 truncate">{item.name}</p>
                      <p className="text-xs font-mono text-slate-400 uppercase">{item.sku}</p>
                      <p className="text-xs text-slate-500 truncate">{item.category}</p>
                      <p className="text-sm font-semibold text-slate-900 text-right">{formatToRupees(item.price)}</p>
                      {isAdmin && (
                        <div className="flex justify-end">
                          <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                            margin >= 20 ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            margin >= 10 ? "bg-amber-50 text-amber-700 border-amber-100" :
                            "bg-red-50 text-red-600 border-red-100"
                          }`}>
                            {margin.toFixed(1)}%
                          </span>
                        </div>
                      )}
                      <div className="flex justify-end">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-600 text-[10px] font-bold rounded-full border border-red-100">
                            <AlertTriangle className="h-2.5 w-2.5" />{item.quantity}
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-100">{item.quantity}</span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 text-right">{formatToRupees(item.price * item.quantity)}</p>
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditDialog(item)} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all" title="Edit item">
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {isAdmin ? (
                          <button onClick={() => openDeleteDialog(item)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all" title="Delete item">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <div className="p-1.5 text-slate-200 cursor-not-allowed" title="Admin only">
                            <Lock className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Mobile card */}
                    <div className="md:hidden px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0 pr-3">
                          <p className="font-semibold text-sm text-slate-900 truncate">{item.name}</p>
                          <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">{item.sku} · {item.category}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {isLow ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-600 text-[10px] font-bold rounded-full border border-red-100">
                              <AlertTriangle className="h-2.5 w-2.5" />Low
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-100">In Stock</span>
                          )}
                          <button onClick={() => openEditDialog(item)} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          {isAdmin && (
                            <button onClick={() => openDeleteDialog(item)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className={`grid ${isAdmin ? "grid-cols-4" : "grid-cols-3"} gap-2 mt-2`}>
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Price</p>
                          <p className="text-xs font-bold text-slate-900">{formatToRupees(item.price)}</p>
                        </div>
                        {isAdmin && (
                          <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Profit</p>
                            <p className={`text-xs font-bold ${margin >= 20 ? "text-emerald-600" : margin >= 10 ? "text-amber-600" : "text-red-600"}`}>{margin.toFixed(1)}%</p>
                          </div>
                        )}
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Qty</p>
                          <p className={`text-xs font-bold ${isLow ? "text-red-600" : "text-slate-900"}`}>{item.quantity}</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg px-2.5 py-2">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Value</p>
                          <p className="text-xs font-bold text-[#006194]">{formatToRupees(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {filteredItems.length > 0 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50">
              <p className="text-xs text-slate-400">
                Showing <span className="font-bold text-slate-600">{filteredItems.length}</span> of <span className="font-bold text-slate-600">{items.length}</span> items
              </p>
              <p className="text-xs text-slate-500">Total stock value: <span className="font-bold text-slate-900">{formatToRupees(totalValue)}</span></p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">Edit Inventory Item</DialogTitle>
            <DialogDescription className="text-sm text-slate-400">Update the details for this inventory item.</DialogDescription>
          </DialogHeader>
          {editItem && (
            <ItemDialogForm data={editItem} onChange={(v) => setEditItem(v as InventoryItem)} onSave={handleEditItem} label="Update Item" />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog (admin only) */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">Delete Product</DialogTitle>
            <DialogDescription className="text-sm text-slate-400">
              Are you sure you want to delete <span className="font-semibold text-slate-700">{deleteTarget?.name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <button onClick={() => setDeleteDialogOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
            <button onClick={handleDeleteItem} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-all">Delete</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Inventory;
