import { useEffect, useState } from "react";
import { CardString } from "../components/CardString";
import { HeaderMobile } from "../components/header-mobile";
import { HeaderDesktop } from "../components/header-desktop";
import { stringModel } from "../model/string-model";
import { CardStringSkeleton } from "../components/CardStringSkeleton";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [pager, setPager] = useState("for-you");
  const [allTweets, setAllTweets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      try {
        if (pager === "following") {
          if (currentUser) {
            const followingTweets = await stringModel.getFollowingTweets(
              currentUser.uid,
            );
            setAllTweets(followingTweets);
          } else {
            setAllTweets([]);
          }
        } else {
          const allTweets = await stringModel.getAllTweets();
          setAllTweets(allTweets);
        }
      } catch (error) {
        console.error("Gagal mengambil data feed:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [pager]);

  return (
    <section className="min-h-screen">
      <HeaderMobile pager={pager} onPagerChange={setPager} />
      <HeaderDesktop pager={pager} onPagerChange={setPager} />

      {/* just contoh saja sisanya bisa di buat sendiri */}
      <main className="px-4 py-6 md:px-8">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <CardStringSkeleton key={index} />
          ))
        ) : pager === "for-you" ? (
          allTweets.map((tweet) => (
            <CardString
              key={tweet.id}
              id={tweet.id}
              postUid={tweet.uid}
              avatar={tweet.avatar}
              name={tweet.name}
              username={tweet.username}
              createAt={tweet.createAt}
              content={tweet.content}
              imageUrl={tweet.image_url}
              likesCount={tweet.likesCount}
              commentCount={0}
              isBookmark={false}
              isComment={false}
            />
          ))
        ) : pager === "following" ? (
          allTweets.length > 0 ? (
            allTweets.map((tweet) => (
              <CardString
                key={tweet.id}
                id={tweet.id}
                postUid={tweet.uid}
                avatar={tweet.avatar}
                name={tweet.name}
                username={tweet.username}
                createAt={tweet.createAt}
                content={tweet.content}
                imageUrl={tweet.image_url}
                likesCount={tweet.likesCount}
                commentCount={0}
                isBookmark={false}
                isComment={false}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center gap-2">
              <h3 className="text-lg font-bold text-white">
                Lini masa Following sepi
              </h3>
              <p className="text-sm text-default-500 max-w-xs">
                Kamu belum mengikuti siapapun atau akun yang kamu ikuti belum
                membuat postingan.
              </p>
              <button
                onClick={() => navigate("/explore")}
                className="mt-3 bg-sky-500 hover:bg-sky-600 text-white text-sm font-bold px-5 py-2 rounded-full transition-colors"
              >
                Cari Orang di Explore
              </button>
            </div>
          )
        ) : null}
      </main>
    </section>
  );
}
