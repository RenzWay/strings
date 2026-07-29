import { Avatar, Button } from "@heroui/react";
import { useState } from "react";
import {
  FiHome,
  FiPenTool,
  FiSearch,
  FiUser,
  FiUserPlus,
  FiLogOut,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import AddPostModal from "../pages/AddPost";
import { useAuth } from "../auth/AuthContext";
import { stringModel } from "../model/string-model";

export function SidebarDesktop() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await stringModel.logout();
    navigate("/login");
  };

  const menuItem = [
    { icon: FiHome, name: "Home", path: "/" },
    { icon: FiSearch, name: "Explore", path: "/explore" },
    { icon: FiUserPlus, name: "Follow", path: "/follow" },
    { icon: FiUser, name: "Profile", path: "/profile" },
  ];

  const displayName = (user as any)?.name || "User";
  const displayUsername = (user as any)?.username || "user";
  const displayAvatar = (user as any)?.avatar_url || "";

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-68.75 flex-none flex-col justify-between p-4 md:flex border-r border-default-100/30">
        <div className="flex flex-col gap-6">
          <header className="flex items-center gap-3 text-xl font-bold px-2">
            <Avatar className="size-9 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center">
              <Avatar.Fallback>S</Avatar.Fallback>
            </Avatar>
            <span>Strings</span>
          </header>

          <div className="flex flex-col gap-2">
            {menuItem.map((item, index) => (
              <Link
                className="no-underline text-white flex gap-4 items-center px-4 py-3 rounded-xl hover:bg-zinc-800/60 transition-colors font-medium text-lg"
                key={index}
                to={item.path}
              >
                <item.icon className="size-5" />
                <p className="m-0">{item.name}</p>
              </Link>
            ))}
          </div>

          <Button
            onClick={() => setIsOpen(true)}
            className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <FiPenTool /> Post String
          </Button>
        </div>

        {user && (
          <div className="flex flex-col gap-2 border-t border-zinc-800 pt-4">
            <div className="flex items-center gap-3 px-2">
              <Avatar className="size-10 rounded-full">
                <Avatar.Image src={displayAvatar} />
                <Avatar.Fallback>
                  {displayName[0]?.toUpperCase() || "U"}
                </Avatar.Fallback>
              </Avatar>
              <div className="flex flex-col overflow-hidden">
                <span className="font-semibold text-sm truncate">
                  {displayName}
                </span>
                <span className="text-xs text-zinc-400 truncate">
                  @{displayUsername}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors text-sm font-semibold w-full text-left"
            >
              <FiLogOut className="size-4" />
              <span>Log out</span>
            </button>
          </div>
        )}
      </aside>

      <AddPostModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
