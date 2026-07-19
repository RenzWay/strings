import { HeaderProfile } from "../components/header-desktop-other";
import { CardString } from "../components/CardString";
import { Avatar } from "@heroui/react";
import { FiCalendar } from "react-icons/fi";
import { useState } from "react";

export default function ProfilePage() {
  const [pager, setPager] = useState("strings");
  const mockBanner = "";
  const mockAvatar = "";
  
  return (
    <section className="">
      <HeaderProfile />
      <div className="w-full h-36 md:h-48 bg-default-200 relative">
        {mockBanner ? (
          <img
            src={mockBanner}
            alt="Banner"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-blue-100" />
        )}

        <div className="absolute -bottom-12 left-4 md:-bottom-14">
          <Avatar className="size-24 rounded-full">
            <Avatar.Image src="https://img.heroui.chat/image/avatar?w=400&h=400&u=3" />
            <Avatar.Fallback>{mockAvatar}</Avatar.Fallback>
          </Avatar>
        </div>
      </div>
      <div className="flex justify-end p-3 h-14">
        <button className="border border-default-200 hover:bg-default-100/30 px-4 py-1.5 rounded-full text-sm font-bold transition-colors">
          Edit profile
        </button>
      </div>

      {/* Info Teks Profil (Nama, Username, Bio) */}
      <div className="px-4 mt-1 flex flex-col gap-1">
        <div>
          <h1 className="text-xl md:text-2xl font-bold leading-tight">
            John Doe
          </h1>
          <span className="text-sm text-default-500">@johndoe</span>
        </div>

        <p className="text-[15px] text-default-900 mt-2 leading-relaxed">
          Ini adalah bio profil kustom proyek String saya. Desainnya digabung
          langsung mobile dan desktop!
        </p>

        {/* Info Tanggal Bergabung */}
        <div className="flex items-center gap-1.5 text-sm text-default-500 mt-2.5">
          <FiCalendar size={16} />
          <span>Joined July 2026</span>
        </div>

        {/* Info Follower/Following Angka Kecil (Opsional tapi khas X banget) */}
        <div className="flex items-center gap-4 text-sm mt-3 pb-2">
          <div className="hover:underline cursor-pointer">
            <span className="font-bold text-white">128</span>{" "}
            <span className="text-default-500">Following</span>
          </div>
          <div className="hover:underline cursor-pointer">
            <span className="font-bold text-white">1.2K</span>{" "}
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
          className={`flex-1 text-center py-3.5 text-[15px] ${pager == "strings" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} text-white`}>
          Strings
        </button>
        <button
          onClick={() => setPager("replies")}
          className={`flex-1 text-center py-3.5 text-[15px] text-default-500 ${pager == "replies" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} hover:text-white transition-colors`}>
          Replies
        </button>
        <button
          onClick={() => setPager("bookmarks")}
          className={`flex-1 text-center py-3.5 text-[15px] text-default-500 ${pager == "bookmarks" ? "border-b-3 border-sky-500 font-bold" : "font-normal border-none"} hover:text-white transition-colors`}>
          Bookmarks
        </button>
      </div>

      {/* =========================================================
          5. DAFTAR POSTINGAN (Tinggal panggil CardString kamu yang udah jadi)
          ========================================================= */}
      <div className="flex flex-col">
        {pager === "strings" ? (
          <CardString
            id="profile-string"
            avatar="https://img.heroui.chat/image/avatar?w=400&h=400&u=3"
            name="John Doe"
            username="johndoe"
            createAt="2h"
            commentCount={24}
            likesCount={128}
            isBookmark={false}
          />
        ) : pager === "replies" ? (
          <CardString
            id="profile-reply"
            avatar="https://img.heroui.chat/image/avatar?w=400&h=400&u=4"
            name="Jane Doe"
            username="janedoe"
            createAt="5h"
            commentCount={12}
            likesCount={64}
            isBookmark={false}
          />
        ) : pager === "bookmarks" ? (
          <CardString
            id="profile-bookmark"
            avatar="https://img.heroui.chat/image/avatar?w=400&h=400&u=5"
            name="Saved String"
            username="saveduser"
            createAt="1d"
            commentCount={8}
            likesCount={256}
            isBookmark={true}
          />
        ) : null}
      </div>
    </section>
  );
}
