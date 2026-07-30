import { Dropdown } from "@heroui/react";
import { FiMoreHorizontal } from "react-icons/fi";
import type { TrendItem } from "../interface/type";

export function CardTren({
  item,
  onItemClick,
}: {
  item: TrendItem[];
  onItemClick?: (title: string) => void;
}) {
  return (
    <div className="flex flex-col">
      {item.map((row, index) => (
        <div
          key={index}
          onClick={() => onItemClick && onItemClick(row.title)}
          className="flex items-center justify-between px-4 py-3 hover:bg-neutral-900/40 cursor-pointer transition-colors border-b border-neutral-900"
        >
          <div>
            <h4 className="text-xs font-medium text-neutral-500 p-0">
              {row.subTitle}
            </h4>
            <h3 className="text-sm font-bold text-neutral-200 hover:underline mt-0.5">
              {row.title}
            </h3>
            {row.postsCount && (
              <span className="text-[11px] text-neutral-500 block mt-0.5">
                {row.postsCount}
              </span>
            )}
          </div>

          <div onClick={(e) => e.stopPropagation()}>
            <Dropdown>
              <Dropdown.Trigger
                aria-label={`Open menu for ${row.title}`}
                className="rounded-full p-2 text-neutral-500 transition-colors hover:bg-sky-500/10 hover:text-sky-500"
              >
                <span>
                  <FiMoreHorizontal />
                </span>
              </Dropdown.Trigger>
              <Dropdown.Popover>
                <Dropdown.Menu
                  onAction={(key) => console.log(`Selected: ${key}`)}
                >
                  <Dropdown.Item id="not-interested" textValue="Not interested">
                    Not interested in this
                  </Dropdown.Item>
                  <Dropdown.Item id="copy-link" textValue="Copy link">
                    Copy link
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
      ))}
    </div>
  );
}
