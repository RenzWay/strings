import { useState } from "react";
import {
  FiAward,
  FiGithub,
  FiRefreshCw,
  FiSearch,
  FiZap,
  FiHeart,
  FiCoffee,
  FiRepeat,
} from "react-icons/fi";

export type WidgetVariant = "default" | "search";

type WidgetsBarProps = {
  variant?: WidgetVariant;
};

export function WidgetsBar({ variant = "default" }: WidgetsBarProps) {
  const WidgetContent =
    variant === "search" ? SearchWidgetContent : DefaultWidgetContent;

  return (
    <aside className="sticky top-0 hidden w-87.5 flex-none flex-col gap-4 overflow-y-auto p-4 text-white lg:flex">
      <WidgetContent />
    </aside>
  );
}

function DefaultWidgetContent() {
  // 1. Daily Vibe & Inspiring Quotes (General social topics, NO IT jargon)
  const funQuotes = [
    "Coffee doesn't ask silly questions. Coffee understands. ☕",
    "Happiness is an unexpected day off with your favorite music. 🎧",
    "Keep your face to the sunshine and you cannot see a shadow. ☀️",
    "Life is short. Eat the dessert first! 🍰",
    "Do more of what makes your soul happy. ✨",
    "Small steps every day lead to big results. 🌟",
  ];
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState(0);
  const [selectedVibe, setSelectedVibe] = useState<string | null>(null);

  const vibes = [
    { emoji: "🚀", label: "On Fire" },
    { emoji: "☕", label: "Super Chill" },
    { emoji: "🎉", label: "Party Mode" },
    { emoji: "😴", label: "Need Sleep" },
  ];

  const handleNextQuote = () => {
    setCurrentQuoteIndex((prev) => (prev + 1) % funQuotes.length);
  };

  // 2. Everyday Community Poll
  const [votedOption, setVotedOption] = useState<number | null>(null);
  const [pollVotes, setPollVotes] = useState([68, 32]);

  const handleVote = (index: number) => {
    if (votedOption !== null) return;
    setVotedOption(index);
    if (index === 0) setPollVotes([69, 31]);
    else setPollVotes([67, 33]);
  };

  // 3. Coffee Counter
  const [coffeeCount, setCoffeeCount] = useState(3);

  const activeMembers = [
    {
      name: "Alex Rivers",
      username: "@arivers",
      avatar: "A",
      badge: "🌟 Explorer",
    },
    {
      name: "Devina C.",
      username: "@devina_c",
      avatar: "D",
      badge: "🎨 Trendsetter",
    },
    {
      name: "Sam Wilson",
      username: "@sam_w",
      avatar: "S",
      badge: "🚀 Rising Star",
    },
  ];

  return (
    <>
      {/* 1. Sleek Search Input */}
      <div className="flex items-center gap-3 rounded-full border border-neutral-800 bg-neutral-900/90 px-4 py-2.5 transition-all focus-within:border-sky-500">
        <FiSearch size={18} className="text-neutral-500" />
        <input
          type="text"
          placeholder="Search String..."
          className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
        />
      </div>

      {/* 2. DAILY VIBE CHECK & QUOTES */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-sky-500/20 bg-gradient-to-b from-sky-950/30 to-neutral-900/80 p-4 backdrop-blur-sm shadow-lg shadow-sky-950/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <FiZap size={16} /> Daily Vibe
          </div>
          <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300 border border-sky-500/20">
            Mood Check
          </span>
        </div>

        <div>
          <p className="text-xs text-neutral-400 mb-2 font-medium">How are you feeling today?</p>
          <div className="grid grid-cols-4 gap-2">
            {vibes.map((vibe) => (
              <button
                key={vibe.label}
                onClick={() => setSelectedVibe(vibe.label)}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs transition-all ${
                  selectedVibe === vibe.label
                    ? "border-sky-500 bg-sky-500/20 scale-105"
                    : "border-neutral-800 bg-neutral-900/80 hover:bg-neutral-800"
                }`}
              >
                <span className="text-lg">{vibe.emoji}</span>
                <span className="text-[10px] text-neutral-300 mt-1">{vibe.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Fun Quote Box */}
        <div className="mt-1 rounded-xl bg-neutral-950/70 p-3 border border-neutral-800/80 relative">
          <p className="text-xs text-neutral-300 italic pr-6 leading-relaxed">
            "{funQuotes[currentQuoteIndex]}"
          </p>
          <button
            onClick={handleNextQuote}
            title="Randomize Quote"
            className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-sky-400 transition-colors"
          >
            <FiRefreshCw size={14} className="hover:rotate-180 transition-transform duration-300" />
          </button>
        </div>
      </div>

      {/* 3. WIDGET COMMUNITY POLL */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
          <FiRepeat size={16} /> Community Poll
        </div>
        <h4 className="text-xs font-semibold leading-snug text-neutral-200">
          How do you prefer to spend your weekend?
        </h4>

        <div className="mt-1 flex flex-col gap-2">
          {["Exploring new places 🗺️", "Chilling at home 🍿"].map((option, idx) => {
            const isSelected = votedOption === idx;
            return (
              <button
                key={idx}
                onClick={() => handleVote(idx)}
                className={`relative overflow-hidden w-full rounded-xl border p-2.5 text-left text-xs font-medium transition-all ${
                  votedOption !== null
                    ? "border-neutral-800 bg-neutral-950"
                    : "border-neutral-800 hover:border-amber-500/50 hover:bg-neutral-800/50"
                }`}
              >
                {votedOption !== null && (
                  <div
                    className={`absolute bottom-0 left-0 top-0 opacity-25 transition-all duration-500 ${
                      isSelected ? "bg-amber-500" : "bg-neutral-500"
                    }`}
                    style={{ width: `${pollVotes[idx]}%` }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className={isSelected ? "font-bold text-amber-400" : "text-neutral-200"}>
                    {option}
                  </span>
                  {votedOption !== null && (
                    <span className="ml-2 font-bold text-neutral-400">
                      {pollVotes[idx]}%
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. COFFEE COUNTER & COMMUNITY SPOTLIGHT */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <FiAward size={16} /> Active Members
          </div>
          <button
            onClick={() => setCoffeeCount((prev) => prev + 1)}
            className="flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 active:scale-95 transition-all"
            title="Click to add to your daily coffee count!"
          >
            <FiCoffee size={13} /> {coffeeCount} Cups
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {activeMembers.map((user, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="size-8 shrink-0 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow">
                  {user.avatar}
                </div>
                <div className="flex flex-col min-w-0 leading-tight">
                  <span className="truncate text-xs font-bold hover:underline cursor-pointer">
                    {user.name}
                  </span>
                  <span className="truncate text-[11px] text-neutral-500">
                    {user.username}
                  </span>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-semibold text-neutral-300 border border-neutral-700">
                {user.badge}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER */}
      <div className="flex items-center justify-between px-2 text-xs text-neutral-500">
        <span className="flex items-center gap-1">
          Made with <FiHeart className="text-red-500 fill-red-500" size={12} /> String
        </span>
        <a
          href="https://github.com/RenzWay/strings"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 transition-colors hover:text-white"
        >
          <FiGithub size={13} /> Source Code
        </a>
      </div>
    </>
  );
}

function SearchWidgetContent() {
  const filters = ["Trending", "Latest", "People", "Photos", "Music"];

  return (
    <>
      <div className="flex items-center gap-3 rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2.5 focus-within:border-sky-500 transition-all">
        <FiSearch size={18} className="text-neutral-500" />
        <input
          type="text"
          placeholder="Search String..."
          className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
          Search Filters
        </h3>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              className="rounded-full border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-neutral-300 transition-colors hover:border-sky-500 hover:text-sky-400"
            >
              {filter}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
