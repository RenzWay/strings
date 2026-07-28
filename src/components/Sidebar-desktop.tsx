import { Avatar, Button } from "@heroui/react";
import { useState } from "react";
import {
  FiHome,
  FiPenTool,
  FiSearch,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import AddPostModal from "../pages/AddPost";

export function SidebarDesktop() {
  const [isOpen, setIsOpen] = useState(false);
  const menuItem = [
    { icon: FiHome, name: "Home", path: "/" },
    { icon: FiSearch, name: "Explore", path: "/explore" },
    { icon: FiUserPlus, name: "Follow", path: "/follow" },
    { icon: FiUser, name: "Profile", path: "/profile" },
  ];

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-68.75 flex-none flex-col p-4 md:flex">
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
              to={item.path}
            >
              <item.icon />
              <p>{item.name}</p>
            </Link>
          ))}
        </div>

        <Button onClick={() => setIsOpen(true)} className="w-full mt-5">
          <FiPenTool /> Post String
        </Button>
      </aside>

      <AddPostModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
