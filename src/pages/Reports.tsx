import DashboardLayout from "@/components/DashboardLayout";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Download, FileText, Printer, BarChart2, CreditCard, Search } from "lucide-react";
import { formatToRupees } from "@/types/inventory";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useSalesReportData } from "@/services/reportsService";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

const COLORS = ["#006194", "#0090D9", "#38bdf8", "#7dd3fc"];
const PAYMENT_COLORS = ["#006194", "#10b981"];

const TAB_LABELS = [
  { id: "overview", label: "Overview" },
  { id: "transactions", label: "Transactions" },
  { id: "products", label: "Products" },
  { id: "payment", label: "Payment Methods" },
];

const TableGrid = ({ cols, headers }: { cols: string; headers: string[] }) => (
  <div className={`hidden md:grid ${cols} px-5 py-3 border-b border-slate-100 bg-slate-50`}>
    {headers.map((h, i) => (
      <p key={i} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{h}</p>
    ))}
  </div>
);

/** Mobile card for a single transaction row */
const TxnMobileCard = ({ t }: { t: any }) => (
  <div className="md:hidden px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
    <div className="flex items-start justify-between mb-1.5">
      <div>
        <p className="font-semibold text-sm text-slate-900">{t.customer}</p>
        <p className="text-[10px] font-mono text-slate-400">#{t.id.substring(0, 8)} · {t.date}</p>
      </div>
      <div className="text-right flex-shrink-0 ml-3">
        <p className="text-sm font-extrabold text-slate-900 tabular-nums">{formatToRupees(t.total)}</p>
        <span className="inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-50 text-slate-600 border border-slate-100">{t.paymentMethod || "Cash"}</span>
      </div>
    </div>
    <p className="text-[10px] text-slate-400">{t.items} item{t.items !== 1 ? "s" : ""}</p>
  </div>
);

const Spinner = ({ h = "h-[300px]" }: { h?: string }) => (
  <div className={`flex justify-center items-center ${h}`}>
    <div className="animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-[#006194]" />
  </div>
);

const EmptyState = ({ msg }: { msg: string }) => (
  <div className="flex items-center justify-center h-[280px] text-sm text-slate-400">{msg}</div>
);

const ActionBtn = ({ onClick, disabled, icon: Icon, label }: { onClick: () => void; disabled: boolean; icon: any; label: string }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-600 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all disabled:opacity-50"
  >
    <Icon className="h-3.5 w-3.5" />
    {label}
  </button>
);

