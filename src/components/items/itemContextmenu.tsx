import { FiEdit, FiTrash2, FiShare } from "react-icons/fi";

export interface MenuActions {
  onEdit?: () => void;
  onDelete?: () => void;
  onShare?: () => void;
}

export const getContextMenuPost = (actions: MenuActions) => [
  {
    name: "Edit",
    icon: FiEdit,
    function: actions.onEdit,
  },
  {
    name: "Delete",
    icon: FiTrash2,
    function: actions.onDelete,
  },
  {
    name: "Share",
    icon: FiShare,
    function: actions.onShare,
  },
];
