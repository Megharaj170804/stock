import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { ShoppingCart, Plus, Trash2, FileText, Mail, Send, Pencil, Search, CreditCard, Wallet, IndianRupee, X, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  Timestamp,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  runTransaction,
} from "firebase/firestore";
import { InventoryItem, formatToRupees } from "@/types/inventory";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { generateInvoicePDF, sendInvoiceToWhatsApp, sendInvoiceByEmail } from "@/services/invoiceService";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { logActivity } from "@/services/activityLogService";

interface SaleItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface Transaction {
  id: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  paymentMethod?: string;
  timestamp: Date;
  total: number;
  items: { id: string; name: string; price: number; quantity: number; total: number }[];
  subtotal: number;
  discount: number;
  discountAmount: number;
  vatRate: number;
  vatAmount: number;
}

/* ─── shared input class ──────────────────────────────────────────────────── */
const inp =
  "w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all";

const FieldLabel = ({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) => (
  <label htmlFor={htmlFor} className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
    {children}
  </label>
);

const Sales = () => {
  const { userData } = useAuth();
  const isAdmin = userData?.role === "admin";
  const [items, setItems] = useState<SaleItem[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<string>("");
  const [newItemQuantity, setNewItemQuantity] = useState("1");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [discount, setDiscount] = useState("0");
  const [vatRate, setVatRate] = useState("18");
  const [isProcessing, setIsProcessing] = useState(false);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const transactionsPerPage = 10;
  const { toast } = useToast();
  const [customerSearch, setCustomerSearch] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [editingTransactionId, setEditingTransactionId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const upiId = "9359425407@ybl";
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState<any>(null);

  /* ── Fetch inventory ─────────────────────────────────────────────────── */
  useEffect(() => {
    const q = query(collection(db, "inventory"), orderBy("name"));
    const unsub = onSnapshot(q, (snap) => {
      const fetched: InventoryItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        fetched.push({ id: d.id, ...data, createdAt: data.createdAt?.toDate() || new Date(), updatedAt: data.updatedAt?.toDate() || new Date() } as InventoryItem);
      });
      setInventoryItems(fetched);
    }, console.error);
    return () => unsub();
  }, []);

  /* ── Fetch transactions ──────────────────────────────────────────────── */
  useEffect(() => {
    const q = query(collection(db, "sales"), orderBy("timestamp", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const sales: Transaction[] = [];
      snap.forEach((d) => {
        const data = d.data();
        sales.push({ id: d.id, ...data, timestamp: data.timestamp?.toDate() || new Date(), customerName: data.customerName || "Walk-in Customer", customerPhone: data.customerPhone || "", customerEmail: data.customerEmail || "" } as Transaction);
      });
      setAllTransactions(sales);
      setTotalPages(Math.max(1, Math.ceil(sales.length / transactionsPerPage)));
    });
    return () => unsub();
  }, []);

  /* ── Cart helpers ────────────────────────────────────────────────────── */
  const addItem = () => {
    if (!selectedItem) return;
    const inv = inventoryItems.find((i) => i.id === selectedItem);
    if (!inv) return;
    setItems([...items, { id: inv.id, name: inv.name, price: inv.price, quantity: parseInt(newItemQuantity) || 1 }]);
    setSelectedItem("");
    setNewItemQuantity("1");
  };
  const removeItem = (id: string) => setItems(items.filter((i) => i.id !== id));
  const updateQuantity = (id: string, qty: number) => setItems(items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));

  /* ── Edit helpers ────────────────────────────────────────────────────── */
  const startEditTransaction = (t: Transaction) => {
    setIsEditMode(true);
    setEditingTransaction(t);
    setEditingTransactionId(t.id);
    setCustomerName(t.customerName);
    setCustomerPhone(t.customerPhone || "");
    setCustomerEmail(t.customerEmail || "");
    setDiscount(t.discount.toString());
    setVatRate(t.vatRate.toString());
    setPaymentMethod(t.paymentMethod || "cash");
    setItems(t.items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity })));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setIsEditMode(false);
    setEditingTransaction(null);
    setEditingTransactionId("");
    setItems([]);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setDiscount("0");
    setVatRate("18");
    setPaymentMethod("cash");
  };

  const saveEditedTransaction = async () => {
    if (items.length === 0) { toast({ title: "No Items", description: "Please add items before saving.", variant: "destructive" }); return; }
    setIsProcessing(true);
    try {
      const updSubtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const updDiscAmt = (updSubtotal * parseFloat(discount || "0")) / 100;
      const afterDisc = updSubtotal - updDiscAmt;
      const updVat = (afterDisc * parseFloat(vatRate || "0")) / 100;
      const updTotal = afterDisc + updVat;
      await updateDoc(doc(db, "sales", editingTransactionId), {
        customerName: customerName || "Walk-in Customer",
        customerPhone: customerPhone || "",
        customerEmail: customerEmail || "",
        paymentMethod,
        items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, total: i.price * i.quantity })),
        subtotal: updSubtotal,
        discount: parseFloat(discount || "0"),
        discountAmount: updDiscAmt,
        vatRate: parseFloat(vatRate || "0"),
        vatAmount: updVat,
        total: updTotal,
        updatedAt: serverTimestamp(),
      });
      toast({ title: "Transaction Updated", description: "The transaction has been successfully updated." });
      cancelEdit();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  /* ── Totals ──────────────────────────────────────────────────────────── */
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discountAmount = (subtotal * parseFloat(discount || "0")) / 100;
  const afterDiscount = subtotal - discountAmount;
  const vatAmount = (afterDiscount * parseFloat(vatRate || "0")) / 100;
  const total = afterDiscount + vatAmount;

  /* ── Invoice helpers ─────────────────────────────────────────────────── */
  const handleGenerateInvoice = (sd: any) => {
    try { generateInvoicePDF(sd) ? toast({ title: "Invoice Generated", description: "PDF downloaded." }) : toast({ title: "Error", description: "Failed to generate PDF.", variant: "destructive" }); }
    catch { toast({ title: "Error", description: "Failed to generate PDF.", variant: "destructive" }); }
  };
  const handleSendWhatsApp = (sd: any) => {
    try { sendInvoiceToWhatsApp(sd) ? toast({ title: "WhatsApp Prepared", description: "WhatsApp will open." }) : toast({ title: "Error", description: "Check phone number.", variant: "destructive" }); }
    catch { toast({ title: "Error", description: "Failed.", variant: "destructive" }); }
  };
  const handleSendEmail = (sd: any) => {
    try { sendInvoiceByEmail(sd) ? toast({ title: "Email Prepared", description: "Email client will open." }) : toast({ title: "Error", description: "Check email address.", variant: "destructive" }); }
    catch { toast({ title: "Error", description: "Failed.", variant: "destructive" }); }
  };

  /* ── Process sale ────────────────────────────────────────────────────── */
  const processSale = async () => {
    if (items.length === 0) { toast({ title: "No Items", description: "Add items before completing sale.", variant: "destructive" }); return; }
    setIsProcessing(true);
    try {
      let saleId = "";
      const ts = new Date();
      await runTransaction(db, async (txn) => {
        const checks = await Promise.all(items.map(async (item) => {
          const ref = doc(db, "inventory", item.id);
          const snap = await txn.get(ref);
          if (!snap.exists()) throw new Error(`${item.name} no longer exists.`);
          const cur = snap.data().quantity;
          if (cur < item.quantity) throw new Error(`Not enough ${item.name}. Only ${cur} available.`);
          return { ref, currentQuantity: cur };
        }));
        const saleRef = doc(collection(db, "sales"));
        saleId = saleRef.id;
        txn.set(saleRef, {
          customerName: customerName || "Walk-in Customer",
          customerPhone: customerPhone || "",
          customerEmail: customerEmail || "",
          paymentMethod,
          items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, total: i.price * i.quantity })),
          subtotal, discount: parseFloat(discount || "0"), discountAmount, vatRate: parseFloat(vatRate || "0"), vatAmount, total,
          timestamp: serverTimestamp(), createdBy: "user_id",
        });
        items.forEach((item, idx) => txn.update(checks[idx].ref, { quantity: checks[idx].currentQuantity - item.quantity, updatedAt: serverTimestamp() }));
      });
      const sd = { id: saleId, customerName: customerName || "Walk-in Customer", customerPhone, customerEmail, paymentMethod, items: items.map((i) => ({ ...i, total: i.price * i.quantity })), subtotal, discount: parseFloat(discount || "0"), discountAmount, vatRate: parseFloat(vatRate || "0"), vatAmount, total, timestamp: ts };
      handleGenerateInvoice(sd);
      if (customerPhone) handleSendWhatsApp(sd);
      if (customerEmail) handleSendEmail(sd);
      toast({ title: "Sale Complete", description: `${formatToRupees(total)} processed & inventory updated.` });
      logActivity({ action: "sale_created", userEmail: userData?.email || "", userRole: userData?.role || "employee", targetName: customerName || "Walk-in Customer", details: `${formatToRupees(total)} — ${items.length} items` });
      setItems([]); setCustomerName(""); setCustomerPhone(""); setCustomerEmail(""); setDiscount("0"); setPaymentMethod("cash");
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to process sale.", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportTransactionData = () => {
    try {
      if (allTransactions.length === 0) {
        toast({ title: "No Data", description: "No transactions to export.", variant: "destructive" });
        return;
      }
      const headers = ["Transaction ID", "Date", "Customer", "Phone", "Email", "Items", "Payment Method", "Total"];
      const rows = allTransactions.map((t) => [
        t.id,
        t.timestamp.toLocaleDateString(),
        `"${t.customerName}"`,
        t.customerPhone || "N/A",
        t.customerEmail || "N/A",
        t.items.length,
        t.paymentMethod || "cash",
        t.total.toFixed(2),
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stockease-transactions-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Exported", description: `${allTransactions.length} transactions saved as CSV.` });
    } catch {
      toast({ title: "Export Failed", description: "Error generating CSV.", variant: "destructive" });
    }
  };

  const updateTransaction = async (t: any) => {
    try {
      await updateDoc(doc(db, "sales", t.id), { customerName: t.customerName, customerPhone: t.customerPhone, customerEmail: t.customerEmail, items: t.items, subtotal: t.subtotal, discount: t.discount, discountAmount: t.discountAmount, vatRate: t.vatRate, vatAmount: t.vatAmount, total: t.total, updatedAt: serverTimestamp() });
      toast({ title: "Transaction Updated", description: "Updated successfully." });
      return true;
    } catch {
      toast({ title: "Error", description: "Update failed.", variant: "destructive" });
      return false;
    }
  };

  const handleEditTransaction = (t: any) => { setCurrentTransaction(t); setIsEditDialogOpen(true); };
  const handleSaveTransaction = () => {
    if (!currentTransaction) return;
    const updated = { ...currentTransaction, items: currentTransaction.items.map((i: any) => ({ ...i, total: i.price * i.quantity })) };
    updateTransaction(updated).then((ok) => { if (ok) setIsEditDialogOpen(false); });
  };

  const filteredTransactions = allTransactions.filter((t) => t.customerName.toLowerCase().includes(customerSearch.toLowerCase()));
  const currentTransactions = filteredTransactions.slice((currentPage - 1) * transactionsPerPage, currentPage * transactionsPerPage);
  const getPageNumbers = () => {
    const max = 5;
    if (totalPages <= max) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, 5];
    if (currentPage >= totalPages - 2) return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2];
  };

  /* ─────────────────────────────────────────────────────────────────────── */
  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Page Header */}
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isEditMode ? "Edit Transaction" : "New Sale"}
            </h2>
            <p className="text-sm text-slate-500">
              {isEditMode ? "Update an existing sales transaction." : "Process a new sales transaction."}
            </p>
          </div>
          {isEditMode && (
            <button
              onClick={cancelEdit}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-semibold rounded-lg transition-all"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
          <div className="space-y-5">

            {/* Cart Card */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">
                  {isEditMode ? "Edit Cart Items" : "Cart Items"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isEditMode ? "Modify items in this transaction." : "Add items to the current sale."}
                </p>
              </div>
              <div className="p-5 space-y-4">
                {/* Add item row */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Select value={selectedItem} onValueChange={setSelectedItem}>
                      <SelectTrigger className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm">
                        <SelectValue placeholder="Select an item…" />
                      </SelectTrigger>
                      <SelectContent>
                        {inventoryItems.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name} — {formatToRupees(item.price)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <input
                    type="number"
                    value={newItemQuantity}
                    onChange={(e) => setNewItemQuantity(e.target.value)}
                    className="w-16 px-2 py-2 text-sm text-center bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194]"
                    min="1"
                  />
                  <button
                    onClick={addItem}
                    className="px-3 py-2 bg-[#006194] hover:bg-[#005280] text-white rounded-lg text-sm font-semibold transition-all shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Items list */}
                <div className="border border-slate-100 rounded-lg overflow-hidden">
                  {items.length === 0 ? (
                    <div className="py-8 flex flex-col items-center justify-center text-slate-400">
                      <ShoppingCart className="h-7 w-7 mb-2 opacity-30" />
                      <p className="text-xs">No items added yet</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/60 transition-colors">
                          <div>
                            <p className="font-semibold text-sm text-slate-900">{item.name}</p>
                            <p className="text-xs text-slate-400">{formatToRupees(item.price)} each</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                              <button
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors text-sm font-bold"
                                onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              >−</button>
                              <span className="w-8 text-center text-sm font-semibold text-slate-900">{item.quantity}</span>
                              <button
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors text-sm font-bold"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              >+</button>
                            </div>
                            <p className="text-sm font-bold text-[#006194] w-20 text-right tabular-nums">
                              {formatToRupees(item.price * item.quantity)}
                            </p>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* All Transactions Card */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">All Transactions</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Complete list of all sales.</p>
                </div>
                <button
                  onClick={handleExportTransactionData}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#006194] hover:bg-[#006194]/5 rounded-lg transition-all border border-[#006194]/20"
                >
                  Export
                </button>
              </div>

              {/* Search */}
              <div className="px-5 pt-4 pb-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by customer name…"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                {/* Header */}
                <div className="grid grid-cols-6 gap-2 px-5 py-2.5 border-b border-slate-100 bg-slate-50 sticky top-0">
                  {["Txn ID", "Date", "Customer", "Items", "Total", "Actions"].map((h, i) => (
                    <p key={i} className={`text-[10px] font-bold text-slate-400 uppercase tracking-wider ${i === 4 ? "text-right" : i === 5 ? "text-center" : ""}`}>{h}</p>
                  ))}
                </div>

                {currentTransactions.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {currentTransactions.map((t) => (
                      <div key={t.id} className="grid grid-cols-6 gap-2 px-5 py-3 items-center hover:bg-slate-50/60 transition-colors">
                        <p className="text-[10px] font-mono text-slate-400 truncate">#{t.id.slice(0, 8)}</p>
                        <p className="text-xs text-slate-500">{t.timestamp.toLocaleDateString()}</p>
                        <p className="text-xs font-semibold text-[#006194] truncate">{t.customerName}</p>
                        <p className="text-xs text-slate-500">{t.items.length} item{t.items.length !== 1 ? "s" : ""}</p>
                        <p className="text-xs font-bold text-slate-900 text-right tabular-nums">{formatToRupees(t.total)}</p>
                        <div className="flex items-center justify-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-all focus:outline-none">
                                <MoreVertical className="h-4 w-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem onClick={() => handleGenerateInvoice(t)} className="gap-2 cursor-pointer">
                                <FileText className="h-3.5 w-3.5 text-[#006194]" />
                                <span className="text-xs">Download Invoice</span>
                              </DropdownMenuItem>
                              {t.customerPhone && (
                                <DropdownMenuItem onClick={() => handleSendWhatsApp(t)} className="gap-2 cursor-pointer">
                                  <Send className="h-3.5 w-3.5 text-emerald-600" />
                                  <span className="text-xs">Send WhatsApp</span>
                                </DropdownMenuItem>
                              )}
                              {t.customerEmail && (
                                <DropdownMenuItem onClick={() => handleSendEmail(t)} className="gap-2 cursor-pointer">
                                  <Mail className="h-3.5 w-3.5 text-blue-500" />
                                  <span className="text-xs">Send Email</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => startEditTransaction(t)} className="gap-2 cursor-pointer">
                                <Pencil className="h-3.5 w-3.5 text-amber-600" />
                                <span className="text-xs">Edit Transaction</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center text-sm text-slate-400">No transactions found.</div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-end px-5 py-3 border-t border-slate-100">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} className={currentPage === 1 ? "pointer-events-none opacity-40" : "cursor-pointer"} />
                      </PaginationItem>
                      {getPageNumbers().map((p) => (
                        <PaginationItem key={p}>
                          <PaginationLink isActive={currentPage === p} onClick={() => setCurrentPage(p)} className="cursor-pointer">
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      ))}
                      <PaginationItem>
                        <PaginationNext onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} className={currentPage === totalPages ? "pointer-events-none opacity-40" : "cursor-pointer"} />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT COLUMN ─────────────────────────────────────────────── */}
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden sticky top-4">
              <div className="px-5 py-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">
                  {isEditMode ? "Edit Transaction Details" : "Sale Details"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Customer information and payment method.</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Customer fields */}
                <div className="space-y-3">
                  <div>
                    <FieldLabel htmlFor="customer">Customer Name</FieldLabel>
                    <input id="customer" className={inp} placeholder="Walk-in Customer" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
                    <input id="phone" className={inp} placeholder="+91 XXXXX XXXXX" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                    <p className="text-[10px] text-slate-400 mt-1">For WhatsApp invoice delivery</p>
                  </div>
                  <div>
                    <FieldLabel htmlFor="email">Email Address</FieldLabel>
                    <input id="email" type="email" className={inp} placeholder="customer@example.com" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
                    <p className="text-[10px] text-slate-400 mt-1">For email invoice delivery</p>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <FieldLabel>Payment Method</FieldLabel>
                  <div className="flex gap-2 mt-1">
                    <button
                      onClick={() => setPaymentMethod("cash")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold transition-all ${paymentMethod === "cash" ? "bg-[#006194] border-[#006194] text-white shadow-sm" : "border-slate-200 text-slate-500 hover:border-[#006194]/40"}`}
                    >
                      <Wallet className="h-4 w-4" /> Cash
                    </button>
                    <button
                      onClick={() => setPaymentMethod("online")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border text-sm font-semibold transition-all ${paymentMethod === "online" ? "bg-[#006194] border-[#006194] text-white shadow-sm" : "border-slate-200 text-slate-500 hover:border-[#006194]/40"}`}
                    >
                      <CreditCard className="h-4 w-4" /> Online
                    </button>
                  </div>
                </div>

                {/* QR Code */}
                {paymentMethod === "online" && (
                  <div className="p-4 border border-slate-100 rounded-xl bg-slate-50 flex flex-col items-center gap-2">
                    <img src="./src/components/images/samqr.jpeg" alt="UPI QR Code" className="w-48 h-48 object-contain rounded-lg" />
                    <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                      <IndianRupee className="h-3.5 w-3.5" />
                      <span>{upiId}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 text-center">Scan to pay with any UPI app</p>
                  </div>
                )}

                {/* Discount & GST */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <FieldLabel htmlFor="discount">Discount (%)</FieldLabel>
                    <input id="discount" type="number" min="0" max="100" className={inp} value={discount} onChange={(e) => setDiscount(e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="vat">GST Rate (%)</FieldLabel>
                    <input id="vat" type="number" min="0" className={inp} value={vatRate} onChange={(e) => setVatRate(e.target.value)} />
                  </div>
                </div>

                {/* Order Summary */}
                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-medium text-slate-700 tabular-nums">{formatToRupees(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>Discount ({discount}%)</span>
                    <span className="tabular-nums text-red-500">−{formatToRupees(discountAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>GST ({vatRate}%)</span>
                    <span className="tabular-nums">{formatToRupees(vatAmount)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="text-xl font-extrabold text-[#006194] tabular-nums">{formatToRupees(total)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-1">
                  {isEditMode ? (
                    <div className="flex gap-3">
                      <button
                        onClick={cancelEdit}
                        disabled={isProcessing}
                        className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-semibold rounded-lg transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveEditedTransaction}
                        disabled={isProcessing}
                        className="flex-1 py-2.5 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-60"
                      >
                        {isProcessing ? "Saving…" : "Save Changes"}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={processSale}
                      disabled={isProcessing || items.length === 0}
                      className="w-full py-3 bg-[#006194] hover:bg-[#005280] text-white text-sm font-bold rounded-lg shadow-sm transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                          Processing…
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          Complete Sale
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Sales;
