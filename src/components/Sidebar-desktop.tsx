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
    <aside className="sticky top-0 hidden h-screen w-[275px] flex-none flex-col p-4 md:flex">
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
