import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Package, BarChart2, CreditCard, Plus, FileText, AlertTriangle as AlertIcon, Users, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, onSnapshot, where, Timestamp } from "firebase/firestore";
import { formatToRupees } from "@/types/inventory";

const Dashboard = () => {
  const { userData } = useAuth();
  const [salesData, setSalesData] = useState<any[]>([]);
  const [yearlyData, setYearlyData] = useState<any[]>([]);
  const [chartPeriod, setChartPeriod] = useState<"6months" | "yearly">("6months");
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<any[]>([]);
  const [inventoryCount, setInventoryCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [growth, setGrowth] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const currentDate = new Date();
    const previousMonthDate = new Date();
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);

    const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const previousMonthStart = new Date(previousMonthDate.getFullYear(), previousMonthDate.getMonth(), 1);

    const unsubSales = onSnapshot(
      query(collection(db, "sales"), where("timestamp", ">=", Timestamp.fromDate(currentMonthStart))),
      (snapshot) => {
        let revenue = 0;
        let count = 0;
        snapshot.forEach((doc) => {
          const data = doc.data();
          revenue += data.total || 0;
          count++;
        });
        setTotalRevenue(revenue);
        setSalesCount(count);
      }
    );

    onSnapshot(
      query(
        collection(db, "sales"),
        where("timestamp", ">=", Timestamp.fromDate(previousMonthStart)),
        where("timestamp", "<", Timestamp.fromDate(currentMonthStart))
      ),
      (snapshot) => {
        let previousRevenue = 0;
        snapshot.forEach((doc) => {
          previousRevenue += doc.data().total || 0;
        });
        if (previousRevenue > 0) {
          const growthRate = ((totalRevenue - previousRevenue) / previousRevenue) * 100;
          setGrowth(parseFloat(growthRate.toFixed(1)));
        }
      }
    );

    const unsubInventory = onSnapshot(collection(db, "inventory"), (snapshot) => {
      setInventoryCount(snapshot.size);
    });

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Last 6 months buckets
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      last6Months.push({ name: monthNames[date.getMonth()], month: date.getMonth(), year: date.getFullYear() });
    }

    // Full 12 months buckets (Jan → Dec of current year)
    const currentYear = new Date().getFullYear();
    const allMonths = monthNames.map((name, idx) => ({ name, month: idx, year: currentYear }));

    const unsubChartData = onSnapshot(
      query(collection(db, "sales"), orderBy("timestamp", "desc")),
      (snapshot) => {
        // 6-month aggregation
        const monthlySales = last6Months.map((m) => ({ name: m.name, sales: 0 }));
        // yearly aggregation
        const annualSales = allMonths.map((m) => ({ name: m.name, sales: 0 }));

        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data.timestamp) {
            const saleDate = data.timestamp.toDate();
            const saleMonth = saleDate.getMonth();
            const saleYear = saleDate.getFullYear();

            // 6-month
            last6Months.forEach((month, index) => {
              if (month.month === saleMonth && month.year === saleYear) {
                monthlySales[index].sales += data.total || 0;
              }
            });

            // yearly (current year only)
            if (saleYear === currentYear) {
              annualSales[saleMonth].sales += data.total || 0;
            }
          }
        });

        setSalesData(monthlySales);
        setYearlyData(annualSales);
      }
    );

    const unsubTopProducts = onSnapshot(query(collection(db, "sales")), (snapshot) => {
      const productSales: { [key: string]: number } = {};
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.items && Array.isArray(data.items)) {
          data.items.forEach((item: any) => {
            productSales[item.name] = (productSales[item.name] || 0) + (item.total || 0);
          });
        }
      });
      const topProductsArray = Object.keys(productSales)
        .map((name) => ({ name, value: productSales[name] }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 4);
      setTopProducts(topProductsArray);
    });

    const unsubPaymentMethods = onSnapshot(query(collection(db, "sales")), (snapshot) => {
      const paymentMethodCounts: { [key: string]: number } = { Cash: 0, Online: 0 };
      snapshot.forEach((doc) => {
        let pm = doc.data().paymentMethod || "Cash";
        pm = pm.toLowerCase() === "cash" ? "Cash" : "Online";
        paymentMethodCounts[pm] = (paymentMethodCounts[pm] || 0) + 1;
      });
      setPaymentMethodData(Object.keys(paymentMethodCounts).map((m) => ({ name: m, value: paymentMethodCounts[m] })));
      setIsLoading(false);
    });

    return () => {
      unsubSales();
      unsubInventory();
      unsubChartData();
      unsubTopProducts();
      unsubPaymentMethods();
    };
  }, [totalRevenue]);

  const COLORS = ["#006194", "#0090D9", "#38bdf8", "#7dd3fc"];
  const PAYMENT_COLORS = ["#006194", "#10b981"];

  const totalPayments = paymentMethodData.reduce((s, i) => s + i.value, 0);
  const navigate = useNavigate();

  const QuickAction = ({ icon: Icon, label, path, color }: { icon: any; label: string; path: string; color: string }) => (
    <button
      onClick={() => navigate(path)}
      className="flex items-center gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm hover:shadow-md hover:border-[#006194]/20 transition-all group"
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <span className="text-sm font-semibold text-slate-700 group-hover:text-[#006194] transition-colors">{label}</span>
    </button>
  );

  const StatCard = ({
    title, value, sub, icon: Icon, iconBg, badge, badgeUp,
  }: {
    title: string; value: string; sub?: string; icon: any; iconBg: string; badge?: string; badgeUp?: boolean;
  }) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 group">
      <div className="flex justify-between items-start mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="h-[18px] w-[18px]" />
        </div>
        {badge && (
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${badgeUp ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
            {badgeUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {badge}
          </div>
        )}
      </div>
      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
      <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1.5">{sub}</p>}
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-8 p-1">
        {/* Page Header */}
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h2>
          <p className="text-sm text-slate-500">
            Welcome back, <span className="font-semibold text-[#006194]">{userData?.email?.split("@")[0] || (userData?.role === "admin" ? "Administrator" : "Employee")}</span>. Here's your business overview.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <QuickAction icon={Plus} label="New Sale" path="/sales" color="bg-[#006194]/10 text-[#006194]" />
          <QuickAction icon={Package} label="Inventory" path="/inventory" color="bg-emerald-50 text-emerald-600" />
          <QuickAction icon={AlertIcon} label="Stock Alerts" path="/stock-alerts" color="bg-red-50 text-red-500" />
          <QuickAction icon={FileText} label="Reports" path="/reports" color="bg-violet-50 text-violet-600" />
          {userData?.role === "admin" && <QuickAction icon={Users} label="Users" path="/users" color="bg-amber-50 text-amber-600" />}
          {userData?.role === "admin" && <QuickAction icon={Activity} label="Activity Log" path="/activity-log" color="bg-slate-100 text-slate-600" />}
        </div>

        {/* KPI Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="lg:col-span-2">
            <StatCard
              title="Total Revenue"
              value={formatToRupees(totalRevenue)}
              icon={DollarSign}
              iconBg="bg-[#006194]/10 text-[#006194]"
              badge={`${growth > 0 ? "+" : ""}${growth}%`}
              badgeUp={growth >= 0}
              sub="Compared to last month"
            />
          </div>
          <StatCard
            title="Sales This Month"
            value={`+${salesCount}`}
            icon={ShoppingCart}
            iconBg="bg-slate-100 text-slate-500"
            sub="Active transactions"
          />
          <StatCard
            title="Inventory Items"
            value={`${inventoryCount}`}
            icon={Package}
            iconBg="bg-slate-100 text-slate-500"
            sub="Total items in stock"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Bar Chart — Monthly Sales */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Sales Cycle Performance</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {chartPeriod === "6months" ? "Monthly revenue trends · last 6 months" : `Monthly revenue trends · ${new Date().getFullYear()}`}
                </p>
              </div>
              <div className="flex p-1 bg-slate-100 rounded-lg gap-1">
                <button
                  onClick={() => setChartPeriod("6months")}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all ${
                    chartPeriod === "6months"
                      ? "bg-white text-[#006194] shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  6 Months
                </button>
                <button
                  onClick={() => setChartPeriod("yearly")}
                  className={`px-3 py-1.5 text-[11px] font-bold rounded-md transition-all ${
                    chartPeriod === "yearly"
                      ? "bg-white text-[#006194] shadow-sm"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Yearly
                </button>
              </div>
            </div>
            {isLoading ? (
              <div className="flex justify-center items-center h-[220px]">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#006194]" />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartPeriod === "6months" ? salesData : yearlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{
                      fontSize: 10,
                      fontWeight: 700,
                      fill: "#94a3b8",
                    }}
                    tickFormatter={(value) => value.toUpperCase()}
                    axisLine={false}
                    tickLine={false}
                  />                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value) => [formatToRupees(value as number), "Revenue"]} contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,97,148,0.08)", fontSize: "12px" }} />
                  <Bar dataKey="sales" fill="#006194" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Pie Chart — Top Products */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col">
            <div className="mb-5">
              <h4 className="font-bold text-slate-900 text-sm">Top Products</h4>
              <p className="text-xs text-slate-400 mt-0.5">Sales value distribution</p>
            </div>
            {isLoading ? (
              <div className="flex justify-center items-center flex-1 h-[220px]">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#006194]" />
              </div>
            ) : topProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center flex-1 h-[220px] text-slate-400">
                <BarChart2 className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-xs">No product data yet</p>
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={topProducts} cx="50%" cy="50%" innerRadius={45} outerRadius={72} dataKey="value" paddingAngle={3}>
                      {topProducts.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [formatToRupees(value as number), "Revenue"]} contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2.5">
                  {topProducts.map((item, index) => {
                    const total = topProducts.reduce((s, i) => s + i.value, 0);
                    const pct = total > 0 ? ((item.value / total) * 100).toFixed(0) : 0;
                    return (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="text-xs font-medium text-slate-600 truncate max-w-[120px]">{item.name}</span>
                        </div>
                        <span className="text-xs font-bold text-slate-900">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Payment Methods</h4>
              <p className="text-xs text-slate-400 mt-0.5">Distribution across all transactions</p>
            </div>
            <div className="w-9 h-9 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          {isLoading ? (
            <div className="flex justify-center items-center h-[200px]">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#006194]" />
            </div>
          ) : paymentMethodData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-slate-400">
              <CreditCard className="h-8 w-8 mb-2 opacity-40" />
              <p className="text-xs">No payment data yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={paymentMethodData} cx="50%" cy="50%" innerRadius={55} outerRadius={82} dataKey="value" paddingAngle={4}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {paymentMethodData.map((_, index) => (
                        <Cell key={`pm-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "0.75rem", border: "1px solid #e2e8f0", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-4">
                {paymentMethodData.map((item, index) => {
                  const pct = totalPayments > 0 ? ((item.value / totalPayments) * 100).toFixed(1) : "0.0";
                  return (
                    <div key={item.name}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: PAYMENT_COLORS[index % PAYMENT_COLORS.length] }} />
                          <span className="font-semibold text-sm text-slate-700">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{item.value}</span>
                          <span className="text-xs text-slate-400">({pct}%)</span>
                        </div>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: PAYMENT_COLORS[index % PAYMENT_COLORS.length] }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Total Transactions</span>
                  <span className="font-extrabold text-slate-900">{totalPayments}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
