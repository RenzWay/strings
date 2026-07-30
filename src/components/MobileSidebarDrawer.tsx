import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import type { MobileSidebarDrawerProps } from "../interface/interface";
import { stringModel } from "../model/string-model";
import { Avatar } from "@heroui/react";
import { LuUser, LuBookmark, LuSettings, LuLogOut } from "react-icons/lu";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";

export function MobileSidebarDrawer({
  isOpen,
  onClose,
  userData,
}: MobileSidebarDrawerProps) {
  const navigate = useNavigate();
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (isOpen && currentUser) {
      Promise.all([
        stringModel.getFollowingCount(currentUser.uid),
        stringModel.getFollowersCount(currentUser.uid),
      ]).then(([following, followers]) => {
        setFollowersCount(followers);
        setFollowingCount(following);
      });
    }
  }, [isOpen, currentUser]);

  const handleLogout = async () => {
    await stringModel.logout();
    onClose();
    navigate("/login");
  };

  const handleNavigate = (path: string) => {
    if (currentUser) {
      navigate(path);
    } else {
      navigate("/login");
    }
    onClose();
  };

  const displayName =
    userData?.name || currentUser?.displayName || "Guest User";
  const displayUsername = userData?.username || "guest";
  const displayAvatar =
    userData?.avatar_url ||
    currentUser?.photoURL ||
    "https://img.heroui.chat/image/avatar?w=400&h=400&u=3";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-80"
          />
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="m-0 max-w-xs w-full h-full fixed left-0 top-0 bg-black border-r border-default-100/30 text-white z-85"
          >
            <div className="p-5 flex flex-col justify-between h-full">
              {/* Top Section: User Profile */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <Avatar
                    className="size-10 rounded-full cursor-pointer"
                    onClick={() => handleNavigate(`/profile`)}
                  >
                    <Avatar.Image src={displayAvatar} />
                    <Avatar.Fallback>
                      {displayName[0]?.toUpperCase() || "G"}
                    </Avatar.Fallback>
                  </Avatar>

                  <div onClick={onClose}>
                    <FiX size={24} />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span className="font-bold text-lg leading-tight">
                    {displayName}
                  </span>
                  <span className="text-sm text-default-500">
                    @{displayUsername}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-sm pt-1">
                  <div>
                    <span className="font-bold text-white">
                      {followingCount}
                    </span>
                    <span className="text-default-500"> Following </span>
                  </div>
                  <div>
                    <span className="font-bold text-white">
                      {followersCount}
                    </span>
                    <span className="text-default-500"> Followers </span>
                  </div>
                </div>
              </div>

              {/* Middle Section: Navigation */}
              <div className="grow flex flex-col gap-2 mt-8">
                <button
                  onClick={() => handleNavigate(`/profile`)}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-default-100/20 transition-colors text-left font-semibold text-lg"
                >
                  <LuUser size={24} />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() => handleNavigate("/bookmarks")}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-default-100/20 transition-colors text-left font-semibold text-lg"
                >
                  <LuBookmark size={24} />
                  <span>Bookmarks</span>
                </button>

                <button
                  onClick={() => handleNavigate("/settings")}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-default-100/20 transition-colors text-left font-semibold text-lg"
                >
                  <LuSettings size={24} />
                  <span>Settings</span>
                </button>
              </div>

              {/* Bottom Section: Logout */}
              <div className="pt-4">
                {currentUser && (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-4 p-3 w-full rounded-xl hover:bg-red-500/10 text-red-500 transition-colors text-left font-semibold"
                  >
                    <LuLogOut size={22} />
                    <span>Log out</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
