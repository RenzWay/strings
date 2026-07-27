import { useState } from "react";
import type { EditProfileModalProps } from "../interface/interface";
import { compressImageToBase64 } from "../utils/imageHelper";
import { stringModel } from "../model/string-model";
import { Button } from "@heroui/react";
import { FiCamera, FiX } from "react-icons/fi";

export function EditProfileModal({
  isOpen,
  onClose,
  currentUserData,
}: EditProfileModalProps) {
  const [name, setName] = useState(currentUserData.name || "");
  const [username, setUsername] = useState(currentUserData.username || "");
  const [bio, setBio] = useState(currentUserData.bio || "");
  const [avatar, setAvatar] = useState(currentUserData.avatar_url || "");
  const [banner, setBanner] = useState(currentUserData.banner_url || "");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await compressImageToBase64(file, 200, 200, 0.7);
      setAvatar(base64);
    } catch (error) {
      console.error("Error updating avatar:", error);
    }
  };

  const handleBannerChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await compressImageToBase64(file, 800, 300, 0.7);
      setBanner(base64);
    } catch (error) {
      console.error(`Failed process banner: ${error}`);
      alert("failed process banner");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isLoading) return;

    try {
      setIsLoading(true);
      await stringModel.updateProfile(currentUserData.uid, {
        name,
        username,
        bio,
        avatar_url: avatar,
        banner_url: banner,
      });

      alert("Profil berhasil diperbarui!");
      onClose();
      window.location.reload();
    } catch (error) {
      alert("Gagal memperbarui profil.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="fixed inset-0 z-200 flex items-center justify-center bg-zinc-900 p-4">
      <header className="w-full max-w-lg rounded-2xl bg-default-950 text-white border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/10 rounded-full"
            >
              <FiX size={20} />
            </button>
            <h3 className="font-semibold text-lg">Edit Profil</h3>
          </div>
          <Button
            onClick={handleSave}
            isDisabled={isLoading}
            className="bg-white text-black font-semibold rounded-full px-5"
          >
            {isLoading ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>

        <form
          onSubmit={handleSave}
          className="p-4 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          {/* Area Banner & Avatar */}
          <div className="relative mb-14">
            {/* Area Banner */}
            <div className="h-32 w-full bg-default-800 rounded-xl overflow-hidden relative group">
              {banner && (
                <img
                  src={banner}
                  alt="Banner"
                  className="w-full h-full object-cover"
                />
              )}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-80 group-hover:opacity-100 transition-opacity">
                <FiCamera size={24} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Area Avatar */}
            <div className="absolute -bottom-10 left-4 size-20 rounded-full border-4 border-black overflow-hidden group bg-default-700">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xl font-bold">
                  {name[0]}
                </div>
              )}
              <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer opacity-80 group-hover:opacity-100 transition-opacity">
                <FiCamera size={20} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Form Input Teks */}
          <div className="space-y-3 pt-2">
            <div>
              <label className="text-xs text-default-400">Nama</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-default-900 border border-white/10 rounded-lg p-2.5 text-sm outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs text-default-400">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-default-900 border border-white/10 rounded-lg p-2.5 text-sm outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs text-default-400">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full bg-default-900 border border-white/10 rounded-lg p-2.5 text-sm outline-none focus:border-sky-500 resize-none"
              />
            </div>
          </div>
        </form>
      </header>
    </section>
  );
}