const Reports = () => {
  const { userData } = useAuth();
  const isAdmin = userData?.role === "admin";
  const [timeRange, setTimeRange] = useState<string>("month");
  const [customerFilter, setCustomerFilter] = useState<string>("");
  const [activeTab, setActiveTab] = useState("overview");
  const { toast } = useToast();

  const { data, isLoading, error, exportToPDF, exportToExcel, exportProductData, exportTransactionData, exportPaymentMethodData } =
    useSalesReportData(timeRange);

  const filteredTransactions = data?.allTransactions.filter((t) =>
    t.customer.toLowerCase().includes(customerFilter.toLowerCase())
  ) || [];
  const paymentMethodData = data?.paymentMethodData || [];

  const handleExportPDF = () => {
    exportToPDF()
      ? toast({ title: "PDF Generated", description: "Sales report downloaded as PDF." })
      : toast({ title: "Error", description: "Failed to create PDF.", variant: "destructive" });
  };
  const handleExportExcel = () => {
    exportToExcel()
      ? toast({ title: "Excel Generated", description: "Sales report downloaded as Excel." })
      : toast({ title: "Error", description: "Failed to create Excel.", variant: "destructive" });
  };
  const handleExportPayment = () => {
    exportPaymentMethodData()
      ? toast({ title: "Payment Report Generated", description: "Payment analysis downloaded." })
      : toast({ title: "Error", description: "Failed to create report.", variant: "destructive" });
  };

  const Skeleton = () => (
    <div className="animate-pulse bg-slate-100 rounded-lg h-8 w-28" />
  );

  const SummaryCard = ({ label, value }: { label: string; value: string | number }) => (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</p>
      {isLoading ? <Skeleton /> : <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</p>}
    </div>
  );

  const txnHeaders = ["Txn ID", "Date", "Customer", "Items", "Total", "Payment"];
  const txnCols = "grid-cols-6";

  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Reports</h2>
            <p className="text-sm text-slate-500">Generate and download business reports.</p>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-44 bg-white border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Past Week</SelectItem>
              <SelectItem value="month">Past Month</SelectItem>
              <SelectItem value="quarter">Past Quarter</SelectItem>
              <SelectItem value="year">Past Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>

          {/* Admin-only export buttons */}
          {isAdmin && (
            <div className="flex gap-2">
              <ActionBtn onClick={handleExportPDF} disabled={isLoading} icon={FileText} label="PDF" />
              <ActionBtn onClick={handleExportExcel} disabled={isLoading} icon={Download} label="CSV" />
            </div>
          )}
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Total Sales" value={isLoading ? "–" : formatToRupees(data.summary.totalSales)} />
          <SummaryCard label="Transactions" value={isLoading ? "–" : data.summary.transactions} />
          <SummaryCard label="Average Sale" value={isLoading ? "–" : formatToRupees(data.summary.averageSale)} />
          <SummaryCard label="Profit Margin" value={isLoading ? "–" : `${data.summary.profitMargin.toFixed(1)}%`} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          {TAB_LABELS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === t.id
                  ? "bg-white text-[#006194] shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ─────────────────────────────────────────────── */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            {/* Monthly Sales chart */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Monthly Sales</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Sales performance over time</p>
                </div>
                <div className="flex gap-2">
                  <ActionBtn onClick={handleExportPDF} disabled={isLoading} icon={FileText} label="PDF" />
                  <ActionBtn onClick={handleExportExcel} disabled={isLoading} icon={Download} label="Excel" />
                </div>
              </div>
              {isLoading ? (
                <Spinner h="h-[280px]" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.monthlySalesData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v) => [formatToRupees(v as number), "Sales"]} contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                    <Bar dataKey="sales" fill="#006194" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Top products + Payment side by side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Top Products donut */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Top Products</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Best performing by revenue</p>
                  </div>
                  <ActionBtn onClick={exportProductData} disabled={isLoading} icon={BarChart2} label="Export" />
                </div>
                {isLoading ? <Spinner h="h-[240px]" /> : data.topProducts.length === 0 ? <EmptyState msg="No product data available" /> : (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={data.topProducts} cx="50%" cy="50%" innerRadius={48} outerRadius={75} dataKey="value" paddingAngle={3}>
                          {data.topProducts.map((_: any, i: number) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => [formatToRupees(v as number), "Revenue"]} contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-2.5">
                      {data.topProducts.map((p: any, i: number) => {
                        const pct = data.summary.totalSales > 0 ? ((p.value / data.summary.totalSales) * 100).toFixed(0) : 0;
                        return (
                          <div key={p.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                              <span className="text-xs text-slate-600 truncate max-w-[140px]">{p.name}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-900">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* Payment Methods donut */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Payment Methods</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Analysis of payment methods used</p>
                  </div>
                  <ActionBtn onClick={handleExportPayment} disabled={isLoading} icon={CreditCard} label="Export" />
                </div>
                {isLoading ? <Spinner h="h-[240px]" /> : paymentMethodData.length === 0 ? <EmptyState msg="No payment data available" /> : (
                  <>
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={48} outerRadius={75} dataKey="value" paddingAngle={3}>
                          {paymentMethodData.map((_: any, i: number) => <Cell key={i} fill={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-4 space-y-3">
                      {paymentMethodData.map((item: any, i: number) => {
                        const total = paymentMethodData.reduce((s: number, x: any) => s + x.value, 0);
                        const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
                        return (
                          <div key={item.name}>
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                                <span className="text-xs font-semibold text-slate-600">{item.name}</span>
                              </div>
                              <span className="text-xs font-bold text-slate-900">{item.value} ({pct}%)</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Recent transactions */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">Recent Transactions</h4>
                <p className="text-xs text-slate-400 mt-0.5">Last 5 sales transactions</p>
              </div>
              {isLoading ? (
                <div className="p-5 space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="animate-pulse bg-slate-100 rounded-lg h-10" />)}</div>
              ) : data.recentTransactions.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">No transactions to display</div>
              ) : (
                <>
                  <TableGrid cols={txnCols} headers={txnHeaders} />
                  <div className="divide-y divide-slate-100">
                    {data.recentTransactions.map((t: any) => (
                      <div key={t.id}>
                        <div className={`hidden md:grid ${txnCols} gap-2 px-5 py-3 items-center hover:bg-slate-50/60 transition-colors`}>
                          <p className="text-[10px] font-mono text-slate-400">#{t.id.substring(0, 8)}</p>
                          <p className="text-xs text-slate-500">{t.date}</p>
                          <p className="text-xs font-semibold text-[#006194] truncate">{t.customer}</p>
                          <p className="text-xs text-slate-500">{t.items}</p>
                          <p className="text-xs font-bold text-slate-900 tabular-nums">{formatToRupees(t.total)}</p>
                          <span className="inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-50 text-slate-600 border border-slate-100 w-fit">{t.paymentMethod || "Cash"}</span>
                        </div>
                        <TxnMobileCard t={t} />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── TRANSACTIONS TAB ─────────────────────────────────────────── */}
        {activeTab === "transactions" && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">All Transactions</h4>
                <p className="text-xs text-slate-400 mt-0.5">Detailed list of all sales transactions</p>
              </div>
              <div className="flex gap-2 items-center">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    placeholder="Search by customer…"
                    value={customerFilter}
                    onChange={(e) => setCustomerFilter(e.target.value)}
                    className="pl-8 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all w-52"
                  />
                </div>
                <ActionBtn onClick={exportTransactionData} disabled={isLoading} icon={Download} label="Export" />
              </div>
            </div>
            {isLoading ? (
              <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="animate-pulse bg-slate-100 rounded-lg h-10" />)}</div>
            ) : filteredTransactions.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">No transactions match your search.</div>
            ) : (
              <>
                <TableGrid cols={txnCols} headers={txnHeaders} />
                <div className="divide-y divide-slate-100">
                  {filteredTransactions.map((t: any) => (
                    <div key={t.id}>
                      <div className={`hidden md:grid ${txnCols} gap-2 px-5 py-3 items-center hover:bg-slate-50/60 transition-colors`}>
                        <p className="text-[10px] font-mono text-slate-400">#{t.id.substring(0, 8)}</p>
                        <p className="text-xs text-slate-500">{t.date}</p>
                        <p className="text-xs font-semibold text-[#006194] truncate">{t.customer}</p>
                        <p className="text-xs text-slate-500">{t.items}</p>
                        <p className="text-xs font-bold text-slate-900 tabular-nums">{formatToRupees(t.total)}</p>
                        <span className="inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-50 text-slate-600 border border-slate-100 w-fit">{t.paymentMethod || "Cash"}</span>
                      </div>
                      <TxnMobileCard t={t} />
                    </div>
                  ))}
                </div>
              </>
            )}
            <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50">
              <p className="text-xs text-slate-400">
                Showing <span className="font-bold text-slate-600">{filteredTransactions.length}</span> of{" "}
                <span className="font-bold text-slate-600">{data?.allTransactions?.length || 0}</span> transactions
              </p>
              <button
                onClick={() => window.print()}
                disabled={isLoading}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-[#006194] bg-white border border-slate-200 rounded-lg hover:border-[#006194]/30 transition-all disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
            </div>
          </div>
        )}

        {/* ── PRODUCTS TAB ─────────────────────────────────────────────── */}
        {activeTab === "products" && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Product Sales Analysis</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Detailed breakdown of product performance</p>
                </div>
                <ActionBtn onClick={exportProductData} disabled={isLoading} icon={Download} label="Export" />
              </div>
              {isLoading ? (
                <div className="p-5 space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="animate-pulse bg-slate-100 rounded-lg h-10" />)}</div>
              ) : data.topProducts.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">No product data available</div>
              ) : (
                <>
                  <TableGrid cols="grid-cols-3" headers={["Product", "Revenue", "% of Total"]} />
                  <div className="divide-y divide-slate-50">
                    {data.topProducts.map((p: any) => {
                      const pct = (p.value / data.summary.totalSales) * 100;
                      return (
                        <div key={p.name}>
                          {/* Desktop */}
                          <div className="hidden md:grid grid-cols-3 gap-2 px-5 py-3.5 items-center hover:bg-slate-50/60 transition-colors">
                            <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                            <p className="text-sm font-bold text-slate-900 tabular-nums">{formatToRupees(p.value)}</p>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#006194] rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs font-bold text-slate-700 w-10 text-right">{pct.toFixed(1)}%</span>
                            </div>
                          </div>
                          {/* Mobile */}
                          <div className="md:hidden px-4 py-3 hover:bg-slate-50/60 transition-colors">
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="text-sm font-semibold text-slate-900 truncate flex-1 pr-3">{p.name}</p>
                              <span className="text-sm font-extrabold text-[#006194] tabular-nums flex-shrink-0">{formatToRupees(p.value)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#006194] rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs font-bold text-slate-600 w-10 text-right">{pct.toFixed(1)}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            {/* Horizontal bar chart */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
              <h4 className="font-bold text-slate-900 text-sm mb-1">Product Sales Distribution</h4>
              <p className="text-xs text-slate-400 mb-6">Visual comparison of revenue by product</p>
              {isLoading ? <Spinner h="h-[280px]" /> : data.topProducts.length === 0 ? <EmptyState msg="No product data available" /> : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data.topProducts} layout="vertical" margin={{ top: 5, right: 20, left: 60, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => [formatToRupees(v as number), "Revenue"]} contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                    <Bar dataKey="value" name="Revenue" fill="#006194" radius={[0, 6, 6, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        {/* ── PAYMENT METHODS TAB ──────────────────────────────────────── */}
        {activeTab === "payment" && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Payment Method Analysis</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Breakdown of transactions by payment type</p>
                </div>
                <ActionBtn onClick={handleExportPayment} disabled={isLoading} icon={Download} label="Export Analysis" />
              </div>
              {isLoading ? <Spinner h="h-[280px]" /> : paymentMethodData.length === 0 ? <EmptyState msg="No payment method data available" /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={4}>
                        {paymentMethodData.map((_: any, i: number) => <Cell key={i} fill={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-4">
                    {paymentMethodData.map((item: any, i: number) => {
                      const total = paymentMethodData.reduce((s: number, x: any) => s + x.value, 0);
                      const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
                      return (
                        <div key={item.name}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2.5">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                              <span className="font-semibold text-sm text-slate-700">{item.name}</span>
                            </div>
                            <span className="text-xs text-slate-500 tabular-nums">{item.value} txns ({pct}%)</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Total</span>
                      <span className="font-extrabold text-slate-900">{paymentMethodData.reduce((s: number, i: any) => s + i.value, 0)} transactions</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Metrics table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h4 className="font-bold text-slate-900 text-sm">Payment Method Metrics</h4>
                <p className="text-xs text-slate-400 mt-0.5">Key metrics comparison between payment methods</p>
              </div>
              {isLoading ? (
                <div className="p-5 space-y-3">{[...Array(2)].map((_, i) => <div key={i} className="animate-pulse bg-slate-100 rounded-lg h-10" />)}</div>
              ) : (
                <>
                  <TableGrid cols="grid-cols-4" headers={["Payment Method", "Transactions", "Total Revenue", "Avg. Order Value"]} />
                  <div className="divide-y divide-slate-50">
                    {(data.paymentMethodMetrics || []).map((m: any) => (
                      <div key={m.method} className="grid grid-cols-4 gap-2 px-5 py-3.5 items-center hover:bg-slate-50/60 transition-colors">
                        <p className="text-sm font-semibold text-slate-900">{m.method}</p>
                        <p className="text-sm text-slate-600 tabular-nums">{m.count}</p>
                        <p className="text-sm font-bold text-slate-900 tabular-nums">{formatToRupees(m.revenue)}</p>
                        <p className="text-sm text-slate-600 tabular-nums">{formatToRupees(m.averageOrderValue)}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Reports;
