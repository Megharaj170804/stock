import { useAuth } from "@/context/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { logoutUser } from "@/lib/firebase";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  Package,
  Users,
  User,
  ChartBar,
  FileText,
  Settings,
  Home,
  LogOut,
  AlertTriangle,
  Building,
  Activity,
} from "lucide-react";
import { useIsMobile, useSwipeGesture } from "@/hooks/use-mobile";

const NAV_MAIN = [
  { label: "Dashboard", path: "/dashboard", icon: Home },
  { label: "Inventory", path: "/inventory", icon: Package },
  { label: "Sales", path: "/sales", icon: ShoppingCart },
  { label: "Reports", path: "/reports", icon: FileText },
];

const NAV_INVENTORY = [
  { label: "Stock Alerts", path: "/stock-alerts", icon: AlertTriangle },
  { label: "Suppliers", path: "/suppliers", icon: Building },
];

const NAV_ADMIN = [
  { label: "Activity Log", path: "/activity-log", icon: Activity },
  { label: "Users", path: "/users", icon: Users },
  { label: "Analytics", path: "/analytics", icon: ChartBar },
  { label: "Settings", path: "/settings", icon: Settings },
];

const GroupLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="px-3 mb-1 mt-2 text-[9px] font-extrabold tracking-[0.12em] text-slate-400 uppercase select-none">
    {children}
  </p>
);

export default function AppSidebar() {
  const { userData } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const { setOpenMobile } = useSidebar();

  useSwipeGesture(
    () => { if (isMobile) setOpenMobile(true); },
    () => { if (isMobile) setOpenMobile(false); }
  );

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast({ title: "Logged out", description: "Successfully logged out of your account." });
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast({ title: "Logout Failed", description: "There was an error logging out.", variant: "destructive" });
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) setOpenMobile(false);
  };

  const isAdmin = userData?.role === "admin";
  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({ item }: { item: { label: string; path: string; icon: any } }) => {
    const active = isActive(item.path);
    const Icon = item.icon;
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={() => handleNavigation(item.path)}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all w-full
            ${active
              ? "bg-[#006194] text-white shadow-sm"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            }`}
        >
          <Icon className={`h-4 w-4 flex-shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
          <span>{item.label}</span>
          {active && item.path === "/stock-alerts" && (
            <span className="ml-auto w-2 h-2 rounded-full bg-white/60" />
          )}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  const userInitial = userData?.email?.charAt(0).toUpperCase() ?? "U";

  return (
    <Sidebar className="border-r-0 shadow-[1px_0_0_0_#e2e8f0]">
      {/* Logo */}
      <SidebarHeader className="px-4 pt-5 pb-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => handleNavigation("/dashboard")}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-lg bg-[#006194] flex items-center justify-center shadow-sm group-hover:bg-[#005280] transition-colors">
              <Package className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-[15px] font-extrabold text-slate-900 tracking-tight">StockEase</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Inventory Suite</p>
            </div>
          </button>
          <SidebarTrigger className="text-slate-400 hover:text-slate-600" />
        </div>
      </SidebarHeader>

      {/* Nav */}
      <SidebarContent className="px-3 pb-4">
        {/* Main */}
        <SidebarGroup className="p-0">
          <GroupLabel>Main Menu</GroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {NAV_MAIN.map((item) => <NavItem key={item.path} item={item} />)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Inventory Management */}
        <SidebarGroup className="p-0 mt-3">
          <GroupLabel>Inventory</GroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-0.5">
              {NAV_INVENTORY.map((item) => <NavItem key={item.path} item={item} />)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin */}
        {isAdmin && (
          <SidebarGroup className="p-0 mt-3">
            <GroupLabel>Admin</GroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-0.5">
                {NAV_ADMIN.map((item) => <NavItem key={item.path} item={item} />)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* Footer → user card */}
      <SidebarFooter className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-slate-50 transition-colors group">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-lg bg-[#006194]/10 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-[#006194]">{userInitial}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">{userData?.email}</p>
            <p className="text-[10px] text-slate-400 capitalize tracking-wide">{userData?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="p-1.5 text-slate-300 hover:text-red-400 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
