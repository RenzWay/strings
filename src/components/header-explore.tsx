import { Avatar, Input } from "@heroui/react";
import { Link } from "react-router-dom";

const propHeader = ["For you", "Trending", "news"];

export function HeaderExplore({
  pager,
  onPagerChange,
}: {
  pager: string;
  onPagerChange: (value: string) => void;
}) {
  const getButtonClass = (value: string) =>
    pager === value
      ? "font-semibold underline decoration-2 decoration-blue-500"
      : "text-gray-500";

  return (
    <header className="">
      <div className="flex justify-evenly gap-1 p-4">
        <Link to={"/profile"}>
          <Avatar className=" sm:hidden">
            <Avatar.Fallback>S</Avatar.Fallback>
            <Avatar.Image src="https://img.heroui.chat/image/avatar?w=400&h=400&u=3" />
          </Avatar>
        </Link>

        <div className="w-100 space-y-3">
          <Input fullWidth type="search" placeholder="🔍 Search" />
        </div>
      </div>

      <div>
        {propHeader.map((item, index) => (
          <button
            key={index}
            onClick={() => onPagerChange(item)}
            className={`${getButtonClass(item)} px-3 py-2 transition-colors`}>
            {item}
          </button>
        ))}
      </div>
    </header>
  );
}
