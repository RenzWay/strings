import type { ExtendedCardProps } from "../interface/interface";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Avatar,
  DropdownRoot,
  DropdownTrigger,
  DropdownPopover,
  DropdownMenu,
  DropdownItem,
  Label,
} from "@heroui/react";
import { IoIosMore } from "react-icons/io";
import { RiMessage3Line } from "react-icons/ri";
import { LuHeart } from "react-icons/lu";
import { FiEdit, FiTrash2, FiShare, FiBookmark } from "react-icons/fi";
import { auth } from "../firebase/firebase";
import { formatDate } from "../utils/dateHelper";
import { stringModel } from "../model/string-model";
import AddPostModal from "../pages/AddPost";
import { ImageModal } from "./ImageModal";

export function CardString({
  id,
  postUid,
  avatar,
  name,
  username,
  content,
  createAt,
  commentCount,
  imageUrl,
  likesCount,
  isComment = false,
  isBookmark,
}: ExtendedCardProps) {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(likesCount);
  const [isBookmarked, setIsBookmarked] = useState(isBookmark);
  const [comments, setComments] = useState(commentCount);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isOpenImg, setIsOpenImg] = useState(false);

  const currentUser = auth.currentUser;
  const isOwner = currentUser && postUid === currentUser.uid;

  useEffect(() => {
    const fetchinteractionStatus = async () => {
      if (!id) return;

      const liveCommentCount = await stringModel.getCommentCount(id);
      setComments(liveCommentCount);
      if (currentUser) {
        const [likedStatus, bookmarkedStatus] = await Promise.all([
          stringModel.checkIfLiked(id, currentUser.uid),
          stringModel.checkIfBookmarked(id, currentUser.uid),
        ]);
        setIsLiked(likedStatus);
        setIsBookmarked(bookmarkedStatus);
      }
    };

    fetchinteractionStatus();
  }, [id, currentUser]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) {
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

    if (!currentUser) {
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

  const handleGoToDetail = () => {
    navigate(`/tweet/${id}`);
  };

  const handleShare = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const shareData = {
      title: `String oleh @${username}`,
      text: content,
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

  const handleComment = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/tweet/${id}`);
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      isComment
        ? "Yakin ingin menghapus komentar ini?"
        : "Yakin ingin menghapus postingan ini?",
    );
    if (!confirmDelete) return;

    try {
      if (isComment) {
        await stringModel.deleteComment(id);
      } else {
        await stringModel.deleteTweet(id);
        alert("Postingan berhasil dihapus!");
      }
      window.location.reload();
    } catch (error) {
      alert("Gagal menghapus postingan.");
    }
  };

  const handleEdit = async () => {
    setIsEditModalOpen(true);
  };

  const profileTarget = postUid
    ? currentUser && postUid === currentUser.uid
      ? "/profile"
      : `/profile/${postUid}`
    : "/profile";

  return (
    <>
      <article
        onClick={handleGoToDetail}
        className=" border-b-2 border-white/20 bg-default-950/80 cursor-pointer"
      >
        <div className="flex items-start gap-4 p-4">
          <Link
            to={profileTarget}
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 hover:opacity-80 transition-opacity"
          >
            <Avatar>
              <Avatar.Image alt={name} src={avatar} />
              <Avatar.Fallback>
                {name ? name[0].toUpperCase() : "U"}
              </Avatar.Fallback>
            </Avatar>
          </Link>

          <section className="flex-1">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1  text-sm md:text-base">
                  <Link
                    to={profileTarget}
                    onClick={(e) => e.stopPropagation()}
                    className="no-underline text-white flex gap-1"
                  >
                    <span className="font-semibold text-default-100 hover:underline cursor-pointer">
                      {name}
                    </span>
                    <span className="text-default-500">@{username}</span>
                    <span className="text-default-500">·</span>
                  </Link>
                  <span className="text-default-500">
                    {formatDate(createAt)}
                  </span>
                </div>
              </div>

              <div onClick={(e) => e.stopPropagation()}>
                <DropdownRoot>
                  <DropdownTrigger className="text-default-500 hover:text-sky-500 p-0 rounded-full hover:bg-sky-500/10 transition-colors">
                    <IoIosMore size={18} />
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

            <div className="mt-3 text-[15px] md:text-base leading-relaxed text-default-100 whitespace-pre-line">
              {content}
            </div>

            {imageUrl && (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsOpenImg(true);
                }}
                className="mt-3 rounded-2xl overflow-hidden border border-white/10 max-h-96"
              >
                <img
                  src={imageUrl}
                  alt="Post media"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="mt-4 flex items-center justify-between text-default-500 text-sm">
              <button
                onClick={handleComment}
                className="flex items-center gap-2 hover:text-sky-500 transition-colors"
              >
                <RiMessage3Line size={18} />
                <span>{comments}</span>
              </button>

              <button
                onClick={handleLike}
                className={`flex items-center gap-2 transition-colors ${
                  isLiked ? "text-pink-600" : "hover:text-pink-600"
                }`}
              >
                <LuHeart
                  fill={`${isLiked ? "currentColor" : "none"}`}
                  size={18}
                />
                <span>{likes}</span>
              </button>

              <button
                onClick={handleBookmark}
                className={`flex items-center gap-2 transition-colors ${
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
          </section>
        </div>
      </article>

      <ImageModal
        open={isOpenImg}
        imageUrl={imageUrl}
        onClose={() => setIsOpenImg(false)}
      />
      <AddPostModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editPostId={id}
        initialContent={content}
        initialImage={imageUrl}
        isComment={isComment}
      />
    </>
  );
}
