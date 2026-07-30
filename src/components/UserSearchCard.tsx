import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Avatar } from "@heroui/react";
import { auth } from "../firebase/firebase";
import { stringModel } from "../model/string-model";

type UserSearchCardProps = {
  uid: string;
  name: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
};

export function UserSearchCard({
  uid,
  name,
  username,
  avatarUrl,
  bio,
}: UserSearchCardProps) {
  const currentUser = auth.currentUser;
  const isCurrentUser = currentUser?.uid === uid;

  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const checkFollow = async () => {
      if (!currentUser || isCurrentUser) return;
      try {
        const following = await stringModel.checkIfFollowing(
          currentUser.uid,
          uid,
        );
        if (isMounted) setIsFollowing(following);
      } catch (err) {
        console.error("Error checking follow status in search card:", err);
      }
    };
    checkFollow();
    return () => {
      isMounted = false;
    };
  }, [currentUser, uid, isCurrentUser]);

  const handleFollowToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentUser) {
      alert("Kamu harus login dulu untuk mengikuti pengguna ini!");
      return;
    }
    if (isLoading) return;

    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setIsLoading(true);

    try {
      await stringModel.toggleFollow(currentUser.uid, uid, isFollowing);
    } catch (err) {
      setIsFollowing(!nextState);
      alert("Gagal memperbarui status ikuti.");
    } finally {
      setIsLoading(false);
    }
  };

  const profileLink = isCurrentUser ? "/profile" : `/profile/${uid}`;

  return (
    <Link
      to={profileLink}
      className="flex items-start justify-between gap-3 border-b border-neutral-800/80 p-4 transition-colors hover:bg-neutral-900/50"
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <Avatar className="size-11 shrink-0">
          <Avatar.Image src={avatarUrl || ""} alt={name} />
          <Avatar.Fallback>
            {name ? name[0].toUpperCase() : "U"}
          </Avatar.Fallback>
        </Avatar>

        <div className="flex flex-col min-w-0 leading-tight">
          <span className="font-bold text-white hover:underline truncate text-sm md:text-base">
            {name}
          </span>
          <span className="text-xs md:text-sm text-neutral-400 truncate">
            @{username}
          </span>

          {bio && (
            <p className="mt-1.5 text-xs md:text-sm text-neutral-300 line-clamp-2 leading-snug">
              {bio}
            </p>
          )}
        </div>
      </div>

      {!isCurrentUser && (
        <button
          onClick={handleFollowToggle}
          disabled={isLoading}
          className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
            isFollowing
              ? "border border-neutral-700 bg-transparent text-white hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400"
              : "bg-white text-black hover:bg-neutral-200"
          }`}
        >
          {isFollowing ? "Following" : "Follow"}
        </button>
      )}
    </Link>
  );
}
