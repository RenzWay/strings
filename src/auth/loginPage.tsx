import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { stringModel } from "../model/string-model";


export default function LoginPage() {
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      await stringModel.loginWithGoogle();
      navigate("/");
    } catch (err) {
      console.error("error logging", err);
      alert(`Gagal login dengan Google: ${err}`);
    }
  };

  const handleGuestLogin = async () => {
    try {
      await stringModel.loginAsGuest();
      navigate("/");
    } catch (err) {
      console.error("error logging", err);
      alert(`Failure login guest: ${err}`);
    }
  };
  return (
    <motion.section
      className="flex w-full justify-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}>
      <div className="flex min-h-100 w-full max-w-107.5 flex-col items-center rounded-xl bg-zinc-800 px-8 py-12 shadow-2xl shadow-black/30 md:min-h-100 md:max-w-130 md:px-24">
        <header className="text-center">
          <h1 className="m-0 p-2 text-2xl font-bold md:text-3xl">Login</h1>
          <p className="m-0 text-sm font-medium text-zinc-200">
            Welcome to string
          </p>
        </header>

        <div className="mt-16 flex w-full max-w-60 flex-col items-center gap-7">
          <button
            onClick={handleGoogleLogin}
            className="flex h-11 w-full items-center justify-center gap-5 rounded-lg bg-black px-5 text-sm font-bold text-white transition-colors hover:bg-zinc-950">
            <FcGoogle size={22} className="text-blue-500" />
            Login with google
          </button>

          <div className="flex w-full items-center gap-3 text-xs text-zinc-300">
            <span className="h-px flex-1 bg-zinc-500" />
            or
            <span className="h-px flex-1 bg-zinc-500" />
          </div>

          <button
            onClick={handleGuestLogin}
            className="flex h-11 w-full items-center justify-center gap-3 rounded-lg bg-black px-5 text-sm font-bold text-white transition-colors hover:bg-zinc-950">
            <FiUser size={19} />
            Login with guest account
          </button>
        </div>
      </div>
    </motion.section>
  );
}
