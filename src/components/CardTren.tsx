import { Dropdown } from "@heroui/react";
import { FiMoreHorizontal } from "react-icons/fi";

type TrendItem = {
  subTitle: string;
  title: string;
  category: string;
};

export function CardTren({ item }: { item: TrendItem[] }) {
  return (
    <>
      {item.map((row, index) => (
        <div
          key={index}
          className="flex items-center justify-between px-8 py-2">
          <div>
            <h4 className="text-xs font-medium text-gray-500 p-0">
              {row.subTitle}
            </h4>
            <h3 className="text-sm">{row.title}</h3>
          </div>

          <Dropdown>
            <Dropdown.Trigger
              aria-label={`Open menu for ${row.title}`}
              className="rounded-full p-2 text-default-500 transition-colors hover:bg-sky-500/10 hover:text-sky-500">
              <span>
                <FiMoreHorizontal />
              </span>
            </Dropdown.Trigger>
            <Dropdown.Popover>
              <Dropdown.Menu
                onAction={(key) => console.log(`Selected: ${key}`)}>
                <Dropdown.Item id="new-file" textValue="New file">
                  New file
                </Dropdown.Item>
                <Dropdown.Item id="copy-link" textValue="Copy link">
                  Copy link
                </Dropdown.Item>
                <Dropdown.Item id="edit-file" textValue="Edit file">
                  Edit file
                </Dropdown.Item>
                <Dropdown.Item
                  id="delete-file"
                  textValue="Delete file"
                  variant="danger">
                  Delete file
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown.Popover>
          </Dropdown>
        </div>
      ))}
    </>
  );
}
