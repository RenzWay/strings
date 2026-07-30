import { HeaderProfile } from "../components/header-desktop-other";
import { CardString } from "../components/CardString";
import { Avatar } from "@heroui/react";
import { FiCalendar, FiPlus } from "react-icons/fi";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { stringModel } from "../model/string-model";
import type { UserProfileData } from "../interface/interface";
import { auth } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { formatDate } from "../utils/dateHelper";
import { ProfileSkeleton } from "../components/ProfileSkeleton";
import { EditProfileModal } from "./EditProfile";

export default function ProfilePage() {
  const { uid } = useParams<{ uid?: string }>();
  const [pager, setPager] = useState("strings");
  const [userData, setUserData] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [followingCount, setFollowingCount] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [userLikedTweets, setUserLikedTweets] = useState<any[]>([]);
  const [userTweets, setUserTweets] = useState<any[]>([]);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);

  const currentUser = auth.currentUser;
  const targetUid = uid || currentUser?.uid;
  const isOwner = currentUser && currentUser.uid === targetUid;

  useEffect(() => {
    const fetchProfile = async (currentAuthUser: any) => {
      const activeUid = uid || currentAuthUser?.uid;
      setIsLoading(true);
      if (!activeUid) {
        setIsLoading(false);
        setUserData(null);
        setUserTweets([]);
        return;
      }

      try {
        const [profile, following, followers, tweets, likedTweets] =
          await Promise.all([
            stringModel.getCurrentUserProfile(activeUid),
            stringModel.getFollowingCount(activeUid),
            stringModel.getFollowersCount(activeUid),
            stringModel.getUserTweet(activeUid),
            stringModel.getUserLikedTweets(activeUid),
          ]);

        if (profile) {
          setUserData(profile as UserProfileData);
        } else {
          setUserData(null);
        }
        setFollowingCount(following);
        setFollowersCount(followers);
        setUserTweets(tweets);
        setUserLikedTweets(likedTweets);

        if (currentAuthUser && currentAuthUser.uid !== activeUid) {
          const followStatus = await stringModel.checkIfFollowing(
            currentAuthUser.uid,
            activeUid,
          );
          setIsFollowing(followStatus);
        }
      } catch (error) {
        console.error("Gagal mengambil data user:", error);
      } finally {
        setIsLoading(false);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      fetchProfile(currentUser);
    });

    return unsubscribe;
  }, [uid]);

  const handleToggleFollow = async () => {
    if (!currentUser) {
      alert("Kamu harus login dulu buat follow!");
      return;
    }
    if (!targetUid || isFollowLoading) return;

    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setFollowersCount((prev) => (nextState ? prev + 1 : prev - 1));

    try {
      setIsFollowLoading(true);
      await stringModel.toggleFollow(currentUser.uid, targetUid, isFollowing);
    } catch (error) {
      setIsFollowing(!nextState);
      setFollowersCount((prev) => (nextState ? prev - 1 : prev + 1));
      alert("Gagal memproses follow.");
    } finally {
      setIsFollowLoading(false);
    }
  };

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  return (
    <section className="">
      <HeaderProfile name={userData?.name} postCount={userTweets.length} />
      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        currentUserData={userData}
      />
      <div className="w-full h-36 md:h-48 bg-default-200 relative">
        {userData?.banner_url ? (
          <img
            src={userData?.banner_url}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-blue-100" />
        )}

        <div className="absolute -bottom-12 left-4 md:-bottom-14">
          <Avatar className="size-24 rounded-full">
            <Avatar.Image src={userData?.avatar_url} />
            <Avatar.Fallback>
              {userData?.name ? userData?.name[0].toUpperCase() : "None"}
            </Avatar.Fallback>
          </Avatar>
        </div>
      </div>
      <div className="flex justify-end p-3 h-14">
        {isOwner ? (
          <button
            onClick={() => setIsEditProfileModalOpen(true)}
            className="border border-default-200 hover:bg-default-100/30 px-4 py-1.5 rounded-full text-sm font-bold transition-colors"
          >
            Edit profile
          </button>
        ) : (
          <button
            onClick={handleToggleFollow}
            disabled={isFollowLoading}
            className={`px-4 py-1.5 rounded-full flex items-center gap-1 font-bold text-sm transition-all ${
              isFollowing
                ? "border border-white/30 text-white hover:bg-red-500/20 hover:text-red-500 hover:border-red-500"
                : "bg-white text-black hover:bg-gray-200"
            }`}
          >
            {isFollowing ? (
              "Following"
            ) : (
              <>
                <FiPlus size={18} /> Follow
              </>
            )}
          </button>
        )}
      </div>

      {/* Info Teks Profil (Nama, Username, Bio) */}
      <div className="px-4 mt-1 flex flex-col gap-1">
        <div>
          <h1 className="text-xl md:text-2xl font-bold leading-tight">
            {userData?.name || "Nama Pengguna"}
          </h1>
          <span className="text-sm text-default-500">
            @{userData?.username || "username"}
          </span>
        </div>

        <p className="text-[15px] text-default-900 mt-2 leading-relaxed">
          {userData?.bio || "Belum ada bio."}
        </p>

        {/* Info Tanggal Bergabung */}
        <div className="flex items-center gap-1.5 text-sm text-default-500 mt-2.5">
          <FiCalendar size={16} />
          <span>
            Joined{" "}
            {userData?.createAt
              ? formatDate(userData.createAt)
              : "Tanggal Bergabung"}
          </span>
        </div>

        {/* Info Follower/Following Angka Kecil (Opsional tapi khas X banget) */}
        <div className="flex items-center gap-4 text-sm mt-3 pb-2">
          <div className="hover:underline cursor-pointer">
            <span className="font-bold text-white">{followingCount}</span>{" "}
            <span className="text-default-500">Following</span>
          </div>
          <div className="hover:underline cursor-pointer">
            <span className="font-bold text-white">{followersCount}</span>{" "}
            <span className="text-default-500">Followers</span>
          </div>
        </div>
      </div>

      {/* =========================================================
          4. TABS BAWAH (Pilihan Tampilan Konten User)
          ========================================================= */}
      <div className="flex items-center border-b border-default-100/50 mt-2  top-16 md:top-0 backdrop-blur-md z-40">
        <button
          onClick={() => setPager("strings")}
          className={`flex-1 text-center py-3.5 text-[15px] ${pager == "strings" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} text-white`}
        >
          Strings
        </button>
        {/* <button
          onClick={() => setPager("replies")}
          className={`flex-1 text-center py-3.5 text-[15px] text-default-500 ${pager == "replies" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} hover:text-white transition-colors`}
        >
          Replies
        </button> */}
        {isOwner && (
          <button
            onClick={() => setPager("likes")}
            className={`flex-1 text-center py-3.5 text-[15px] text-default-500 ${pager == "likes" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} hover:text-white transition-colors`}
          >
            Likes
          </button>
        )}
      </div>

      {/* =========================================================
          5. DAFTAR POSTINGAN (Tinggal panggil CardString kamu yang udah jadi)
          ========================================================= */}
      <div className="flex flex-col">
        {pager === "strings" ? (
          userTweets.length > 0 ? (
            userTweets.map((tweet) => (
              <CardString
                key={tweet.id}
                id={tweet.id}
                postUid={tweet.uid}
                avatar={tweet.avatar}
                name={tweet.name}
                username={tweet.username}
                createAt={tweet.createAt}
                content={tweet.content}
                imageUrl={tweet.image_url}
                likesCount={tweet.likesCount}
                commentCount={0}
                isBookmark={false}
                isComment={false}
              />
            ))
          ) : (
            <div className="p-8 text-center text-default-500">
              Belum ada postingan.
            </div>
          )
        ) : pager === "likes" ? (
          userLikedTweets.length > 0 ? (
            userLikedTweets.map((tweet) => (
              <CardString
                key={tweet.id}
                id={tweet.id}
                postUid={tweet.uid}
                avatar={tweet.avatar}
                name={tweet.name}
                username={tweet.username}
                createAt={tweet.createAt}
                content={tweet.content}
                imageUrl={tweet.image_url}
                likesCount={tweet.likesCount}
                commentCount={0}
                isBookmark={false}
                isComment={false}
              />
            ))
          ) : (
            <div className="p-8 text-center text-default-500">
              Belum ada postingan yang disukai.
            </div>
          )
        ) : null}
      </div>
    </section>
  );
}
