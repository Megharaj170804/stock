
import { SidebarProvider, useSidebar } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { Menu, PanelLeft } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardContent = ({ children }: { children: React.ReactNode }) => {
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen flex w-full bg-slate-50">
      <AppSidebar />

      {/* Desktop collapsed-sidebar toggle (only when sidebar is folded) */}
      <DesktopCollapseToggle />

      <main className="flex-1 overflow-auto flex flex-col">
        {/* Mobile top bar — INLINED so content flows below it, no overlap */}
        {isMobile && <MobileTopBar />}

        <div className="flex-1 container py-6 px-4 md:px-6 animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

/** 
 * On mobile: a sticky top bar that holds the nav toggle.
 * Because it lives IN the document flow (not fixed), the page content
 * always starts below it — no text overlap issue.
 */
const MobileTopBar = () => {
  const { setOpenMobile } = useSidebar();

  return (
    <div className="sticky top-0 z-40 flex items-center gap-3 px-4 py-3 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      {/* Branded toggle pill */}
      <button
        onClick={() => setOpenMobile(true)}
        aria-label="Open navigation"
        className="flex items-center gap-2 pl-2 pr-3 py-1.5
          bg-slate-50 border border-slate-200 rounded-xl
          hover:bg-white hover:border-[#006194]/30 hover:shadow-sm
          transition-all duration-200 group"
      >
        {/* SE brand badge */}
        <div className="w-6 h-6 rounded-lg bg-[#006194] group-hover:bg-[#005280] flex items-center justify-center flex-shrink-0 transition-colors">
          <span className="text-white text-[9px] font-extrabold leading-none tracking-tight">SE</span>
        </div>
        <Menu className="h-4 w-4 text-slate-400 group-hover:text-[#006194] transition-colors" />
      </button>

      {/* App name shown in top bar so header always looks clean */}
      <span className="text-sm font-bold text-slate-700 tracking-tight">StockEase</span>
    </div>
  );
};

/**
 * Desktop only: shows a small toggle button when the sidebar is collapsed.
 * Still uses fixed positioning on desktop because there's no overlap risk there.
 */
const DesktopCollapseToggle = () => {
  const { state, toggleSidebar } = useSidebar();
  const isMobile = useIsMobile();

  if (isMobile || state === 'expanded') return null;

  return (
    <button
      onClick={toggleSidebar}
      aria-label="Expand sidebar"
      className="fixed left-3 top-3 z-50 flex items-center gap-2 pl-2 pr-3 py-1.5
        bg-white/90 backdrop-blur-sm border border-slate-200 rounded-xl shadow-md
        hover:shadow-lg hover:border-[#006194]/30 hover:bg-white
        transition-all duration-200 group"
    >
      <div className="w-6 h-6 rounded-lg bg-[#006194] group-hover:bg-[#005280] flex items-center justify-center flex-shrink-0 transition-colors">
        <span className="text-white text-[9px] font-extrabold leading-none tracking-tight">SE</span>
      </div>
      <PanelLeft className="h-4 w-4 text-slate-400 group-hover:text-[#006194] transition-colors" />
    </button>
  );
};

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <SidebarProvider>
      <DashboardContent>
        {children}
      </DashboardContent>
    </SidebarProvider>
  );
};

export default DashboardLayout;
