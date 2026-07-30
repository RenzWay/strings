import { useEffect, useState } from "react";
import { FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { stringModel } from "../model/string-model";
import { auth } from "../firebase/firebase";
import { CardString } from "../components/CardString";
import { onAuthStateChanged } from "firebase/auth";

export default function BookmarkPage() {
  const navigate = useNavigate();
  const currentUser = auth.currentUser;

  const [isLoading, setIsLoading] = useState(false);
  const [bookmark, setBookmark] = useState<any[]>([]);

  useEffect(() => {
    // Pakai onAuthStateChanged biar gak crash pas currentUser belum siap
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const bookmarksData = await stringModel.getUserBookmarkedTweets(
          currentUser.uid,
        );
        setBookmark(bookmarksData);
      } catch (error) {
        console.error("Gagal mengambil data bookmark:", error);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <section>
      <header>
        <div className="flex items-center gap-6 px-4 py-3 sticky top-0 bg-black/60 backdrop-blur-xl z-50 border-b border-default-100/30">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-default-100/50 rounded-full transition-colors"
          >
            <FiArrowLeft size={20} />
          </button>
          <h2 className="text-xl font-bold">Bookmark</h2>
        </div>
      </header>

      <div>
        {isLoading ? (
          <div className="p-8 text-center text-default-500">
            Load bookmark...
          </div>
        ) : bookmark.length > 0 ? (
          bookmark.map((string) => (
            <CardString
              key={string.id}
              id={string.id}
              postUid={string.uid}
              avatar={string.avatar}
              name={string.name}
              username={string.username}
              createAt={string.createAt}
              content={string.content}
              imageUrl={string.image_url}
              likesCount={string.likesCount}
              commentCount={0}
              isComment={false}
              isBookmark={true}
            />
          ))
        ) : (
          <div className="p-8 text-center text-default-500">
            Belum ada postingan yang di-bookmark.
          </div>
        )}
      </div>
    </section>
  );
}
