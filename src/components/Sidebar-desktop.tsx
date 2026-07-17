import { Avatar, Button } from "@heroui/react";
import {
  FiHome,
  FiPenTool,
  FiSearch,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { Link } from "react-router-dom";

export function SidebarDesktop() {
  const menuItem = [
    { icon: FiHome, name: "Home", path: "/" },
    { icon: FiSearch, name: "Explore", path: "/explore" },
    { icon: FiUserPlus, name: "Follow", path: "/follow" },
    { icon: FiUser, name: "Profile", path: "/profile" },
  ];

  return (
    <aside className="hidden md:flex md:w-68.75 flex-col p-4 border-r border-default-100/50 sticky top-0 h-screen">
      <header className="flex gap-4">
        <Avatar>
          <Avatar.Fallback>S</Avatar.Fallback>
        </Avatar>
        Strings
      </header>

      <div>
        {menuItem.map((item, index) => (
          <Link
            className="no-underline text-white flex gap-4 items-center justify-center"
            key={index}
            to={item.path}>
            <item.icon />
            <p>{item.name}</p>
          </Link>
        ))}
      </div>

      <Button className="w-full mt-5">
        <FiPenTool /> Post String
      </Button>
    </aside>
  );
}
