import { useState } from "react";
import { MdAdd } from "react-icons/md";
import AddPostModal from "../pages/AddPost";
import type { FABProps } from "../interface/interface";

export function FloatingActionButton({
  label,
  onClick,
  variant = "primary",
  size = "medium",
}: FABProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setIsOpen(true);
    }
  };

  // Material 3 Color Tokens
  const variantStyles = {
    primary:
      "bg-sky-600 text-white hover:bg-sky-700 hover:shadow-lg dark:bg-sky-500 dark:text-gray-950",
    secondary:
      "bg-teal-100 text-teal-900 hover:bg-teal-200 hover:shadow-lg dark:bg-teal-900 dark:text-teal-100",
    surface:
      "bg-slate-100 text-sky-600 hover:bg-slate-200 hover:shadow-lg dark:bg-slate-800 dark:text-sky-400",
    tertiary:
      "bg-amber-100 text-amber-900 hover:bg-amber-200 hover:shadow-lg dark:bg-amber-900 dark:text-amber-100",
  };

  // Material 3 Geometry (Border Radius & Padding)
  const sizeStyles = {
    small: "h-10 px-3 rounded-xl text-sm gap-2",
    medium: "h-14 px-4 rounded-2xl text-base gap-3",
    large: "h-24 px-7 rounded-[28px] text-xl gap-4",
  };

  const iconSizes = {
    small: 20,
    medium: 24,
    large: 36,
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`fixed sm:hidden bottom-20 md:bottom-6 right-4 md:right-6 z-60 flex items-center justify-center font-medium shadow-md transition-all duration-200 ease-in-out active:scale-95 active:shadow-sm ${variantStyles[variant]} ${sizeStyles[size]}`}
        aria-label={label || "Floating action button"}
      >
        <MdAdd size={iconSizes[size]} />
        {label && <span>{label}</span>}
      </button>
      <AddPostModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

export default FloatingActionButton;
