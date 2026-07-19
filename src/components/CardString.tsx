import type { CardStringProps } from "../interface/interface";
import { useState, type Key } from "react";
import { useNavigate } from "react-router-dom";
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
import { PiBookmarkSimple } from "react-icons/pi";
import { contextMenuPost } from "./items/itemContextmenu";

export function CardString({
  id,
  avatar,
  name,
  username,
  createAt,
  commentCount,
  likesCount,
  isBookmark,
}: CardStringProps) {
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(likesCount);
  const [isBookmarked, setIsBookmarked] = useState(isBookmark);

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLiked) {
      setLikes(likes - 1);
    } else {
      setLikes(likes + 1);
    }
    setIsLiked(!isLiked);
    // TODO: Di sini nanti kamu panggil fungsi update data ke Firebase Firestore
  };

  const handleGoToDetail = () => {
    navigate(`/tweet/${id}`);
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsBookmarked(!isBookmarked);
    // TODO: Di sini nanti kamu panggil fungsi tambah/hapus bookmark ke Firebase Firestore
  };

  const handleComment = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Buka modal balasan komentar HeroUI
    console.log("Buka modal komentar");
  };

  const handleMenuAction = (key: Key) => {
    const selectedItem = contextMenuPost[Number(key)];
    selectedItem?.function();
  };

  return (
    <article
      onClick={handleGoToDetail}
      className=" border-b-2 border-white/20 bg-default-950/80">
      <div className="flex items-start gap-4 p-4">
        <div className="shrink-0">
          <Avatar>
            <Avatar.Image alt={name} src={avatar} />
            <Avatar.Fallback>{name[0].toUpperCase()}</Avatar.Fallback>
          </Avatar>
        </div>

        <section className="flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm md:text-base">
                <span className="font-semibold text-default-100 hover:underline cursor-pointer">
                  {name}
                </span>
                <span className="text-default-500">@{username}</span>
                <span className="text-default-500">·</span>
                <span className="text-default-500">{createAt}</span>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()}>
              <DropdownRoot>
                <DropdownTrigger className="text-default-500 hover:text-sky-500 p-2 rounded-full hover:bg-sky-500/10 transition-colors">
                  <IoIosMore size={18} />
                </DropdownTrigger>

                <DropdownPopover placement="bottom">
                  <DropdownMenu onAction={handleMenuAction}>
                    {contextMenuPost.map((item, index) => (
                      <DropdownItem key={index}>
                        <item.icon size={18} />
                        <Label>{item.name}</Label>
                      </DropdownItem>
                    ))}
                  </DropdownMenu>
                </DropdownPopover>
              </DropdownRoot>
            </div>
          </div>

          <div className="mt-3 text-[15px] md:text-base leading-relaxed text-default-100 whitespace-pre-line">
            Hello good morning everybody! Ini adalah contoh teks post aplikasi
            String kita.
          </div>

          <div className="mt-4 flex items-center justify-between text-default-500 text-sm">
            <button
              onClick={handleComment}
              className="flex items-center gap-2 hover:text-sky-500 transition-colors">
              <RiMessage3Line size={18} />
              <span>{commentCount}</span>
            </button>

            <button
              onClick={handleLike}
              className={`flex items-center gap-2 transition-colors ${
                isLiked ? "text-pink-600" : "hover:text-pink-600"
              }`}>
              <LuHeart size={18} />
              <span>{likes}</span>
            </button>

            <button
              onClick={handleBookmark}
              className={`flex items-center gap-2 transition-colors ${
                isBookmarked
                  ? "text-yellow-500"
                  : "text-default-500 hover:text-yellow-500"
              }`}>
              <PiBookmarkSimple
                size={18}
                // stroke={isBookmarked ? "currentColor" : "currentColor"}
                fill={isBookmarked ? "currentColor" : "white"}
              />
            </button>
          </div>
        </section>
      </div>
    </article>
  );
}
