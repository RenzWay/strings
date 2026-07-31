import {
  GoogleAuthProvider,
  signInAnonymously,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  DocumentSnapshot,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "firebase/firestore";

export default class StringModel {
  async loginWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: "select_account",
      });

      let user;
      try {
        const result = await signInWithPopup(auth, provider);
        user = result.user;
      } catch (popupError: any) {
        console.warn(
          "signInWithPopup failed, falling back to signInWithRedirect:",
          popupError,
        );
        if (
          popupError?.code === "auth/popup-blocked" ||
          popupError?.code === "auth/cancelled-popup-request" ||
          popupError?.code ===
            "auth/operation-not-supported-in-this-environment"
        ) {
          await signInWithRedirect(auth, provider);
          return;
        }
        throw popupError;
      }

      return user;
    } catch (e) {
      console.error("Error logging in with Google: ", e);
      throw e;
    }
  }

  async loginAsGuest() {
    try {
      const result = await signInAnonymously(auth);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          username: `guest_${user.uid.slice(0, 5)}`,
          name: "Guest User",
          bio: "Saya adalah pengunjung anonim.",
          avatar_url: "",
          banner_url: "",
          is_private: false,
          is_verified: false,
          is_anonymous: true,
          createAt: new Date().toISOString(),
        });
      }

      return user;
    } catch (e) {
      console.error("Error logging in as guest: ", e);
    }
  }

  async getCurrentUserProfile(uid: string) {
    try {
      const userRef = doc(db, "users", uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userSnap.data();
      }

      // Jika dokumen user belum dibuat di Firestore (misal akun ke-2 atau guest), buat secara otomatis:
      const currentUser = auth.currentUser;
      if (currentUser && currentUser.uid === uid) {
        const defaultProfile = {
          uid: currentUser.uid,
          username: currentUser.email
            ? currentUser.email.split("@")[0]
            : `user_${currentUser.uid.slice(0, 5)}`,
          name:
            currentUser.displayName ||
            (currentUser.isAnonymous ? "Guest User" : "String User"),
          bio: currentUser.isAnonymous
            ? "Saya adalah pengunjung anonim."
            : "Hello, I am using String!",
          avatar_url: currentUser.photoURL || "",
          banner_url: "",
          is_private: false,
          is_verified: false,
          is_anonymous: currentUser.isAnonymous,
          createAt: new Date().toISOString(),
        };

        await setDoc(userRef, defaultProfile);
        return defaultProfile;
      }

      return null;
    } catch (error) {
      console.error("Gagal mengambil profil user:", error);
      return null;
    }
  }

  async getFollowingCount(uid: string): Promise<number> {
    try {
      const q = query(
        collection(db, "follow"),
        where("follower_uid", "==", uid),
      );
      const snapshot = await getCountFromServer(q);
      return snapshot.data().count;
    } catch (error) {
      console.error("Gagal menghitung following:", error);
      return 0;
    }
  }

  async getFollowersCount(uid: string): Promise<number> {
    try {
      const q = query(
        collection(db, "follow"),
        where("following_uid", "==", uid),
      );
      const snapshot = await getCountFromServer(q);
      return snapshot.data().count;
    } catch (error) {
      console.error("Gagal menghitung followers:", error);
      return 0;
    }
  }

  async getUserPostCount(uid: string): Promise<number> {
    try {
      const q = query(collection(db, "tweet"), where("uid", "==", uid));
      const snapshot = await getCountFromServer(q);
      return snapshot.data().count;
    } catch (error) {
      console.error("Gagal menghitung jumlah post user:", error);
      return 0;
    }
  }

  async logout() {
    try {
      const currentUser = auth.currentUser;

      if (currentUser && currentUser.isAnonymous) {
        await currentUser.delete();
        console.log("akun guest berhasil dihapus");
      } else {
        await signOut(auth);
        console.log("You log out!");
      }
    } catch (e) {
      console.error("Error logging out: ", e);
    }
  }

  /*
    Post
  */

  async createTweet(uid: string, content: string, imageUrl: string = "") {
    try {
      const currentUser = auth.currentUser;
      const isAnonymous = currentUser?.isAnonymous || false;
      if (isAnonymous) {
        const guestPostCount = await this.getUserPostCount(uid);
        if (guestPostCount >= 3) {
          throw new Error("GUEST_LIMIT_REACHED");
        }
      }

      const now = new Date();
      const expiresAt = isAnonymous
        ? new Date(now.getTime() + 24 + 60 * 60 * 1000).toISOString()
        : null;

      const docRef = await addDoc(collection(db, "tweet"), {
        uid: uid,
        content: content,
        image_url: imageUrl,
        likes_count: 0,
        is_guest_post: isAnonymous,
        expires_at: expiresAt,
        createAt: now.toISOString(),
      });
      console.log(`String created: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error("Gagal membuat tweet:", error);
      throw error;
    }
  }

  async getAllTweets() {
    try {
      const q = query(collection(db, "tweet"));
      const querySnapshot = await getDocs(q);
      const now = new Date().toISOString();

      const validDocs = querySnapshot.docs.filter((doc) => {
        const data = doc.data();

        if (data.is_guest_post && data.expires_at && data.expires_at < now) {
          return false;
        }
        return true;
      });

      const tweetsWithUser = await Promise.all(
        validDocs.map(async (doc) => {
          const tweetData = doc.data();
          const userProfile = await this.getCurrentUserProfile(tweetData.uid);

          return {
            id: doc.id,
            content: tweetData.content,
            image_url: tweetData.image_url || "",
            createAt: tweetData.createAt,
            likesCount: tweetData.likes_count || 0,
            uid: tweetData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
          };
        }),
      );

      return tweetsWithUser.sort(
        (a, b) =>
          new Date(b.createAt || 0).getTime() -
          new Date(a.createAt || 0).getTime(),
      );
    } catch (error) {
      console.error("Error get all tweet:", error);
      return [];
    }
  }

  async getTweetsPaginated(lastDoc: DocumentSnapshot | null = null, limitCount: number = 10) {
  try {
    let q = query(
      collection(db, "tweet"),
      orderBy("createAt", "desc"),
      limit(limitCount)
    );

    // Kalau ada dokumen terakhir, ambil data SETELAH dokumen tersebut
    if (lastDoc) {
      q = query(
        collection(db, "tweet"),
        orderBy("createAt", "desc"),
        startAfter(lastDoc),
        limit(limitCount)
      );
    }

    const snap = await getDocs(q);
    const lastVisible = snap.docs[snap.docs.length - 1] || null;

    const tweets = await Promise.all(
      snap.docs.map(async (docSnap) => {
        const tweetData = docSnap.data();
        const userProfile = await this.getCurrentUserProfile(tweetData.uid);
        return {
          id: docSnap.id,
          ...tweetData,
          name: userProfile?.name || "Unknown User",
          username: userProfile?.username || "unknown",
          avatar: userProfile?.avatar_url || "",
        };
      })
    );

    return { tweets, lastVisible };
  } catch (error) {
    console.error("Gagal get paginated tweets:", error);
    return { tweets: [], lastVisible: null };
  }
}

  async getUserTweet(uid: string) {
    try {
      const q = query(collection(db, "tweet"), where("uid", "==", uid));
      const querySnapshot = await getDocs(q);
      const tweetsWithUser = await Promise.all(
        querySnapshot.docs.map(async (doc) => {
          const tweetData = doc.data();
          const userProfile = await this.getCurrentUserProfile(tweetData.uid);

          return {
            id: doc.id,
            content: tweetData.content,
            image_url: tweetData.image_url || "",
            createAt: tweetData.createAt,
            likesCount: tweetData.likes_count || 0,
            uid: tweetData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
          };
        }),
      );

      return tweetsWithUser.sort(
        (a, b) =>
          new Date(b.createAt || 0).getTime() -
          new Date(a.createAt || 0).getTime(),
      );
    } catch (error) {
      console.error("Error get user tweet:", error);
      return [];
    }
  }

  async getTweetById(tweetId: string) {
    try {
      let docRef = doc(db, "tweet", tweetId);
      let docSnap = await getDoc(docRef);
      let isCommentType = false;

      if (!docSnap.exists()) {
        docRef = doc(db, "comment", tweetId);
        docSnap = await getDoc(docRef);
        isCommentType = true;
      }

      if (docSnap.exists()) {
        const tweetData = docSnap.data();
        const userProfile = await this.getCurrentUserProfile(tweetData.uid);

        return {
          id: docSnap.id,
          content: tweetData.content,
          image_url: tweetData.image_url || "",
          createAt: tweetData.createAt,
          likesCount: tweetData.likes_count || 0,
          uid: tweetData.uid,
          name: userProfile?.name || "Unknown User",
          username: userProfile?.username || "unknown",
          avatar: userProfile?.avatar_url || "",
          isComment: isCommentType,
        };
      }
      return null;
    } catch (error) {
      console.error("Gagal mengambil detail tweet:", error);
      return null;
    }
  }

  async getCommentsByTweetId(tweetId: string) {
    try {
      const q = query(
        collection(db, "comment"),
        where("tweet_id", "==", tweetId),
      );
      const querySnapshot = await getDocs(q);

      const commentsWithUser = await Promise.all(
        querySnapshot.docs.map(async (docSnap) => {
          const commentData = docSnap.data();
          const userProfile = await this.getCurrentUserProfile(commentData.uid);

          return {
            id: docSnap.id,
            content: commentData.content,
            createAt: commentData.createAt,
            uid: commentData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
          };
        }),
      );

      return commentsWithUser.sort((a, b) => {
        const timeA = a.createAt ? new Date(a.createAt).getTime() : 0;
        const timeB = b.createAt ? new Date(b.createAt).getTime() : 0;
        return timeB - timeA;
      });
    } catch (error) {
      console.error("Gagal memuat komentar:", error);
      return [];
    }
  }

  async getUserLikedTweets(uid: string) {
    try {
      const likesQuery = query(
        collection(db, "tweet_like"),
        where("uid", "==", uid),
      );
      const likesSnapshot = await getDocs(likesQuery);
      const tweetIds = likesSnapshot.docs.map((d) => d.data().tweet_id);

      if (tweetIds.length === 0) return [];

      // Step B: Ambil detail tiap tweet beserta profile pembuatnya
      const tweets = await Promise.all(
        tweetIds.map(async (tweetId) => {
          const tweetDoc = await getDoc(doc(db, "tweet", tweetId));
          if (!tweetDoc.exists()) return null;

          const tweetData = tweetDoc.data();
          const userProfile = await this.getCurrentUserProfile(tweetData.uid);

          return {
            id: tweetDoc.id,
            content: tweetData.content,
            image_url: tweetData.image_url || "",
            createAt: tweetData.createAt,
            likesCount: tweetData.likes_count || 0,
            uid: tweetData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
          };
        }),
      );

      return tweets
        .filter((t) => t !== null)
        .sort(
          (a: any, b: any) =>
            new Date(b.createAt || 0).getTime() -
            new Date(a.createAt || 0).getTime(),
        );
    } catch (error) {
      console.error("Gagal mengambil liked tweets:", error);
      return [];
    }
  }

  async getUserBookmarkedTweets(uid: string) {
    try {
      const bookmarkQuery = query(
        collection(db, "bookmark"),
        where("uid", "==", uid),
      );

      const bookmarkSnapshot = await getDocs(bookmarkQuery);
      const tweetIds = bookmarkSnapshot.docs.map((d) => d.data().tweet_id);
      if (tweetIds.length == 0) return [];

      const tweets = await Promise.all(
        tweetIds.map(async (tweetId) => {
          const tweetDoc = await getDoc(doc(db, "tweet", tweetId));
          if (!tweetDoc.exists()) return null;

          const tweetData = tweetDoc.data();
          const userProfile = await this.getCurrentUserProfile(tweetData.uid);

          return {
            id: tweetDoc.id,
            content: tweetData.content,
            image_url: tweetData.image_url || "",
            createAt: tweetData.createAt,
            likesCount: tweetData.likes_count || 0,
            uid: tweetData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
            isBookmark: true,
          };
        }),
      );

      return tweets
        .filter((t) => t !== null)
        .sort(
          (a: any, b: any) =>
            new Date(b.createAt || 0).getTime() -
            new Date(a.createAt || 0).getTime(),
        );
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
  async createComment(tweetId: string, uid: string, content: string) {
    try {
      const docRef = await addDoc(collection(db, "comment"), {
        tweet_id: tweetId,
        uid: uid,
        content: content,
        createAt: new Date().toISOString(),
      });
      console.log(`Komentar dibuat dengan ID: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      console.error("Gagal mengirim komentar:", error);
      throw error;
    }
  }

  // ==========================================
  // FITUR LIKE
  // ==========================================

  /**
   * Cek apakah user sudah like postingan ini
   */
  async checkIfLiked(tweetId: string, uid: string): Promise<boolean> {
    try {
      const q = query(
        collection(db, "tweet_like"),
        where("tweet_id", "==", tweetId),
        where("uid", "==", uid),
      );
      const snap = await getDocs(q);
      return !snap.empty;
    } catch (e) {
      console.error("Gagal cek status like:", e);
      return false;
    }
  }

  /**
   * Handle Toggle Like (Add / Remove)
   */
  async toggleLike(tweetId: string, uid: string, currentStatus: boolean) {
    try {
      const tweetRef = doc(db, "tweet", tweetId);

      if (currentStatus) {
        // Jika sebelumnya sudah like -> UNLIKE (Hapus dari koleksi & kurangi count)
        const q = query(
          collection(db, "tweet_like"),
          where("tweet_id", "==", tweetId),
          where("uid", "==", uid),
        );
        const snap = await getDocs(q);
        snap.forEach(async (d) => {
          await deleteDoc(doc(db, "tweet_like", d.id));
        });

        // Kurangi count di tabel tweet
        await updateDoc(tweetRef, {
          likes_count: increment(-1),
        });
      } else {
        // Jika belum like -> LIKE (Simpan ke koleksi & tambah count)
        await addDoc(collection(db, "tweet_like"), {
          tweet_id: tweetId,
          uid: uid,
          createAt: new Date().toISOString(),
        });

        // Tambah count di tabel tweet
        await updateDoc(tweetRef, {
          likes_count: increment(1),
        });
      }
    } catch (e) {
      console.error("Gagal toggle like:", e);
      throw e;
    }
  }

  // ==========================================
  // FITUR BOOKMARK
  // ==========================================

  /**
   * Cek apakah user sudah mem-bookmark postingan ini
   */
  async checkIfBookmarked(tweetId: string, uid: string): Promise<boolean> {
    try {
      const q = query(
        collection(db, "bookmark"),
        where("tweet_id", "==", tweetId),
        where("uid", "==", uid),
      );
      const snap = await getDocs(q);
      return !snap.empty;
    } catch (e) {
      console.error("Gagal cek status bookmark:", e);
      return false;
    }
  }

  /**
   * Handle Toggle Bookmark (Add / Remove)
   */
  async toggleBookmark(tweetId: string, uid: string, currentStatus: boolean) {
    try {
      if (currentStatus) {
        // Hapus bookmark
        const q = query(
          collection(db, "bookmark"),
          where("tweet_id", "==", tweetId),
          where("uid", "==", uid),
        );
        const snap = await getDocs(q);
        snap.forEach(async (d) => {
          await deleteDoc(doc(db, "bookmark", d.id));
        });
      } else {
        // Simpan bookmark
        await addDoc(collection(db, "bookmark"), {
          tweet_id: tweetId,
          uid: uid,
          createAt: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.error("Gagal toggle bookmark:", e);
      throw e;
    }
  }

  // ==========================================
  // FITUR COUNT KOMENTAR
  // ==========================================

  /**
   * Hitung total komentar di suatu postingan
   */
  async getCommentCount(tweetId: string): Promise<number> {
    try {
      const q = query(
        collection(db, "comment"),
        where("tweet_id", "==", tweetId),
      );
      const snap = await getCountFromServer(q);
      return snap.data().count;
    } catch (e) {
      console.error("Gagal menghitung komentar:", e);
      return 0;
    }
  }

  async deleteTweet(tweetId: string) {
    try {
      // 1. Hapus dokumen utama di koleksi 'tweet'
      await deleteDoc(doc(db, "tweet", tweetId));

      // 2. Bersihkan like yang nempel (opsional tapi bagus biar bersih)
      const likeQ = query(
        collection(db, "tweet_like"),
        where("tweet_id", "==", tweetId),
      );
      const likeSnap = await getDocs(likeQ);
      likeSnap.forEach(
        async (d) => await deleteDoc(doc(db, "tweet_like", d.id)),
      );

      // 3. Bersihkan bookmark yang nempel
      const bmQ = query(
        collection(db, "bookmark"),
        where("tweet_id", "==", tweetId),
      );
      const bmSnap = await getDocs(bmQ);
      bmSnap.forEach(async (d) => await deleteDoc(doc(db, "bookmark", d.id)));

      // 4. Bersihkan komentar yang nempel
      const commQ = query(
        collection(db, "comment"),
        where("tweet_id", "==", tweetId),
      );
      const commSnap = await getDocs(commQ);
      commSnap.forEach(async (d) => await deleteDoc(doc(db, "comment", d.id)));

      console.log(`Tweet ${tweetId} berhasil dihapus beserta relasinya.`);
      return true;
    } catch (error) {
      console.error("Gagal menghapus tweet:", error);
      throw error;
    }
  }

  async deleteComment(commentId: string) {
    try {
      await deleteDoc(doc(db, "comment", commentId));
      console.log(`Komentar ${commentId} berhasil dihapus.`);
      return true;
    } catch (error) {
      console.error("Gagal menghapus komentar:", error);
      throw error;
    }
  }

  /**
   * Edit isi teks Tweet
   */
  async updateTweet(tweetId: string, newContent: string, newImageUrl?: string) {
    try {
      const tweetRef = doc(db, "tweet", tweetId);
      await updateDoc(tweetRef, {
        content: newContent,
        is_edited: true,
        image_url: newImageUrl || "",
      });
      console.log(`Tweet ${tweetId} berhasil diperbarui.`);
      return true;
    } catch (error) {
      console.error("Gagal mengedit tweet:", error);
      throw error;
    }
  }

  async updateComment(commentId: string, newContent: string) {
    try {
      const commentRef = doc(db, "comment", commentId);
      await updateDoc(commentRef, {
        content: newContent,
        is_edited: true,
      });
      console.log(`Komentar ${commentId} berhasil diperbarui.`);
      return true;
    } catch (error) {
      console.error("Gagal mengedit komentar:", error);
      throw error;
    }
  }

  /* 
   ==== Profile ====
  */

  async updateProfile(
    uid: string,
    data: {
      name: string;
      username: string;
      bio: string;
      avatar_url?: string;
      banner_url?: string;
    },
  ) {
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, data);

      console.log("Success update profile");
    } catch (error) {
      console.error("Failed update profile");
    }
  }

  /**
   * Notification and following
   */

  async checkIsFollowing(
    followerUid: string,
    targetUid: string,
  ): Promise<boolean> {
    try {
      const q = query(
        collection(db, "follow"),
        where("follower_uid", "==", followerUid),
        where("following_uid", "==", targetUid),
      );
      const snap = await getDocs(q);
      return !snap.empty;
    } catch (e) {
      return false;
    }
  }

  async checkIfFollowing(
    followerUid: string,
    followingUid: string,
  ): Promise<boolean> {
    try {
      const q = query(
        collection(db, "follow"),
        where("follower_uid", "==", followerUid),
        where("following_uid", "==", followingUid),
      );
      const snap = await getDocs(q);
      return !snap.empty;
    } catch (e) {
      console.error("Gagal cek status follow:", e);
      return false;
    }
  }

  async toggleFollow(
    followerUid: string,
    followingUid: string,
    isCurrentlyFollowing: boolean,
  ) {
    try {
      if (isCurrentlyFollowing) {
        const q = query(
          collection(db, "follow"),
          where("follower_uid", "==", followerUid),
          where("following_uid", "==", followingUid),
        );
        const snap = await getDocs(q);
        snap.forEach(async (d) => {
          await deleteDoc(doc(db, "follow", d.id));
        });
      } else {
        await addDoc(collection(db, "follow"), {
          follower_uid: followerUid,
          following_uid: followingUid,
          createAt: new Date().toISOString(),
        });
      }
      return true;
    } catch (e) {
      console.error("Gagal toggle follow:", e);
      throw e;
    }
  }

  async getFollowingTweets(currentUid: string) {
    try {
      const followQuery = query(
        collection(db, "follow"),
        where("follower_uid", "==", currentUid)
      );
      const followSnap = await getDocs(followQuery);
      const followingUids = followSnap.docs.map((d) => d.data().following_uid);

      if (followingUids.length === 0) return [];

      const allTweets = await this.getAllTweets();
      const followingTweets = allTweets.filter((tweet) =>
        followingUids.includes(tweet.uid)
      );

      return followingTweets;
    } catch (error) {
      console.error("Gagal mengambil following tweets:", error);
      return [];
    }
  }

  /**
   * ========================================================
   * === FITUR EXPLORE & SEARCH (Kompatibel Web & Kotlin) ===
   * ========================================================
   */

  /**
   * Ambil postingan terpopuler (explore)
   */
  async getTopTweets(limitCount: number = 10) {
    try {
      // Query ambil postingan diurutkan dari likes_count terbanyak
      const q = query(
        collection(db, "tweet"),
        orderBy("likes_count", "desc")
      );
      const querySnapshot = await getDocs(q);

      const topDocs = querySnapshot.docs.slice(0, limitCount);

      const tweetsWithUser = await Promise.all(
        topDocs.map(async (docSnap) => {
          const tweetData = docSnap.data();
          const userProfile = await this.getCurrentUserProfile(tweetData.uid);

          return {
            id: docSnap.id,
            content: tweetData.content,
            image_url: tweetData.image_url || "",
            createAt: tweetData.createAt,
            likesCount: tweetData.likes_count || 0,
            uid: tweetData.uid,
            name: userProfile?.name || "Unknown User",
            username: userProfile?.username || "unknown",
            avatar: userProfile?.avatar_url || "",
          };
        })
      );

      return tweetsWithUser;
    } catch (error) {
      console.error("Gagal mengambil top tweets:", error);
      return [];
    }
  }

  /**
   *  Search Postingan Berdasarkan Kata Kunci / Hashtag
   */
  async searchTweets(keyword: string) {
    try {
      if (!keyword.trim()) return [];
      const cleanKeyword = keyword.toLowerCase().trim();

      // Ambil semua tweet lalu filter berdasarkan teks kontennya (Case-Insensitive)
      const allTweets = await this.getAllTweets();
      return allTweets.filter((tweet) =>
        tweet.content.toLowerCase().includes(cleanKeyword)
      );
    } catch (error) {
      console.error("Gagal search tweets:", error);
      return [];
    }
  }

  /**
   *  Search User Berdasarkan Nama atau Username
   */
  async searchUsers(keyword: string) {
    try {
      if (!keyword.trim()) return [];
      const cleanKeyword = keyword.toLowerCase().trim();

      const q = query(collection(db, "users"));
      const snap = await getDocs(q);

      const users = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      return users.filter((u: any) => {
        const nameMatch = u.name?.toLowerCase().includes(cleanKeyword);
        const usernameMatch = u.username?.toLowerCase().includes(cleanKeyword);
        return nameMatch || usernameMatch;
      });
    } catch (error) {
      console.error("Gagal search users:", error);
      return [];
    }
  }
}

export const stringModel = new StringModel();
