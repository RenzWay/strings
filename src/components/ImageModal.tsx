import { FiX } from "react-icons/fi";

export function ImageModal({
  imageUrl,
  open,
  onClose,
}: {
  imageUrl: string;
  open: boolean;
  onClose: () => void
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <button
        onClick={onClose}
        className="absolute right-6 top-6 z-50 rounded-full bg-white/20 p-2 text-white transition-colors hover:bg-white/30"
      >
        <FiX size={24} />
      </button>
      <img
        src={imageUrl}
        alt="Modal Image"
        className="z-40 max-h-full max-w-full rounded-lg object-contain shadow-2xl"
      />
    </div>
  );
}
