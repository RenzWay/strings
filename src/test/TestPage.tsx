import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FiUser, FiMessageSquare, FiTrendingUp, FiShield } from "react-icons/fi";
import { stringModel } from "../model/string-model";
import { useState } from "react";

export default function TestPage() {
  const [loadingType, setLoadingType] = useState<"google" | "guest" | null>(
    null,
  );
  const isLoading = loadingType !== null;

  const handleGoogleLogin = async () => {
    setLoadingType("google");
    try {
      await stringModel.loginWithGoogle();
    } catch (err: any) {
      console.error("error logging", err);
      if (err?.code !== "auth/popup-closed-by-user") {
        alert(`Gagal login dengan Google: ${err?.message || err}`);
      }
    } finally {
      setLoadingType(null);
    }
  };

  const handleGuestLogin = async () => {
    setLoadingType("guest");
    try {
      await stringModel.loginAsGuest();
    } catch (err) {
      console.error("error logging", err);
      alert(`Failure login guest: ${err}`);
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-black px-4 py-8 text-white">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-950 shadow-2xl md:flex-row"
      >
        {/* SISI KIRI: BRANDING & PENJELASAN APLIKASI */}
        <div className="flex flex-1 flex-col justify-between border-b border-neutral-800 bg-gradient-to-br from-neutral-900 via-neutral-950 to-black p-8 md:border-b-0 md:border-r md:p-12">
          <div>
            {/* Logo Brand */}
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 font-black text-xl text-white shadow-lg shadow-sky-500/20">
                S
              </div>
              <span className="text-2xl font-extrabold tracking-wider text-white">
                String
              </span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold leading-tight text-white md:text-4xl">
              Connect & share what’s happening right now.
            </h1>
            <p className="mt-3 text-sm font-normal text-neutral-400">
              Platform micro-blogging tempat kamu berbagi pemikiran, berdiskusi, dan menemukan topik hangat secara real-time.
            </p>

            {/* List Fitur Utama */}
            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-800/80 text-sky-400 border border-neutral-700/50">
                  <FiMessageSquare size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-200">Express Yourself</h4>
                  <p className="text-xs text-neutral-400">Post pesan kilat (Strings) & foto dengan mudah.</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-800/80 text-amber-400 border border-neutral-700/50">
                  <FiTrendingUp size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-200">Real-time Trends</h4>
                  <p className="text-xs text-neutral-400">Pantau kata kunci & hashtag paling ramai dibicarakan.</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-800/80 text-emerald-400 border border-neutral-700/50">
                  <FiShield size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-neutral-200">Guest Friendly</h4>
                  <p className="text-xs text-neutral-400">Coba aplikasi tanpa ribet daftar pakai Akun Guest.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-10 text-[11px] text-neutral-600">
            © {new Date().getFullYear()} String App. Built for seamless conversations.
          </p>
        </div>

        {/* SISI KANAN: CARD ACTION LOGIN */}
        <div className="flex w-full flex-col justify-center p-8 md:w-96 md:p-12">
          <header className="mb-8 text-center md:text-left">
            <h2 className="text-2xl font-bold text-white">Get Started</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Pilih metode masuk untuk mulai menjelajah.
            </p>
          </header>

          <div className="flex w-full flex-col gap-4">
            {/* Tombol Google */}
            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white px-5 text-sm font-bold text-neutral-900 transition-all hover:bg-neutral-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingType === "google" ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <FcGoogle size={22} />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="my-2 flex w-full items-center gap-3 text-xs text-neutral-500">
              <span className="h-px flex-1 bg-neutral-800" />
              <span>atau</span>
              <span className="h-px flex-1 bg-neutral-800" />
            </div>

            {/* Tombol Guest */}
            <button
              onClick={handleGuestLogin}
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900 px-5 text-sm font-bold text-white transition-all hover:bg-neutral-800 hover:border-neutral-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingType === "guest" ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Entering as Guest...</span>
                </>
              ) : (
                <>
                  <FiUser size={20} className="text-neutral-400" />
                  <span>Try as Guest Account</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-8 text-center text-xs text-neutral-500 leading-relaxed">
            Dengan masuk, kamu menyetujui Ketentuan Layanan & Kebijakan Privasi String.
          </p>
        </div>
      </motion.div>
    </div>
  );
}