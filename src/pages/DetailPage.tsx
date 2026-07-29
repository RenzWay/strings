import {
  FiArrowLeft,
  FiBookmark,
  FiEdit,
  FiHeart,
  FiMessageCircle,
  FiMoreVertical,
  FiShare,
  FiTrash2,
} from "react-icons/fi";
import { CardString } from "../components/CardString";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { stringModel } from "../model/string-model";
import { auth } from "../firebase/firebase";
import {
  Avatar,
  DropdownItem,
  DropdownMenu,
  DropdownPopover,
  DropdownRoot,
  DropdownTrigger,
  Label,
} from "@heroui/react";
import { formatDate } from "../utils/dateHelper";
import AddPostModal from "./AddPost";
import { useAuth } from "../auth/AuthContext";
import { ImageModal } from "../components/ImageModal";

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUserData } = useAuth();
  const [replyText, setReplyText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [mainTweet, setMainTweet] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);

  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isOpenImg, setIsOpenImg] = useState(false);

  const currentUser = auth.currentUser;
  const isOwner = currentUser && mainTweet && mainTweet.uid === currentUser.uid;

  const commentUserAvatar =
    (currentUserData as any)?.avatar_url ||
    (currentUserData as any)?.photoURL ||
    currentUser?.photoURL ||
    "";
  const commentUserName =
    (currentUserData as any)?.name ||
    (currentUserData as any)?.displayName ||
    currentUser?.displayName ||
    "User";
  const commentUserFallback = commentUserName[0]?.toUpperCase() || "U";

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

        if (tweetData) {
          setLikes(tweetData.likesCount || 0);
          if (currentUser) {
            const [likedStatus, bookmarkedStatus] = await Promise.all([
              stringModel.checkIfLiked(id, currentUser.uid),
              stringModel.checkIfBookmarked(id, currentUser.uid),
            ]);
            setIsLiked(likedStatus);
            setIsBookmarked(bookmarkedStatus);
          }
        }
      } catch (error) {
        console.error(`error load detail: ${error}`);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDetailData();
  }, [id, currentUser]);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !id || isSubmitting) return;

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

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser || !id) {
      alert("Kamu harus login dulu untuk menyukai postingan ini!");
      return;
    }

    const nextLikedState = !isLiked;
    setIsLiked(nextLikedState);
    setLikes((prev) => (nextLikedState ? prev + 1 : prev - 1));

    try {
      await stringModel.toggleLike(id, currentUser.uid, isLiked);
    } catch (error) {
      setIsLiked(!nextLikedState);
      setLikes((prev) => (nextLikedState ? prev - 1 : prev + 1));
      alert("Gagal memproses like.");
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentUser || !id) {
      alert("Kamu harus login dulu untuk menyimpan postingan ini!");
      return;
    }

    const nextBookmarkState = !isBookmarked;
    setIsBookmarked(nextBookmarkState);

    try {
      await stringModel.toggleBookmark(id, currentUser.uid, isBookmarked);
    } catch (error) {
      setIsBookmarked(isBookmarked);
      alert("Gagal memproses bookmark.");
    }
  };

  const handleShare = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!mainTweet || !id) return;

    const shareData = {
      title: `String oleh @${mainTweet.username}`,
      text: mainTweet.content,
      url: `${window.location.origin}/tweet/${id}`,
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("User membatalkan share");
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareData.url);
        alert("🔗 Tautan postingan berhasil disalin ke clipboard!");
      } catch (err) {
        alert("Gagal menyalin tautan.");
      }
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    const confirmDelete = window.confirm(
      "Yakin ingin menghapus postingan ini?",
    );
    if (!confirmDelete) return;

    try {
      await stringModel.deleteTweet(id);
      alert("Postingan berhasil dihapus!");
      navigate("/");
    } catch (error) {
      alert("Gagal menghapus postingan.");
    }
  };

  const handleEdit = async () => {
    setIsEditModalOpen(true);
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
            <Link
              to={
                mainTweet.uid === auth.currentUser?.uid
                  ? "/profile"
                  : `/profile/${mainTweet.uid}`
              }
              className="hover:opacity-80 transition-opacity shrink-0"
            >
              <Avatar className="size-11 rounded-full">
                <Avatar.Image src={mainTweet.avatar} />
                <Avatar.Fallback>
                  {mainTweet.name ? mainTweet.name[0].toUpperCase() : "U"}
                </Avatar.Fallback>
              </Avatar>
            </Link>
            <div className="flex flex-col leading-tight">
              <Link
                to={
                  mainTweet.uid === auth.currentUser?.uid
                    ? "/profile"
                    : `/profile/${mainTweet.uid}`
                }
                className="font-bold hover:underline cursor-pointer text-base text-white no-underline"
              >
                {mainTweet.name}
              </Link>
              <span className="text-sm text-default-500">
                @{mainTweet.username}
              </span>
            </div>
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <DropdownRoot>
              <DropdownTrigger className="text-default-500 hover:text-sky-500 p-2 rounded-full hover:bg-sky-500/10 transition-colors">
                <FiMoreVertical size={18} />
              </DropdownTrigger>

              <DropdownPopover placement="bottom">
                <DropdownMenu
                  onAction={(key) => {
                    const actionKey = String(key);
                    if (actionKey === "edit") handleEdit();
                    if (actionKey === "delete") handleDelete();
                    if (actionKey === "share") handleShare();
                  }}
                >
                  {isOwner && (
                    <DropdownItem id="edit" key="edit">
                      <FiEdit size={18} />
                      <Label>Edit</Label>
                    </DropdownItem>
                  )}
                  {isOwner && (
                    <DropdownItem
                      id="delete"
                      key="delete"
                      className="text-red-500"
                    >
                      <FiTrash2 size={18} />
                      <Label>Delete</Label>
                    </DropdownItem>
                  )}
                  <DropdownItem id="share" key="share">
                    <FiShare size={18} />
                    <Label>Share</Label>
                  </DropdownItem>
                </DropdownMenu>
              </DropdownPopover>
            </DropdownRoot>
          </div>
        </div>

        {/* Isi Teks Tweet Utama */}
        <p className="text-[17px] md:text-lg text-default-100 leading-relaxed mt-1 whitespace-pre-line">
          {mainTweet.content}
        </p>

        {mainTweet.image_url && (
          <div
            onClick={() => setIsOpenImg(true)}
            className="mt-2 rounded-2xl overflow-hidden border border-white/10 max-h-96"
          >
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

          <button
            onClick={handleLike}
            className={`flex items-center gap-2 transition-colors border-none bg-transparent cursor-pointer ${
              isLiked ? "text-pink-600" : "hover:text-pink-600 text-default-500"
            }`}
          >
            <FiHeart size={18} fill={isLiked ? "currentColor" : "none"} />
            <span className="font-bold">{likes}</span>
          </button>

          <button
            onClick={handleBookmark}
            className={`flex items-center gap-2 transition-colors border-none bg-transparent cursor-pointer ${
              isBookmarked
                ? "text-yellow-500"
                : "text-default-500 hover:text-yellow-500"
            }`}
          >
            <FiBookmark
              size={18}
              fill={isBookmarked ? "currentColor" : "none"}
            />
          </button>
        </div>
      </div>

      {/* KOTAK INPUT BALASAN */}
      <form
        onSubmit={handleReplySubmit}
        className="p-4 flex gap-3 border-b border-default-100/50 items-center bg-default-950/40"
      >
        <Avatar className="size-10 rounded-full shrink-0">
          <Avatar.Image src={commentUserAvatar} />
          <Avatar.Fallback>{commentUserFallback}</Avatar.Fallback>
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

      <ImageModal
        open={isOpenImg}
        onClose={() => setIsOpenImg(false)}
        imageUrl={mainTweet?.image_url}
      />
      <AddPostModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          if (id) {
            stringModel
              .getTweetById(id)
              .then((updated) => setMainTweet(updated));
          }
        }}
        editPostId={id}
        initialContent={mainTweet?.content}
        initialImage={mainTweet?.image_url}
      />
    </section>
  );
}
