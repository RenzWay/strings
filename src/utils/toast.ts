export const showToast = (
  message: string,
  type: "success" | "error" = "success",
) => {
  const toast = document.createElement("div");
  toast.className = `fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg transition-all duration-300 transform translate-y-0 ${
    type === "success" ? "bg-sky-500 text-white" : "bg-red-500 text-white"
  }`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
};
