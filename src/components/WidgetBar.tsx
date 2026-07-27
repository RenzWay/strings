import { Button, Link } from "@heroui/react";
import { FiGithub, FiSearch } from "react-icons/fi";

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
  const trends = [
    {
      category: "World Cup",
      tag: "Currently Trending",
      tweets: "125K Strings",
    },
    { category: "Wowo", tag: "Currently Trending", tweets: "85K Strings" },
    {
      category: "Ijasah palsu",
      tag: "Currently Trending",
      tweets: "42K Strings",
    },
    { category: "Biji satu", tag: "Currently Trending", tweets: "12K Strings" },
  ];

  const recommendations = [
    {
      name: "Stella pro",
      username: "@Stellapro",
      avatar: "S",
      color: "skyblue",
    },
    {
      name: "Shani indira",
      username: "@Shanindira",
      avatar: "S",
      color: "purple",
    },
    { name: "Kuraman", username: "@Kuraman", avatar: "K", color: "red" },
  ];

  return (
    <>
      {/* 1. Kotak Search */}
      <div className="flex items-center gap-3 bg-default-100/50 px-4 py-2.5 rounded-full border border-transparent focus-within:border-sky-500 focus-within:bg-black transition-all">
        <FiSearch size={18} className="text-default-500" />
        <input
          type="text"
          placeholder="Search String"
          className="bg-transparent text-sm w-full focus:outline-none placeholder:text-default-500"
        />
      </div>

      {/* 2. Kotak Hot Topics (Sesuai draf gambar) */}
      <div className="bg-default-50/30 border border-default-100/50 rounded-2xl p-4 flex flex-col gap-4">
        <h3 className="text-xl font-bold font-sans">
          currently a hot topic of conversation
        </h3>

        <div className="flex flex-col gap-3.5">
          {trends.map((trend, i) => (
            <div
              key={i}
              className="flex justify-between items-start group cursor-pointer">
              <div>
                <span className="text-xs text-default-500 block">
                  {trend.tag}
                </span>
                <span className="font-bold text-[15px] group-hover:underline">
                  {trend.category}
                </span>
                <span className="text-xs text-default-500 block mt-0.5">
                  {trend.tweets}
                </span>
              </div>
              <button className="text-default-500 hover:text-sky-500 text-lg font-bold">
                ···
              </button>
            </div>
          ))}
        </div>
        <button className="text-sm text-sky-500 hover:underline text-left mt-1">
          Show more
        </button>
      </div>

      {/* 3. Kotak Recommended Follow */}
      <div className="bg-default-50/30 border border-default-100/50 rounded-2xl p-4 flex flex-col gap-4">
        <h3 className="text-xl font-bold font-sans">Recommended follow</h3>

        <div className="flex flex-col gap-3.5">
          {recommendations.map((rec, i) => (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="size-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
                  style={{ backgroundColor: rec.color }}>
                  {rec.avatar}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-sm hover:underline cursor-pointer">
                    {rec.name}
                  </span>
                  <span className="text-xs text-default-500">
                    {rec.username}
                  </span>
                </div>
              </div>
              <button className="bg-white text-black hover:bg-default-200 font-bold text-xs px-3 py-1.5 rounded-full transition-colors">
                + Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Button Visit Github Bawah */}
      <Button className="w-full p-4" variant="tertiary">
        <FiGithub />
        <a
          className="text-white flex items-center justify-center gap-1"
          target="_blank"
          href="https://github.com/RenzWay/strings"
          rel="noreferrer">
          Visit Github
          <Link.Icon />
        </a>
      </Button>
    </>
  );
}

function SearchWidgetContent() {
  const filters = ["Top", "Latest", "People", "Media"];

  return (
    <>
      <div className="flex items-center gap-3 rounded-full border border-default-100/50 bg-default-100/50 px-4 py-2.5 transition-all focus-within:border-sky-500 focus-within:bg-black">
        <FiSearch size={18} className="text-default-500" />
        <input
          type="text"
          placeholder="Search String"
          className="w-full bg-transparent text-sm placeholder:text-default-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-default-100/50 bg-default-50/30 p-4">
        <h3 className="font-sans text-xl font-bold">Search filters</h3>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              className="rounded-full border border-default-100/50 px-3 py-1.5 text-sm text-default-300 transition-colors hover:border-sky-500 hover:text-sky-500">
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-default-100/50 bg-default-50/30 p-4">
        <h3 className="font-sans text-xl font-bold">Recent searches</h3>
        <button className="text-left text-sm text-default-300 hover:text-white">
          Ijasah jokowi
        </button>
        <button className="text-left text-sm text-default-300 hover:text-white">
          World Cup
        </button>
      </div>
    </>
  );
}
