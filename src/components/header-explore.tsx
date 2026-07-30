import { useState, useRef, useEffect } from "react";
import { Avatar } from "@heroui/react";
import { Link } from "react-router-dom";
import { auth } from "../firebase/firebase";
import type { ExploreHeaderProps } from "../interface/interface";
import { FiSearch, FiX, FiClock, FiTrash2 } from "react-icons/fi";

const defaultTabs = ["For you", "Trending", "News"];
const searchTabs = ["Top", "Latest", "People", "Media"];

export function HeaderExplore({
  pager,
  onPagerChange,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  isSearching = false,
  avatarUrl,
  recentSearches = [],
  onSelectRecent,
  onClearHistory,
}: ExploreHeaderProps) {
  const [isFocused, setIsFocused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeTabs = isSearching ? searchTabs : defaultTabs;

  const getButtonClass = (value: string) =>
    pager === value
      ? "font-bold text-white border-b-2 border-sky-500"
      : "text-neutral-500 hover:text-neutral-300";

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setIsFocused(false);
      onSearchSubmit();
    }
  };

  // Close history dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 bg-black/80 backdrop-blur-md z-40 border-b border-neutral-800/80">
      <div className="flex items-center justify-between gap-3 p-4">
        <Link to={"/profile"}>
          <Avatar className="sm:hidden size-9">
            <Avatar.Image src={avatarUrl || auth.currentUser?.photoURL || ""} />
            <Avatar.Fallback>S</Avatar.Fallback>
          </Avatar>
        </Link>

        {/* Search Bar Container */}
        <div className="relative w-full" ref={dropdownRef}>
          <div
            className={`flex items-center gap-3 rounded-full border px-4 py-2 bg-neutral-900 transition-all ${
              isFocused ? "border-sky-500 ring-1 ring-sky-500" : "border-neutral-800"
            }`}
          >
            <FiSearch size={18} className="text-neutral-500 shrink-0" />
            <input
              type="text"
              placeholder="Search Strings or People..."
              value={searchQuery}
              onFocus={() => setIsFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  if (onClearSearch) onClearSearch();
                  else onSearchChange("");
                }}
                className="text-neutral-400 hover:text-white shrink-0 p-0.5 rounded-full hover:bg-neutral-800 transition-colors"
                title="Clear search"
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          {/* Recent Searches Dropdown */}
          {isFocused && !searchQuery && recentSearches.length > 0 && (
            <div className="absolute left-0 right-0 top-12 z-50 rounded-2xl border border-neutral-800 bg-neutral-950 p-2 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-900">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                  Recent Searches
                </span>
                {onClearHistory && (
                  <button
                    onClick={onClearHistory}
                    className="flex items-center gap-1 text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                  >
                    <FiTrash2 size={12} /> Clear all
                  </button>
                )}
              </div>
              <div className="mt-1 max-h-60 overflow-y-auto">
                {recentSearches.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      if (onSelectRecent) onSelectRecent(item);
                      setIsFocused(false);
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2 text-left text-sm text-neutral-300 hover:bg-neutral-900 rounded-xl transition-colors"
                  >
                    <FiClock size={14} className="text-neutral-500 shrink-0" />
                    <span className="truncate">{item}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-t border-neutral-800/50">
        {activeTabs.map((item) => (
          <button
            key={item}
            onClick={() => onPagerChange(item)}
            className={`flex-1 text-center py-3 text-sm transition-colors ${getButtonClass(
              item,
            )}`}
          >
            {item}
          </button>
        ))}
      </div>
    </header>
  );
}
