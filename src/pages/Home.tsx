import { useEffect, useState } from "react";
import { CardString } from "../components/CardString";
import { HeaderMobile } from "../components/header-mobile";
import { HeaderDesktop } from "../components/header-desktop";
import { stringModel } from "../model/string-model";
import { CardStringSkeleton } from "../components/CardStringSkeleton";

export default function HomePage() {
  const [pager, setPager] = useState("for-you");
  const [allTweets, setAllTweets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTweets = async () => {
      setIsLoading(true);
      try {
        const tweets = await stringModel.getAllTweets();
        setAllTweets(tweets);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTweets();
  }, []);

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
