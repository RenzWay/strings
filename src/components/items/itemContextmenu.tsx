import { FiEdit, FiDelete } from "react-icons/fi";

export const contextMenuPost = [
  {
    name: "Edit",
    icon: FiEdit,
    function: () => {
      console.log("edit");
    },
  },
  {
    name: "Delete",
    icon: FiDelete,
    function: () => {
      console.log("Delete");
    },
  },
];
