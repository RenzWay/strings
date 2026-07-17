import { Link, useLocation } from "react-router-dom";
import { FiHome, FiSearch, FiUser } from "react-icons/fi";

export function BottomNav() {
  const location = useLocation();
  const navItems = [
    { path: "/", icon: FiHome },
    { path: "/explore", icon: FiSearch },
    { path: "/profile", icon: FiUser },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-8 bg-black/60 backdrop-blur-xl border-t border-default-100/30 h-16">
      {navItems.map((item, index) => {
        const isActive = item.path === location.pathname;
        return (
          <Link
            key={index}
            to={item.path}
            className={`flex items-center justify-center p-2 rounded-full transition-colors ${
              isActive ? "text-sky-500" : "text-default-500 hover:text-white"
            }`}>
            <item.icon size={24} />
          </Link>
        );
      })}
    </nav>
  );
}
