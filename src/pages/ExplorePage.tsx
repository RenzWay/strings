import { useEffect, useState, useCallback } from "react";
import { CardTren } from "../components/CardTren";
import type { TrendItem } from "../interface/type";
import { HeaderExplore } from "../components/header-explore";
import { stringModel } from "../model/string-model";
import { CardString } from "../components/CardString";
import { CardStringSkeleton } from "../components/CardStringSkeleton";
import { UserSearchCard } from "../components/UserSearchCard";

const LOCAL_STORAGE_RECENT_KEY = "string_recent_searches";

export default function ExplorePage() {
  const [pager, setPager] = useState("For you");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [userResults, setUserResults] = useState<any[]>([]);
  const [topTweets, setTopTweets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const isSearching = searchQuery.trim().length > 0;

  // Load Recent Searches from LocalStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_RECENT_KEY);
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Gagal membaca recent searches:", e);
    }
  }, []);

  const saveRecentSearch = (queryStr: string) => {
    const clean = queryStr.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const updated = [
        clean,
        ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 8);
      try {
        localStorage.setItem(
          LOCAL_STORAGE_RECENT_KEY,
          JSON.stringify(updated),
        );
      } catch (e) {
        console.error("Gagal menyimpan recent searches:", e);
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem(LOCAL_STORAGE_RECENT_KEY);
  };

  // Trending Topics List
  const trendingList: TrendItem[] = [
    {
      subTitle: "Sports • Trending",
      title: "#WorldCup2026",
      category: "Trending",
      postsCount: "125K Strings",
    },
    {
      subTitle: "Technology • Trending",
      title: "#ReactJS",
      category: "Trending",
      postsCount: "42K Strings",
    },
    {
      subTitle: "Mobile Dev • Trending",
      title: "#KotlinAndroid",
      category: "Trending",
      postsCount: "18K Strings",
    },
    {
      subTitle: "Design • Trending",
      title: "#UIUX",
      category: "Trending",
      postsCount: "9.5K Strings",
    },
  ];

  useEffect(() => {
    const fetchTopTweets = async () => {
      setIsLoading(true);
      try {
        const tweets = await stringModel.getTopTweets(10);
        setTopTweets(tweets);
      } catch (e) {
        console.error("Gagal mengambil top tweets:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTopTweets();
  }, []);

  // Perform Search Logic
  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setUserResults([]);
      return;
    }

    setIsLoading(true);
    saveRecentSearch(query);

    try {
      const [tweets, users] = await Promise.all([
        stringModel.searchTweets(query),
        stringModel.searchUsers(query),
      ]);
      setSearchResults(tweets);
      setUserResults(users);
    } catch (e) {
      console.error("Gagal melakukan pencarian:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      if (pager === "For you" || pager === "Trending" || pager === "News") {
        setPager("Top");
      }
      performSearch(searchQuery);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      setUserResults([]);
      setPager("For you");
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setUserResults([]);
    setPager("For you");
  };

  const handleSelectRecent = (queryStr: string) => {
    setSearchQuery(queryStr);
    setPager("Top");
    performSearch(queryStr);
  };

  const handleTrendClick = (title: string) => {
    setSearchQuery(title);
    setPager("Top");
    performSearch(title);
  };

  // Filter Media Results
  const mediaResults = searchResults.filter((t) => !!t.image_url);

  return (
    <section className="min-h-screen pb-16 md:pb-0">
      <HeaderExplore
        pager={pager}
        onPagerChange={setPager}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        isSearching={isSearching}
        recentSearches={recentSearches}
        onSelectRecent={handleSelectRecent}
        onClearHistory={handleClearHistory}
      />

      <div>
        {isLoading ? (
          <div className="py-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <CardStringSkeleton key={idx} />
            ))}
          </div>
        ) : isSearching ? (
          /* TAMPILAN HASIL SEARCH */
          <>
            {pager === "Top" && (
              <>
                {/* Section People in Top */}
                {userResults.length > 0 && (
                  <div>
                    <div className="p-3 bg-neutral-950 border-b border-neutral-900 font-bold text-xs text-neutral-400 uppercase tracking-wider">
                      People
                    </div>
                    {userResults.slice(0, 3).map((user) => (
                      <UserSearchCard
                        key={user.id}
                        uid={user.id}
                        name={user.name || "Unknown"}
                        username={user.username || "unknown"}
                        avatarUrl={user.avatar_url}
                        bio={user.bio}
                      />
                    ))}
                  </div>
                )}

                {/* Section Strings in Top */}
                <div className="p-3 bg-neutral-950 border-b border-neutral-900 font-bold text-xs text-neutral-400 uppercase tracking-wider">
                  Strings
                </div>
                {searchResults.length > 0 ? (
                  searchResults.map((tweet) => (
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
                      likesCount={tweet.likesCount || 0}
                      commentCount={0}
                      isBookmark={false}
                      isComment={false}
                    />
                  ))
                ) : userResults.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500">
                    Tidak ada hasil ditemukan untuk "{searchQuery}"
                  </div>
                ) : null}
              </>
            )}

            {pager === "Latest" && (
              <>
                {searchResults.length > 0 ? (
                  searchResults.map((tweet) => (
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
                      likesCount={tweet.likesCount || 0}
                      commentCount={0}
                      isBookmark={false}
                      isComment={false}
                    />
                  ))
                ) : (
                  <div className="p-8 text-center text-neutral-500">
                    Tidak ada postingan terbaru untuk "{searchQuery}"
                  </div>
                )}
              </>
            )}

            {pager === "People" && (
              <>
                {userResults.length > 0 ? (
                  userResults.map((user) => (
                    <UserSearchCard
                      key={user.id}
                      uid={user.id}
                      name={user.name || "Unknown"}
                      username={user.username || "unknown"}
                      avatarUrl={user.avatar_url}
                      bio={user.bio}
                    />
                  ))
                ) : (
                  <div className="p-8 text-center text-neutral-500">
                    Tidak ada akun pengguna ditemukan untuk "{searchQuery}"
                  </div>
                )}
              </>
            )}

            {pager === "Media" && (
              <>
                {mediaResults.length > 0 ? (
                  mediaResults.map((tweet) => (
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
                      likesCount={tweet.likesCount || 0}
                      commentCount={0}
                      isBookmark={false}
                      isComment={false}
                    />
                  ))
                ) : (
                  <div className="p-8 text-center text-neutral-500">
                    Tidak ada foto atau media ditemukan untuk "{searchQuery}"
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          /* TAMPILAN DEFAULT SESUAI TAB (FOR YOU / TRENDING / NEWS) */
          <>
            {pager === "For you" && (
              <>
                <div className="p-3 bg-neutral-950 border-b border-neutral-900 font-bold text-xs text-neutral-400 uppercase tracking-wider">
                  Trending Topics
                </div>
                <CardTren item={trendingList} onItemClick={handleTrendClick} />

                <div className="p-3 bg-neutral-950 border-y border-neutral-900 font-bold text-xs text-neutral-400 uppercase tracking-wider mt-2">
                  Popular Strings
                </div>
                {topTweets.length > 0 ? (
                  topTweets.map((tweet) => (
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
                      likesCount={tweet.likesCount || 0}
                      commentCount={0}
                      isBookmark={false}
                      isComment={false}
                    />
                  ))
                ) : (
                  <div className="p-8 text-center text-neutral-500">
                    Belum ada String populer saat ini.
                  </div>
                )}
              </>
            )}

            {pager === "Trending" && (
              <CardTren item={trendingList} onItemClick={handleTrendClick} />
            )}

            {pager === "News" && (
              <div className="p-8 text-center text-neutral-500">
                Belum ada berita terbaru hari ini.
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}