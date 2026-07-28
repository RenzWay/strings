import { useState, useEffect } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../firebase/firebase";
import type {
  HeaderProfileProps,
  UserProfileData,
} from "../interface/interface";
import { stringModel } from "../model/string-model";
import { onAuthStateChanged } from "firebase/auth";

export function HeaderProfile({
  name,
  postCount,
  isLoading,
}: HeaderProfileProps) {
  const { uid } = useParams<{ uid?: string }>();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [fetchedPostCount, setFetchedPostCount] = useState<number>(0);
  const [internalLoading, setInternalLoading] = useState<boolean>(true);

  useEffect(() => {
    if (name !== undefined) {
      setInternalLoading(false);
      return;
    }

    const fetchHeaderData = async (currentAuthUser: any) => {
      const activeUid = uid || currentAuthUser?.uid;
      setInternalLoading(true);
      if (!activeUid) {
        setUserData(null);
        setFetchedPostCount(0);
        setInternalLoading(false);
        return;
      }

      try {
        const [profile, count] = await Promise.all([
          stringModel.getCurrentUserProfile(activeUid),
          stringModel.getUserPostCount(activeUid),
        ]);

        if (profile) {
          setUserData(profile as UserProfileData);
        }
        setFetchedPostCount(count);
      } catch (error) {
        console.error("Gagal memuat header profil:", error);
      } finally {
        setInternalLoading(false);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      fetchHeaderData(currentUser);
    });

    return unsubscribe;
  }, [uid, name]);

  const showLoading = isLoading || (name === undefined && internalLoading);
  const displayName = name ?? userData?.name ?? "User";
  const displayCount = postCount ?? fetchedPostCount;

  if (showLoading) {
    return (
      <header className="sticky top-0 z-50 flex w-full flex-col bg-black/80 backdrop-blur-md">
        <div className="flex w-full items-center justify-between gap-5 px-4 py-2">
          <div className="flex items-center gap-5">
            <button
              onClick={() => navigate(-1)}
              className="no-underline text-white hover:text-gray-400 bg-transparent border-none p-0 cursor-pointer flex items-center"
            >
              <FiArrowLeft size={24} />
            </button>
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
          <button
            onClick={() => navigate(-1)}
            className="no-underline text-white hover:text-gray-400 bg-transparent border-none p-0 cursor-pointer flex items-center"
          >
            <FiArrowLeft size={24} />
          </button>
          <div>
            <h4 className="m-0 text-white font-bold">{displayName}</h4>
            <p className="text-default-500 text-xs m-0">
              {displayCount} {displayCount === 1 ? "post" : "posts"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
