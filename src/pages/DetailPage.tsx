import {
  FiArrowLeft,
  FiBookmark,
  FiHeart,
  FiMessageCircle,
  FiMoreVertical,
} from "react-icons/fi";
import { CardString } from "../components/CardString";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { stringModel } from "../model/string-model";
import { auth } from "../firebase/firebase";
import { Avatar } from "@heroui/react";
import { formatDate } from "../utils/dateHelper";

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [replyText, setReplyText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [mainTweet, setMainTweet] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    const fetchDetailData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const [tweetData, commentsData] = await Promise.all([
          stringModel.getTweetById(id),
          stringModel.getCommentsByTweetId(id),
        ]);
        setMainTweet(tweetData);
        setComments(commentsData);
      } catch (error) {
        console.error(`error load detail: ${error}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetailData();
  }, [id]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !id || isSubmitting) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      alert("Kamu harus masuk terlebih dahulu untuk membalas!");
      navigate("/login");
      return;
    }

    try {
      setIsSubmitting(true);
      await stringModel.createComment(id, currentUser.uid, replyText);
      setReplyText("");

      const updatedComments = await stringModel.getCommentsByTweetId(id);
      setComments(updatedComments);
    } catch (error) {
      alert("Gagal mengirim balasan. Coba lagi!");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-white">
        <p className="text-default-500">Load post...</p>
      </div>
    );
  }

  if (!mainTweet) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 text-white">
        <p className="text-lg font-semibold">
          Postingan tidak ditemukan atau telah dihapus.
        </p>
        <button
          onClick={() => navigate("/")}
          className="rounded-full bg-sky-500 px-5 py-2 font-bold text-white hover:bg-sky-600"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  return (
    <section className="w-full text-white bg-transparent min-h-screen">
      {/* HEADER TOP BAR DETAIL */}
      <div className="flex items-center gap-6 px-4 py-3 sticky top-0 bg-black/60 backdrop-blur-xl z-50 border-b border-default-100/30">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-default-100/50 rounded-full transition-colors"
        >
          <FiArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">Postingan</h2>
      </div>

      {/* AREA POSTINGAN UTAMA */}
      <div className="p-4 border-b border-default-100/50 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="size-11 rounded-full shrink-0">
              <Avatar.Image src={mainTweet.avatar} />
              <Avatar.Fallback>
                {mainTweet.name ? mainTweet.name[0].toUpperCase() : "U"}
              </Avatar.Fallback>
            </Avatar>
            <div className="flex flex-col leading-tight">
              <span className="font-bold hover:underline cursor-pointer text-base">
                {mainTweet.name}
              </span>
              <span className="text-sm text-default-500">
                @{mainTweet.username}
              </span>
            </div>
          </div>
          <button className="text-default-500 hover:text-sky-500 p-2 rounded-full hover:bg-sky-500/10 transition-colors">
            <FiMoreVertical size={18} />
          </button>
        </div>

        {/* Isi Teks Tweet Utama */}
        <p className="text-[17px] md:text-lg text-default-100 leading-relaxed mt-1 whitespace-pre-line">
          {mainTweet.content}
        </p>

        {mainTweet.image_url && (
          <div className="mt-2 rounded-2xl overflow-hidden border border-white/10 max-h-96">
            <img
              src={mainTweet.image_url}
              alt="Post media"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Info Waktu Detail */}
        <div className="text-sm text-default-500 py-2 border-b border-default-100/30">
          {formatDate(mainTweet.createAt)}
        </div>

        {/* Bar Tombol Interaksi */}
        <div className="flex items-center gap-8 text-default-500 py-2 text-sm">
          <div className="flex items-center gap-2 hover:text-sky-500 cursor-pointer transition-colors">
            <FiMessageCircle size={18} />
            <span className="font-bold text-white">{comments.length}</span>
          </div>

          <div className="flex items-center gap-2 hover:text-pink-600 cursor-pointer transition-colors">
            <FiHeart size={18} />
            <span className="font-bold text-white">{mainTweet.likesCount}</span>
          </div>

          <div className="flex items-center gap-2 hover:text-yellow-500 cursor-pointer transition-colors">
            <FiBookmark size={18} />
          </div>
        </div>
      </div>

      {/* KOTAK INPUT BALASAN */}
      <form
        onSubmit={handleReplySubmit}
        className="p-4 flex gap-3 border-b border-default-100/50 items-center bg-default-950/40"
      >
        <Avatar className="size-10 rounded-full shrink-0">
          <Avatar.Image src={auth.currentUser?.photoURL || ""} />
          <Avatar.Fallback>
            {auth.currentUser?.displayName
              ? auth.currentUser.displayName[0].toUpperCase()
              : "S"}
          </Avatar.Fallback>
        </Avatar>
        <input
          type="text"
          placeholder="Post your replies"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          disabled={isSubmitting}
          className="bg-transparent text-[16px] w-full focus:outline-none placeholder:text-default-500 text-white"
        />
        <button
          type="submit"
          disabled={!replyText.trim() || isSubmitting}
          className="bg-white text-black disabled:opacity-50 hover:bg-default-200 font-bold text-sm px-5 py-1.5 rounded-full transition-all shrink-0"
        >
          {isSubmitting ? "..." : "Reply"}
        </button>
      </form>

      {/* FEED KOMENTAR BALASAN */}
      <div className="flex flex-col">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <CardString
              key={comment.id}
              id={comment.id}
              postUid={comment.uid}
              avatar={comment.avatar}
              name={comment.name}
              username={comment.username}
              createAt={comment.createAt}
              content={comment.content}
              commentCount={0}
              imageUrl={comment.image_url}
              likesCount={0}
              isComment={true}
              isBookmark={false}
            />
          ))
        ) : (
          <div className="p-8 text-center text-default-500 text-sm">
            Belum ada balasan. Jadilah yang pertama membalas!
          </div>
        )}
      </div>
    </section>
  );
}
