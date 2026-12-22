import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Building, Plus, Search, Eye, Edit, Trash2, Lock, Download, Package, Menu, Phone, Mail, MapPin } from "lucide-react";
import { db } from "@/lib/firebase";
import { collection, addDoc, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy, Timestamp } from "firebase/firestore";
import { InventoryItem } from "@/types/inventory";
import { useIsMobile, useSwipeGesture } from "@/hooks/use-mobile";
import { logActivity } from "@/services/activityLogService";

interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  status: "active" | "inactive";
  items?: InventoryItem[];
  createdAt: Date;
  updatedAt: Date;
}

/* ── shared input class ──────────────────────────────────────────────────── */
const inp = "w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all";
const FL = ({ id, label }: { id?: string; label: string }) => (
  <label htmlFor={id} className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
);

const Suppliers = () => {
  const { userData } = useAuth();
  const isAdmin = userData?.role === "admin";
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [searchTerm, setSearchTerm] = useState("");
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isViewItemsOpen, setIsViewItemsOpen] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useSwipeGesture(
    () => { if (isMobile) setMobileMenuOpen(true); },
    () => { if (isMobile) setMobileMenuOpen(false); }
  );

  useEffect(() => {
    const q = query(collection(db, "suppliers"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setSuppliers(snap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, name: data.name || "", contactName: data.contactName || "", email: data.email || "", phone: data.phone || "", address: data.address || "", description: data.description || "", status: data.status || "inactive", items: data.items || [], createdAt: data.createdAt?.toDate() || new Date(), updatedAt: data.updatedAt?.toDate() || new Date() };
      }));
      setIsLoading(false);
    }, (err) => { console.error(err); toast({ title: "Error", description: "Failed to load suppliers.", variant: "destructive" }); setIsLoading(false); });
    return () => unsub();
  }, [toast]);

  useEffect(() => {
    const q = query(collection(db, "inventory"), orderBy("name"));
    const unsub = onSnapshot(q, (snap) => {
      setInventoryItems(snap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, name: data.name || "", description: data.description || "", price: data.price || 0, quantity: data.quantity || 0, imageUrl: data.imageUrl || "", sku: data.sku || "", category: data.category || "", costPrice: data.costPrice || 0, reorderLevel: data.reorderLevel || 0, createdAt: data.createdAt?.toDate() || new Date(), updatedAt: data.updatedAt?.toDate() || new Date() } as InventoryItem;
      }));
    }, console.error);
    return () => unsub();
  }, []);

  const clearForm = () => { setName(""); setContactName(""); setEmail(""); setPhone(""); setAddress(""); setDescription(""); setStatus("active"); setSelectedItems([]); };

  const addSupplier = async () => {
    if (!name || !contactName || !email || !phone || !address) { toast({ title: "Error", description: "Please fill all required fields.", variant: "destructive" }); return; }
    try {
      await addDoc(collection(db, "suppliers"), { name, contactName, email, phone, address, description, status, items: inventoryItems.filter((i) => selectedItems.includes(i.id)), createdAt: Timestamp.fromDate(new Date()), updatedAt: Timestamp.fromDate(new Date()) });
      logActivity({ action: "supplier_added", userEmail: userData?.email || "", userRole: userData?.role || "employee", targetName: name });
      toast({ title: "Success", description: "Supplier added successfully." });
      setIsAddDialogOpen(false);
      clearForm();
    } catch { toast({ title: "Error", description: "Failed to add supplier.", variant: "destructive" }); }
  };

  const updateSupplier = async () => {
    if (!selectedSupplier) return;
    try {
      await updateDoc(doc(db, "suppliers", selectedSupplier.id), { name, contactName, email, phone, address, description, status, items: inventoryItems.filter((i) => selectedItems.includes(i.id)), updatedAt: Timestamp.fromDate(new Date()) });
      logActivity({ action: "supplier_edited", userEmail: userData?.email || "", userRole: userData?.role || "employee", targetName: name });
      toast({ title: "Success", description: "Supplier updated successfully." });
      setIsEditDialogOpen(false);
      clearForm();
    } catch { toast({ title: "Error", description: "Failed to update supplier.", variant: "destructive" }); }
  };

  const deleteSupplier = async () => {
    if (!selectedSupplier) return;
    try {
      await deleteDoc(doc(db, "suppliers", selectedSupplier.id));
      logActivity({ action: "supplier_deleted", userEmail: userData?.email || "", userRole: userData?.role || "admin", targetName: selectedSupplier.name });
      toast({ title: "Success", description: "Supplier deleted." });
      setIsDeleteDialogOpen(false);
    } catch { toast({ title: "Error", description: "Failed to delete supplier.", variant: "destructive" }); }
  };

  const filteredSuppliers = suppliers.filter(
    (s) => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.contactName.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase()) || s.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = suppliers.filter((s) => s.status === "active").length;
  const totalItems = suppliers.reduce((t, s) => t + (s.items?.length || 0), 0);

  /* ── CSV Export (all roles) ── */
  const handleExportSuppliers = () => {
    if (suppliers.length === 0) { toast({ title: "No Data", description: "No suppliers to export.", variant: "destructive" }); return; }
    const headers = ["Company Name", "Contact Person", "Email", "Phone", "Address", "Status", "Items Count"];
    const rows = suppliers.map((s) => [
      `"${s.name}"`, `"${s.contactName}"`, s.email, s.phone, `"${s.address}"`, s.status, s.items?.length || 0,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stockease-suppliers-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: `${suppliers.length} suppliers saved as CSV.` });
  };

  /* ── Reusable supplier form (plain function, NOT a component, to prevent focus loss) ── */
  const renderSupplierForm = (onSave: () => void, saveLabel: string) => (
    <>
      <div className="grid gap-4 py-2">
        <div className="grid grid-cols-2 gap-4">
          <div><FL id="f-name" label="Company Name *" /><input id="f-name" className={inp} value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><FL id="f-contact" label="Contact Person *" /><input id="f-contact" className={inp} value={contactName} onChange={(e) => setContactName(e.target.value)} /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><FL id="f-email" label="Email *" /><input id="f-email" type="email" className={inp} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><FL id="f-phone" label="Phone *" /><input id="f-phone" type="tel" className={inp} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        </div>
        <div>
          <FL id="f-addr" label="Address *" />
          <Textarea id="f-addr" className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm resize-none" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div>
          <FL id="f-desc" label="Description" />
          <Textarea id="f-desc" className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm resize-none" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <FL label="Status" />
          <Select value={status} onValueChange={(v) => setStatus(v as "active" | "inactive")}>
            <SelectTrigger className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
          </Select>
        </div>
        <div>
          <FL label="Available Items" />
          <div className="border border-slate-200 rounded-lg p-3 max-h-36 overflow-y-auto bg-slate-50 space-y-1.5">
            {inventoryItems.map((item) => (
              <label key={item.id} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer hover:text-slate-900">
                <input type="checkbox" className="rounded accent-[#006194]" checked={selectedItems.includes(item.id)}
                  onChange={(e) => e.target.checked ? setSelectedItems([...selectedItems, item.id]) : setSelectedItems(selectedItems.filter((id) => id !== item.id))} />
                {item.name} — {item.category}
              </label>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-1">Select items this supplier can provide</p>
        </div>
      </div>
      <DialogFooter className="mt-2 gap-2">
        <button onClick={() => { setIsAddDialogOpen(false); setIsEditDialogOpen(false); clearForm(); }} className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
        <button onClick={onSave} className="px-5 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg transition-all shadow-sm">{saveLabel}</button>
      </DialogFooter>
    </>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Suppliers</h2>
            <p className="text-sm text-slate-500">Manage supplier information and available items.</p>
          </div>
          {isMobile && (
            <button onClick={() => setMobileMenuOpen(true)} className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-[#006194] hover:border-[#006194]/30 transition-all">
              <Menu className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Stat chips */}
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-[#006194]/10 flex items-center justify-center"><Building className="h-4 w-4 text-[#006194]" /></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Suppliers</p>
              <p className="text-xl font-extrabold text-slate-900">{suppliers.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center"><Building className="h-4 w-4 text-emerald-600" /></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active</p>
              <p className="text-xl font-extrabold text-emerald-700">{activeCount}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center"><Package className="h-4 w-4 text-violet-600" /></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Items</p>
              <p className="text-xl font-extrabold text-violet-700">{totalItems}</p>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-start md:items-center">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input placeholder="Search suppliers…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all" />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap">
                <Plus className="h-4 w-4" /> Add Supplier
              </button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-slate-900">Add New Supplier</DialogTitle>
                <DialogDescription className="text-sm text-slate-400">Create a new supplier profile with contact information.</DialogDescription>
              </DialogHeader>
              {renderSupplierForm(addSupplier, "Add Supplier")}
            </DialogContent>
          </Dialog>

          {/* CSV Export */}
          <button onClick={handleExportSuppliers} className="flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold text-slate-600 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all" title="Export CSV">
            <Download className="h-3.5 w-3.5" /> Export
          </button>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="hidden md:grid grid-cols-7 gap-2 px-5 py-3 border-b border-slate-100 bg-slate-50">
            {["Company", "Contact", "Email", "Phone", "Items", "Status", "Actions"].map((h, i) => (
              <p key={i} className={`text-[10px] font-bold text-slate-400 uppercase tracking-wider ${i === 6 ? "text-right" : ""}`}>{h}</p>
            ))}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-16 gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#006194]" />
              <span className="text-sm text-slate-400">Loading suppliers…</span>
            </div>
          ) : filteredSuppliers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Building className="h-10 w-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">{searchTerm ? "No matching suppliers" : "No suppliers added"}</p>
              <p className="text-xs mt-1">{searchTerm ? "Try adjusting your search." : "Add a new supplier to get started."}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSuppliers.map((s) => (
                <div key={s.id}>
                  {/* ── Desktop row ── */}
                  <div className="hidden md:grid grid-cols-7 gap-2 px-5 py-3.5 items-center hover:bg-slate-50/60 transition-colors group">
                    <div><p className="font-semibold text-sm text-slate-900 truncate">{s.name}</p></div>
                    <p className="text-xs text-slate-600 truncate">{s.contactName}</p>
                    <div className="flex items-center gap-1 min-w-0">
                      <Mail className="h-3 w-3 text-slate-300 flex-shrink-0" />
                      <p className="text-xs text-slate-500 truncate">{s.email}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-300 flex-shrink-0" />
                      <p className="text-xs text-slate-500">{s.phone}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">{s.items?.length || 0}</span>
                      {s.items && s.items.length > 0 && (
                        <button onClick={() => { setSelectedSupplier(s); setIsViewItemsOpen(true); }} className="p-1 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all opacity-0 group-hover:opacity-100">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div>
                      <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full border ${s.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-100"}`}>{s.status}</span>
                    </div>
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setSelectedSupplier(s); setName(s.name); setContactName(s.contactName); setEmail(s.email); setPhone(s.phone); setAddress(s.address); setDescription(s.description); setStatus(s.status); setSelectedItems(s.items?.map((i) => i.id) || []); setIsEditDialogOpen(true); }} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all" title="Edit">
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      {isAdmin ? (
                        <button onClick={() => { setSelectedSupplier(s); setIsDeleteDialogOpen(true); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all" title="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <div className="p-1.5 text-slate-200 cursor-not-allowed" title="Admin only"><Lock className="h-3.5 w-3.5" /></div>
                      )}
                    </div>
                  </div>

                  {/* ── Mobile card ── */}
                  <div className="md:hidden px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0 pr-3">
                        <p className="font-semibold text-sm text-slate-900 truncate">{s.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{s.contactName}</p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full border ${s.status === "active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-100"}`}>{s.status}</span>
                        <button onClick={() => { setSelectedSupplier(s); setName(s.name); setContactName(s.contactName); setEmail(s.email); setPhone(s.phone); setAddress(s.address); setDescription(s.description); setStatus(s.status); setSelectedItems(s.items?.map((i) => i.id) || []); setIsEditDialogOpen(true); }} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all">
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        {isAdmin && (
                          <button onClick={() => { setSelectedSupplier(s); setIsDeleteDialogOpen(true); }} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3 text-slate-300 flex-shrink-0" />
                        <p className="text-xs text-slate-500 truncate">{s.email}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3 text-slate-300 flex-shrink-0" />
                        <p className="text-xs text-slate-500">{s.phone}</p>
                      </div>
                      {s.items && s.items.length > 0 && (
                        <button onClick={() => { setSelectedSupplier(s); setIsViewItemsOpen(true); }} className="flex items-center gap-1 text-xs text-[#006194] font-semibold mt-1 hover:underline">
                          <Eye className="h-3 w-3" /> View {s.items.length} item{s.items.length !== 1 ? "s" : ""}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Mobile Drawer */}
        <Drawer open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Supplier Tools</DrawerTitle>
              <DrawerDescription>Manage your suppliers and view statistics</DrawerDescription>
            </DrawerHeader>
            <div className="p-4 space-y-4">
              <div className="flex gap-2">
                <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                  <p className="text-xs text-slate-400 mb-1">Total</p>
                  <p className="text-xl font-extrabold text-slate-900">{suppliers.length}</p>
                </div>
                <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
                  <p className="text-xs text-emerald-500 mb-1">Active</p>
                  <p className="text-xl font-extrabold text-emerald-700">{activeCount}</p>
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input placeholder="Search suppliers…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none transition-all" />
              </div>
              <button onClick={() => { setIsAddDialogOpen(true); setMobileMenuOpen(false); }} className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#006194] text-white text-sm font-semibold rounded-lg">
                <Plus className="h-4 w-4" /> Add Supplier
              </button>
            </div>
            <DrawerFooter>
              <button onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg transition-all">Close</button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        {/* View Items Dialog */}
        <Dialog open={isViewItemsOpen} onOpenChange={setIsViewItemsOpen}>
          <DialogContent className="sm:max-w-[520px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">Items from {selectedSupplier?.name}</DialogTitle>
              <DialogDescription className="text-sm text-slate-400">Items that can be purchased from this supplier</DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {selectedSupplier?.items && selectedSupplier.items.length > 0 ? (
                <div className="space-y-2.5">
                  {selectedSupplier.items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl hover:border-[#006194]/20 transition-colors">
                      <div>
                        <p className="font-semibold text-sm text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.category}</p>
                        {item.description && <p className="text-xs text-slate-400 mt-1">{item.description}</p>}
                      </div>
                      <div className="text-right ml-4">
                        <p className="font-bold text-sm text-[#006194]">₹{item.price}</p>
                        <p className="text-xs text-slate-400 mt-0.5">Stock: {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400">
                  <Package className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No items available from this supplier</p>
                </div>
              )}
            </div>
            <DialogFooter>
              <button onClick={() => setIsViewItemsOpen(false)} className="px-5 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-all">Close</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">Edit Supplier</DialogTitle>
              <DialogDescription className="text-sm text-slate-400">Update supplier information and available items.</DialogDescription>
            </DialogHeader>
            {renderSupplierForm(updateSupplier, "Update Supplier")}
          </DialogContent>
        </Dialog>

        {/* Delete Confirm Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="sm:max-w-[400px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">Delete Supplier</DialogTitle>
              <DialogDescription className="text-sm text-slate-400">
                Are you sure you want to delete <span className="font-semibold text-slate-700">{selectedSupplier?.name}</span>? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 gap-2">
              <button onClick={() => setIsDeleteDialogOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
              <button onClick={deleteSupplier} className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-all">Delete</button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default Suppliers;
