import { Avatar, AvatarFallback } from "@heroui/react";
import { useEffect, useState } from "react";
import { auth } from "../firebase/firebase";
import { onAuthStateChanged, type User } from "firebase/auth";
import { stringModel } from "../model/string-model";
import type { DocumentData } from "firebase/firestore";
import { MobileSidebarDrawer } from "./MobileSidebarDrawer";

export function HeaderMobile({
  pager,
  onPagerChange,
}: {
  pager: string;
  onPagerChange: (value: string) => void;
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [show, setShow] = useState(true);
  const [user, setUser] = useState<User | DocumentData | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // 1. Set data awal dari Auth dulu biar gak kelihatan kosong/logout pas refresh
        setUser(currentUser); 
        
        // 2. Ambil data profil lengkap dari Firestore
        const profileData = await stringModel.getCurrentUserProfile(
          currentUser.uid,
        );
        
        // 3. Timpa dengan data Firestore jika sudah berhasil diambil
        if (profileData) {
          setUser(profileData);
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    let accumulateScroll = 0;
    const treshold = 15;

    const handle = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - last;

      if (currentScrollY <= 10) {
        setShow(true);
        accumulateScroll = 0;
      } else {
        if (
          (delta > 0 && accumulateScroll < 0) ||
          (delta < 0 && accumulateScroll > 0)
        ) {
          accumulateScroll = 0;
        }

        accumulateScroll += delta;

        if (accumulateScroll >= treshold) {
          setShow(false);
          accumulateScroll = 0;
        } else if (accumulateScroll <= -treshold) {
          setShow(true);
          accumulateScroll = 0;
        }
      }

      last = currentScrollY;
    };

    window.addEventListener("scroll", handle);
    return () => window.removeEventListener("scroll", handle);
  }, []);

  const getButtonClass = (value: string) =>
    pager === value
      ? "font-semibold underline decoration-2 decoration-blue-500"
      : "text-gray-500";

  const displayAvatar = (user as any)?.avatar_url || (user as any)?.photoURL || auth.currentUser?.photoURL;
  const displayName = (user as any)?.name || (user as any)?.displayName || auth.currentUser?.displayName || "User";
  const fallbackLetter = displayName.substring(0, 2).toUpperCase();

  return (
    <>
      <header
        className={`fixed md:hidden top-0 left-0 z-50 w-full bg-white/10 backdrop-blur-md border-b border-white/20 duration-500 ${
          show ? "translate-y-0" : "-translate-y-full"
        }`}>
        <div className="flex items-center justify-between px-5 py-4">
          <button onClick={() => setIsDrawerOpen((prev) => !prev)}>
            <Avatar className="size-8 rounded-full">
              <Avatar.Image
                alt={displayName}
                src={displayAvatar}
              />
              <Avatar.Fallback>
                {fallbackLetter}
              </Avatar.Fallback>
            </Avatar>
          </button>
          <p className="text-center font-bold text-2xl">S</p>
          <div className="w-10 h-10"> </div>
        </div>

        <div className="flex justify-evenly border-b px-2 pb-2 md:justify-center md:gap-8">
          <button
            type="button"
            onClick={() => onPagerChange("for-you")}
            aria-pressed={pager === "for-you"}
            className={`${getButtonClass("for-you")} px-3 py-2 transition-colors`}>
            For You
          </button>
          <button
            type="button"
            onClick={() => onPagerChange("following")}
            aria-pressed={pager === "following"}
            className={`${getButtonClass(
              "following",
            )} px-3 py-2 transition-colors`}>
            Following
          </button>
        </div>
      </header>

      <MobileSidebarDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        userData={user}
      />
    </>
  );
}