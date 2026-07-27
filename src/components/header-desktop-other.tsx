import { useState, useEffect } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";
import { auth } from "../firebase/firebase";
import type { UserProfileData } from "../interface/interface";
import { stringModel } from "../model/string-model";
import { onAuthStateChanged } from "firebase/auth";

export function HeaderProfile() {
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [postCount, setPostCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      if (!currentUser) {
        setUserData(null);
        setPostCount(0);
        setIsLoading(false);
        return;
      }

      try {
        const [profile, count] = await Promise.all([
          stringModel.getCurrentUserProfile(currentUser.uid),
          stringModel.getUserPostCount(currentUser.uid),
        ]);

        if (profile) {
          setUserData(profile as UserProfileData);
        }
        setPostCount(count);
      } catch (error) {
        console.error("Gagal memuat header profil:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    return (
      <header className="sticky top-0 z-50 flex w-full flex-col bg-black/80 backdrop-blur-md">
        <div className="flex w-full items-center justify-between gap-5 px-4 py-2">
          <div className="flex items-center gap-5">
            <Link
              className="no-underline text-white hover:text-gray-700"
              to="/"
            >
              <FiArrowLeft size={24} />
            </Link>
            <div className="flex flex-col gap-1.5 py-1">
              <div className="h-4 w-28 bg-zinc-700/70 rounded-md animate-pulse" />
              <div className="h-3 w-16 bg-zinc-700/40 rounded-md animate-pulse" />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 flex w-full flex-col bg-black/80 backdrop-blur-md">
      <div className="flex w-full items-center justify-between gap-5 px-4 py-2">
        <div className="flex items-center gap-5">
          <Link className="no-underline text-white hover:text-gray-700" to="/">
            <FiArrowLeft size={24} />
          </Link>
          <div>
            <h4 className="m-0 text-white font-bold">{userData?.name || "User"}</h4>
            <p className="text-default-500 text-xs m-0">
              {postCount} {postCount === 1 ? "post" : "posts"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
