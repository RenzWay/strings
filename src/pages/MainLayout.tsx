import { useLocation } from "react-router-dom";
import { SidebarDesktop } from "../components/Sidebar-desktop";
import { WidgetsBar } from "../components/WidgetBar";
import { BottomNav } from "../components/BottomNav";
import type { MainLayoutProps } from "../interface/interface";

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <section className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        <SidebarDesktop />
        <main
          className={`min-w-0 flex-1 border-x border-default-100/50 pb-20 md:max-w-160 ${
            isHome ? "pt-32 md:pt-0" : ""
          }`}>
          {children}
        </main>
        <WidgetsBar />
      </div>
      <BottomNav />
      {/* {isHome && <BottomNav />} */}
    </section>
  );
}
