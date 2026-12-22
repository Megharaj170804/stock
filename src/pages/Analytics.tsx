import DashboardLayout from "@/components/DashboardLayout";
import { useEffect, useState } from "react";
import { useMonthlySalesData, useCategoryData, useProductPerformance, useDailySales, useAnalyticsSummary, usePaymentMethodData } from "@/services/analyticsService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { formatToRupees } from "@/types/inventory";
import { Activity, Layers, CreditCard, TrendingUp } from "lucide-react";

const BRAND = "#006194";
const PRODUCT_COLORS = ["#006194", "#0090D9", "#38bdf8", "#7dd3fc", "#bae6fd"];
const CATEGORY_COLORS = ["#006194", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"];
const PAYMENT_COLORS = ["#006194", "#10b981", "#f59e0b"];

const TAB_LABELS = [
  { id: "sales", label: "Sales" },
  { id: "products", label: "Products" },
  { id: "categories", label: "Categories" },
  { id: "payment", label: "Payments" },
];

const Spinner = ({ h = "h-[320px]" }: { h?: string }) => (
  <div className={`flex justify-center items-center ${h}`}>
    <div className="animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-[#006194]" />
  </div>
);

const ChartCard = ({ title, desc, children, h = "h-[320px]" }: { title: string; desc: string; children: React.ReactNode; h?: string }) => (
  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
    <h4 className="font-bold text-slate-900 text-sm mb-0.5">{title}</h4>
    <p className="text-xs text-slate-400 mb-5">{desc}</p>
    <div className={h}>{children}</div>
  </div>
);

const tooltipStyle = { borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" };

const Analytics = () => {
  const [timeRange, setTimeRange] = useState<string>("month");
  const [activeTab, setActiveTab] = useState("sales");
  const { data: salesData, isLoading: isSalesLoading } = useMonthlySalesData(timeRange);
  const { data: categoryData, isLoading: isCategoryLoading } = useCategoryData();
  const { data: productData, isLoading: isProductLoading } = useProductPerformance();
  const { data: dailySalesData, isLoading: isDailyLoading } = useDailySales();
  const { data: analyticsData, isLoading: isAnalyticsLoading } = useAnalyticsSummary(timeRange);
  const { data: paymentMethodData, isLoading: isPaymentLoading } = usePaymentMethodData();

  const kpiCards = [
    { label: "Total Revenue", icon: TrendingUp, value: isAnalyticsLoading ? null : formatToRupees(analyticsData.totalRevenue), sub: timeRange === "all" ? "All time" : `Past ${timeRange}`, color: "text-[#006194]", bg: "bg-[#006194]/10" },
    { label: "Profit Margin", icon: Activity, value: isAnalyticsLoading ? null : `${analyticsData.profitMargin.toFixed(1)}%`, sub: "Gross profit", color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Avg. Order Value", icon: Layers, value: isAnalyticsLoading ? null : formatToRupees(analyticsData.averageOrderValue), sub: "Per transaction", color: "text-violet-600", bg: "bg-violet-50" },
    { label: "Conversion Rate", icon: CreditCard, value: isAnalyticsLoading ? null : `${analyticsData.conversionRate.toFixed(1)}%`, sub: "Visitors to customers", color: "text-amber-600", bg: "bg-amber-50" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h2>
            <p className="text-sm text-slate-500">Track your business performance with detailed analytics.</p>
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
        </div>

        {/* KPI cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((k) => (
            <div key={k.label} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-start gap-3">
              <div className={`w-9 h-9 rounded-xl ${k.bg} flex items-center justify-center flex-shrink-0`}>
                <k.icon className={`h-4 w-4 ${k.color}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{k.label}</p>
                {isAnalyticsLoading ? (
                  <div className="animate-pulse bg-slate-100 rounded h-7 w-24" />
                ) : (
                  <p className={`text-xl font-extrabold ${k.color} tabular-nums`}>{k.value}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">{k.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          {TAB_LABELS.map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === t.id ? "bg-white text-[#006194] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── SALES TAB ──────────────────────────────────────────────── */}
        {activeTab === "sales" && (
          <div className="space-y-5">
            <ChartCard title="Sales Trend" desc="Revenue over time for the selected period" h="h-[320px]">
              {isSalesLoading ? <Spinner h="h-full" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={BRAND} stopOpacity={0.12} />
                        <stop offset="95%" stopColor={BRAND} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v) => [formatToRupees(v as number), "Revenue"]} contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="value" stroke={BRAND} strokeWidth={2.5} fill="url(#salesGrad)" dot={false} activeDot={{ r: 5, fill: BRAND }} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard title="Daily Sales" desc="Sales distribution by day of week" h="h-[280px]">
              {isDailyLoading ? <Spinner h="h-full" /> : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySalesData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v) => [formatToRupees(v as number), "Sales"]} contentStyle={tooltipStyle} />
                    <Bar dataKey="sales" fill={BRAND} radius={[6, 6, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </div>
        )}

        {/* ── PRODUCTS TAB ───────────────────────────────────────────── */}
        {activeTab === "products" && (
          <ChartCard title="Product Performance" desc="Revenue, cost and profit breakdown by product" h="h-[360px]">
            {isProductLoading ? <Spinner h="h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v) => [formatToRupees(v as number), ""]} contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 700 }} />
                  <Bar dataKey="revenue" name="Revenue" stackId="a" fill={BRAND} radius={[0, 0, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="cost" name="Cost" stackId="a" fill="#38bdf8" maxBarSize={32} />
                  <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}

        {/* ── CATEGORIES TAB ─────────────────────────────────────────── */}
        {activeTab === "categories" && (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
            <h4 className="font-bold text-slate-900 text-sm mb-0.5">Category Distribution</h4>
            <p className="text-xs text-slate-400 mb-6">Sales breakdown by product category</p>
            {isCategoryLoading ? <Spinner h="h-[300px]" /> : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" paddingAngle={3}>
                      {categoryData.map((_: any, i: number) => <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-3">
                  {categoryData.map((item: any, i: number) => (
                    <div key={item.name}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                          <span className="text-sm font-medium text-slate-700">{item.name}</span>
                        </div>
                        <span className="text-sm font-bold text-slate-900 tabular-nums">{item.value}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PAYMENT TAB ────────────────────────────────────────────── */}
        {activeTab === "payment" && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
              <h4 className="font-bold text-slate-900 text-sm mb-0.5">Payment Method Analysis</h4>
              <p className="text-xs text-slate-400 mb-6">Distribution of payment methods used in transactions</p>
              {isPaymentLoading ? <Spinner h="h-[300px]" /> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" paddingAngle={4}>
                        {paymentMethodData.map((_: any, i: number) => <Cell key={i} fill={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v} transactions`, "Count"]} contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-4">
                    <h5 className="text-sm font-bold text-slate-700">Payment Method Distribution</h5>
                    {paymentMethodData.map((item: any, i: number) => {
                      const total = paymentMethodData.reduce((s: number, x: any) => s + x.value, 0);
                      const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0.0";
                      return (
                        <div key={item.name}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                              <span className="text-sm font-semibold text-slate-700">{item.name}</span>
                            </div>
                            <span className="text-xs text-slate-500 tabular-nums">{item.value} ({pct}%)</span>
                          </div>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: PAYMENT_COLORS[i % PAYMENT_COLORS.length] }} />
                          </div>
                        </div>
                      );
                    })}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total</span>
                      <span className="font-extrabold text-slate-900">{paymentMethodData.reduce((s: number, i: any) => s + i.value, 0)} transactions</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Trends */}
            <ChartCard title="Payment Method Trends" desc="How payment methods have changed over time" h="h-[280px]">
              {isPaymentLoading ? <Spinner h="h-full" /> : paymentMethodData[0]?.trends ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={paymentMethodData[0]?.trends || []} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: "11px", fontWeight: 700 }} />
                    {paymentMethodData.map((item: any, i: number) => (
                      <Line key={item.name} type="monotone" dataKey={item.name} name={item.name} stroke={PAYMENT_COLORS[i % PAYMENT_COLORS.length]} strokeWidth={2} dot={false} activeDot={{ r: 5 }} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <p className="text-sm font-medium">Not enough historical data</p>
                  <p className="text-xs mt-1">Continue tracking payments to see trends over time</p>
                </div>
              )}
            </ChartCard>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
