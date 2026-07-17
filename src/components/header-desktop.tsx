import { useEffect, useState } from "react";

export function HeaderDesktop({
  pager,
  onPagerChange,
}: {
  pager: string;
  onPagerChange: (value: string) => void;
}) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    let accumulateScroll = 0;
    const treshold = 15;

    const handle = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - last;

      // Selalu munculkan header jika posisi scroll berada di paling atas layar
      if (currentScrollY <= 10) {
        setShow(true);
        accumulateScroll = 0;
      } else {
        // Cek apakah arah scroll berubah dari sebelumnya
        // Jika arah berbeda, reset akumulasi scroll-nya dari 0
        if (
          (delta > 0 && accumulateScroll < 0) ||
          (delta < 0 && accumulateScroll > 0)
        ) {
          accumulateScroll = 0;
        }

        accumulateScroll += delta;

        // Jika scroll ke bawah melebihi threshold -> Sembunyikan
        if (accumulateScroll >= treshold) {
          setShow(false);
          accumulateScroll = 0; // reset setelah aksi
        }
        // Jika scroll ke atas melebihi threshold -> Munculkan
        else if (accumulateScroll <= -treshold) {
          setShow(true);
          accumulateScroll = 0; // reset setelah aksi
        }
      }

      last = currentScrollY;
    };

    window.addEventListener("scroll", handle);
    return () => window.removeEventListener("scroll", handle);
  }, []);

  const getButtonClass = (value: string) =>
    pager === value
      ? "font-semibold underline decoration-2 decoration-blue-500"
      : "text-gray-500";
  return (
    <header
      className={`sticky top-0 z-40 hidden w-full flex-col bg-black/80 backdrop-blur-md border-b border-white/20 duration-500 md:flex ${show ? "translate-y-0" : "-translate-y-full"}`}>
      <h1 className="px-6 py-3 text-xl font-bold">Home Page</h1>

      <div className="flex justify-evenly border-b px-2 pb-2 md:justify-center md:gap-8">
        <button
          type="button"
          onClick={() => onPagerChange("for-you")}
          aria-pressed={pager === "for-you"}
          className={`${getButtonClass("for-you")} px-3 py-2 transition-colors`}>
          <h3>For You</h3>
        </button>
        <button
          type="button"
          onClick={() => onPagerChange("following")}
          aria-pressed={pager === "following"}
          className={`${getButtonClass("following")} px-3 py-2 transition-colors`}>
          <h3>Following</h3>
        </button>
      </div>
    </header>
  );
}
