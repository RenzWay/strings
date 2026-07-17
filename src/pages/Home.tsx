import { useState } from "react";
import { CardString } from "../components/CardString";
import { HeaderMobile } from "../components/header-mobile";
import { HeaderDesktop } from "../components/header-desktop";

export default function HomePage() {
  const [pager, setPager] = useState("for-you");

  return (
    <section className="min-h-screen">
      <HeaderMobile pager={pager} onPagerChange={setPager} />
      <HeaderDesktop pager={pager} onPagerChange={setPager} />

      {/* just contoh saja sisanya bisa di buat sendiri */}
      <main className="px-4 py-6 md:px-8">
        {pager === "for-you" ? (
          <CardString
            id="1"
            avatar="https://img.heroui.chat/image/avatar?w=400&h=400&u=3"
            name="John Doe"
            username="johndoe"
            createAt="2h"
            commentCount={24}
            likesCount={128}
            isBookmark={false}
          />
        ) : (
          <div className="rounded-xl border p-4 shadow-sm">
            <h2 className="text-lg font-semibold">Following</h2>
            <p className="mt-2 text-sm text-gray-600">
              Konten following bisa pakai logic yang sama, tinggal ganti
              datanya.
            </p>
          </div>
        )}
      </main>
    </section>
  );
}
