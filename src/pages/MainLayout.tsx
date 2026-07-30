import { useLocation } from "react-router-dom";
import { SidebarDesktop } from "../components/Sidebar-desktop";
import { WidgetsBar, type WidgetVariant } from "../components/WidgetBar";
import { BottomNav } from "../components/BottomNav";
import type { MainLayoutProps } from "../interface/interface";

import { FloatingActionButton } from "../components/FAB";
import { useFollowNotification } from "../utils/notification/Notification";

type LayoutRouteConfig = {
  showChrome: boolean;
  showBottomNav: boolean;
  showFab: boolean;
  widgetVariant?: WidgetVariant;
};

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  // const navigate = useNavigate();
  const isHome = location.pathname === "/";

  useFollowNotification();

  const isLoginPage = location.pathname.startsWith("/login");
  const isProfilePage = location.pathname.startsWith("/profile");
  const isDetailPage = location.pathname.startsWith("/tweet");
  const isBookmarkPage = location.pathname.startsWith("/bookmark");
  const isTestPage = location.pathname.startsWith("/test");

  const routeConfig: LayoutRouteConfig = {
    showChrome: !(isLoginPage || isTestPage),
    showBottomNav: !(
      isLoginPage ||
      isProfilePage ||
      isDetailPage ||
      isBookmarkPage ||
      isTestPage
    ),
    showFab: !(isLoginPage || isDetailPage || isBookmarkPage || isTestPage),
    widgetVariant: location.pathname.startsWith("/explore")
      ? "search"
      : "default",
  };

  return (
    <section className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl">
        {routeConfig.showChrome && <SidebarDesktop />}
        <main
          className={
            routeConfig.showChrome
              ? `min-w-0 flex-1 border-x border-default-100/50 ${
                  routeConfig.showBottomNav ? "pb-20" : ""
                } md:max-w-160 ${isHome ? "pt-32 md:pt-0" : ""}`
              : "flex min-h-screen min-w-0 flex-1 items-center justify-center px-6 py-10"
          }
        >
          {children}
        </main>
        {routeConfig.showChrome && (
          <WidgetsBar variant={routeConfig.widgetVariant} />
        )}
      </div>
      {routeConfig.showFab && <FloatingActionButton />}
      {routeConfig.showBottomNav && (
        <>
          <BottomNav />
        </>
      )}
    </section>
  );
}
