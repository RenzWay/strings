import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiImage, FiSmile } from "react-icons/fi";
import { Avatar, Button } from "@heroui/react";
import type {
  AddPostModalProps,
  UserProfileData,
} from "../interface/interface";
import { auth } from "../firebase/firebase";
import { stringModel } from "../model/string-model";
import { compressImageToBase64 } from "../utils/imageHelper";

export default function AddPostModal({
  isOpen,
  onClose,
  editPostId,
  initialContent = "",
  initialImage = "",
  isComment = false,
}: AddPostModalProps) {
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [userData, setUserData] = useState<UserProfileData | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const MAX_CHAR = 300;
  const remainingChar = MAX_CHAR - content.length;

  const isEditMode = Boolean(editPostId);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        300,
      )}px`;
    }
  }, [content, isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (isEditMode) {
        setContent(initialContent);
        setSelectedImage(initialImage);
      } else {
        setContent("");
        setSelectedImage("");
      }

      if (auth.currentUser) {
        stringModel
          .getCurrentUserProfile(auth.currentUser.uid)
          .then((profile) => {
            if (profile) setUserData(profile as UserProfileData);
          });
      }
    }
  }, [isOpen, editPostId, initialContent, initialImage]);

  const handleImageChanger = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedBase64 = await compressImageToBase64(file, 800, 800, 0.7);
      setSelectedImage(compressedBase64);
    } catch (e) {
      alert(`failed proces image`);
    }
  };

  const handleContentChanger = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;

    if (text.length <= MAX_CHAR) {
      setContent(text);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!content.trim() && !selectedImage) || isLoading) return;
    const currentUser = auth.currentUser;
    if (!currentUser) {
      alert("Kamu harus login dulu buat bikin postingan!");
      return;
    }

    try {
      setIsLoading(true);

      if (isEditMode && editPostId) {
        if (isComment) {
          await stringModel.updateComment(editPostId, content);
        } else {
          await stringModel.updateTweet(editPostId, content, selectedImage);
        }
      } else {
        await stringModel.createTweet(currentUser.uid, content, selectedImage);
      }

      setContent("");
      setSelectedImage("");
      onClose();

      window.location.reload();
    } catch (error) {
      if (error.message == "GUEST_LIMIT_REACHED") {
        alert(
          "The post limit for guest accounts has been reached. Please log in to post more.",
        );
      } else {
        console.error("Failed to post:", error);
        alert("Failed to post!");
      }
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            /* KUNCI PERBAIKAN: max-h-[85vh] + flex col biar footer selalu di bawah */
            className="relative z-10 w-full max-w-lg max-h-[85vh] rounded-2xl border border-neutral-800 bg-neutral-950 p-4 text-white shadow-2xl flex flex-col justify-between"
          >
            {/* Area atas yang bisa di-scroll kalau gambarnya atau teksnya kepanjangan */}
            <div className="overflow-y-auto pr-1">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
                  aria-label="Close"
                >
                  <FiX size={20} />
                </button>
                <h2 className="text-sm font-semibold text-neutral-300">
                  {isEditMode ? "Edit String" : "New String"}
                </h2>
                <div className="w-8" />
              </div>

              {/* Form Content */}
              <form
                id="post-form"
                onSubmit={handleSubmit}
                className="mt-4 space-y-4"
              >
                <div className="flex items-start gap-3">
                  <Avatar className="h-10 w-10 shrink-0">
                    <Avatar.Image src={userData?.avatar_url} />
                    <Avatar.Fallback>{userData?.username}</Avatar.Fallback>
                  </Avatar>

                  <div className="flex-1 flex flex-col gap-3 min-w-0">
                    <textarea
                      ref={textareaRef}
                      value={content}
                      onChange={handleContentChanger}
                      placeholder="What is happening?!"
                      rows={3}
                      className="w-full resize-none bg-transparent text-base text-white placeholder-neutral-500 focus:outline-none min-h-22.5 max-h-75 overflow-y-auto"
                      autoFocus
                    />

                    {selectedImage && (
                      <div className="relative rounded-xl overflow-hidden max-h-52 border border-white/10 w-full">
                        <img
                          src={selectedImage}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 bg-black/75 text-white p-1.5 rounded-full hover:bg-black transition-colors"
                          title="Hapus Gambar"
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChanger}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-neutral-800 pt-3 mt-3">
              <div className="flex items-center gap-2 text-sky-500">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full p-2 hover:bg-sky-500/10 transition-colors"
                  title="Tambah / Ganti Gambar"
                >
                  <FiImage size={18} />
                </button>
                <button
                  type="button"
                  className="rounded-full p-2 hover:bg-sky-500/10 transition-colors"
                >
                  <FiSmile size={18} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-semibold ${
                    remainingChar <= 20
                      ? "text-red-500"
                      : remainingChar <= 50
                        ? "text-amber-400"
                        : "text-neutral-500"
                  }`}
                >
                  {remainingChar} / 300
                </span>
                <Button
                  form="post-form"
                  type="submit"
                  isDisabled={(!content.trim() && !selectedImage) || isLoading}
                  className="rounded-full bg-sky-500 px-5 py-1.5 font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
                >
                  {isLoading
                    ? isEditMode
                      ? "Saving..."
                      : "Posting..."
                    : isEditMode
                      ? "Save"
                      : "Post"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
