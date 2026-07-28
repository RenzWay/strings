import { useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  limit,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../../firebase/firebase";
import { stringModel } from "../../model/string-model";

export function useFollowNotification() {
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    // 1. Minta izin Notifikasi Browser ke user
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Waktu saat aplikasi dibuka (biar gak munculin notifikasi post lama)
    const sessionStartTime = new Date().toISOString();

    // 2. Ambil daftar UID akun yang kita follow (misal kita simpan di state/db)
    // Di sini asumsi kita dengerin koleksi 'tweet' yang postingan terbarunya dibuat SETELAH sessionStartTime
    const tweetQuery = query(
      collection(db, "tweet"),
      where("createAt", ">", sessionStartTime),
      orderBy("createAt", "desc"),
      limit(1),
    );

    // 3. Pasang Realtime Listener 'onSnapshot'
    const unsubscribe = onSnapshot(tweetQuery, async (snapshot) => {
      snapshot.docChanges().forEach(async (change) => {
        if (change.type === "added") {
          const newTweet = change.doc.data();

          // Cek kalau yang nge-post BUKAN diri kita sendiri
          if (newTweet.uid !== currentUser.uid) {
            // Cek ke Firestore apakah kita me-follow penulis tweet ini
            const isFollowing = await stringModel.checkIsFollowing(
              currentUser.uid,
              newTweet.uid,
            );

            if (isFollowing) {
              const authorProfile = await stringModel.getCurrentUserProfile(
                newTweet.uid,
              );
              const authorName = authorProfile?.name || "Seseorang";

              if (
                "Notification" in window &&
                Notification.permission === "granted"
              ) {
                new Notification(`${authorName} baru saja memposting!`, {
                  body: newTweet.content,
                  icon: authorProfile?.avatar_url || "/favicon.ico",
                });
              }
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, []);
}
