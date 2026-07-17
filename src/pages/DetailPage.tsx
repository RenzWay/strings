import {
  FiArrowLeft,
  FiBookmark,
  FiHeart,
  FiMessageCircle,
  FiMoreVertical,
} from "react-icons/fi";
import { CardString } from "../components/CardString";
import type { DetailPageProps } from "../interface/interface";
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [replyText, setReplyText] = useState("");

  // 1. MOCK DATA TWEET UTAMA (Mengikuti struktur tipe data kamu)
  const mainTweet: DetailPageProps = {
    id: id || "1",
    name: "Kuraman",
    username: "Kuraman",
    createAt: "12.00 PM · 7 July 2026", // Format waktu detail khas X
    commentCount: 3,
    likesCount: 3,
    isBookmark: false,
    avatar: "",
  };

  // 2. MOCK DATA DAFTAR KOMENTAR DI BAWAHNYA
  const mockComments = [
    {
      id: "c1",
      name: "Kuraman",
      username: "Kuraman",
      time: "12m",
      content: "I don't know why I say that",
      replies: 0,
      likes: 0,
      bookmark: false,
    },
  ];

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Kirim komentar:", replyText);
    setReplyText("");
    // TODO: Kirim data komentar ke sub-koleksi 'comment' di Firestore
  };

  return (
    <section className="w-full text-white bg-transparent">
      {/* =========================================================
          HEADER TOP BAR DETAIL
          ========================================================= */}
      <div className="flex items-center gap-6 px-4 py-3 sticky top-0 bg-black/60 backdrop-blur-xl z-50 border-b border-default-100/30">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-default-100/50 rounded-full transition-colors">
          <FiArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">Postingan</h2>
      </div>

      {/* =========================================================
          AREA POSTINGAN UTAMA (Sesuai Layout Atas image_0.png)
          ========================================================= */}
      <div className="p-4 border-b border-default-100/50 flex flex-col gap-3">
        {/* Info User (Avatar sampingan dengan nama) */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-full bg-red-600 flex items-center justify-center font-bold text-lg">
              {mainTweet.name[0].toUpperCase()}
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold hover:underline cursor-pointer">
                {mainTweet.name}
              </span>
              <span className="text-sm text-default-500">
                @{mainTweet.username}
              </span>
            </div>
          </div>
          <button className="text-default-500 hover:text-sky-500 p-1 rounded-full hover:bg-sky-500/10">
            <FiMoreVertical size={18} />
          </button>
        </div>

        {/* Isi Teks Tweet Utama (Ukuran teks agak dibesarkan dikit biar stand out) */}
        <p className="text-[17px] md:text-lg text-default-900 leading-relaxed mt-1">
          Hello good morning everybody
        </p>

        {/* Info Waktu Detail */}
        <div className="text-sm text-default-500 py-1 border-b border-default-100/30">
          {mainTweet.createAt}
        </div>

        {/* Bar Tombol Interaksi Angka (Comment & Like) */}
        <div className="flex items-center gap-8 text-default-500 py-1 text-sm">
          <div className="flex items-center gap-1.5 hover:text-sky-500 cursor-pointer">
            <FiMessageCircle size={18} />
            <span className="font-bold text-white">
              {mainTweet.commentCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5 hover:text-pink-600 cursor-pointer">
            <FiHeart size={18} />
            <span className="font-bold text-white">{mainTweet.likesCount}</span>
          </div>

          <div className="flex items-center gap-1.5 hover:text-yellow-600 cursor-pointer">
            <FiBookmark size={18} />
            <span className="font-bold text-white"></span>
          </div>
        </div>
      </div>

      {/* =========================================================
          KOTAK INPUT BALASAN (Sesuai Layout Tengah image_0.png)
          ========================================================= */}
      <form
        onSubmit={handleReplySubmit}
        className="p-4 flex gap-3 border-b border-default-100/50 items-center">
        <div className="size-10 rounded-full bg-red-600 flex items-center justify-center font-bold text-md shrink-0">
          K
        </div>
        <input
          type="text"
          placeholder="Post your replies"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          className="bg-transparent text-[16px] w-full focus:outline-none placeholder:text-default-500"
        />
        <button
          type="submit"
          disabled={!replyText.trim()}
          className="bg-white text-black disabled:opacity-50 hover:bg-default-200 font-bold text-sm px-4 py-1.5 rounded-full transition-colors shrink-0">
          Reply
        </button>
      </form>

      {/* =========================================================
          FEED KOMENTAR BALASAN (Sesuai Layout Bawah image_0.png)
          ========================================================= */}
      <div className="flex flex-col">
        {mockComments.map((comment) => (
          <CardString
            id="2"
            key={comment.id}
            // avatar={comment. || ""}
            name={comment.name}
            username={comment.username}
            createAt={comment.time}
            commentCount={comment.replies}
            likesCount={comment.likes}
            avatar={"i"}
            isBookmark={false} // isBookmarkedInit={comment.bookmark}
          />
        ))}
      </div>
    </section>
  );
}
