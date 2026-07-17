import { useLocation } from "react-router-dom";
import { SidebarDesktop } from "../components/Sidebar-desktop";
import { WidgetsBar } from "../components/WidgetBar";
import { BottomNav } from "../components/BottomNav";
import type { MainLayoutProps } from "../interface/interface";

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <section
      className={`md:flex min-h-screen h-[2000px] ${isHome ? "pt-32 md:pt-36" : " md:pt-16"}`}>
      <SidebarDesktop />
      {children}
      <WidgetsBar />
      {isHome && <BottomNav />}
    </section>
  );
}
