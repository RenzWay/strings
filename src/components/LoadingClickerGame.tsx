import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiZap, FiAward, FiLoader } from "react-icons/fi";

interface Particle {
  id: number;
  x: number;
  y: number;
  text: string;
  color?: string;
}

interface Bubble {
  id: number;
  x: number; // percentage 10% - 90%
  y: number; // percentage 20% - 80%
  size: number;
  points: number;
  color: string;
}

const BUBBLE_COLORS = [
  "bg-sky-500/80 border-sky-300 shadow-sky-500/50",
  "bg-indigo-500/80 border-indigo-300 shadow-indigo-500/50",
  "bg-purple-500/80 border-purple-300 shadow-purple-500/50",
  "bg-amber-500/80 border-amber-300 shadow-amber-500/50",
  "bg-emerald-500/80 border-emerald-300 shadow-emerald-500/50",
];

export default function LoadingClickerGame() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem("loading_high_score");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [combo, setCombo] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastClickRef = useRef<number>(0);

  // Combo timer check
  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastClickRef.current > 1200 && combo > 0) {
        setCombo(0);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [combo]);

  // High score update
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("loading_high_score", score.toString());
    }
  }, [score, highScore]);

  // Spawn random floating bubbles
  useEffect(() => {
    const interval = setInterval(() => {
      setBubbles((prev) => {
        if (prev.length >= 6) return prev;
        const newBubble: Bubble = {
          id: Date.now() + Math.random(),
          x: Math.floor(Math.random() * 70) + 15,
          y: Math.floor(Math.random() * 60) + 20,
          size: Math.floor(Math.random() * 20) + 36, // 36px - 56px
          points: Math.random() > 0.7 ? 5 : 2,
          color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
        };
        return [...prev, newBubble];
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  const addParticle = (x: number, y: number, text: string, color?: string) => {
    const newId = Date.now() + Math.random();
    setParticles((prev) => [...prev, { id: newId, x, y, text, color }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== newId));
    }, 800);
  };

  const getMultiplier = (currentCombo: number) => {
    if (currentCombo >= 30) return 5;
    if (currentCombo >= 15) return 3;
    if (currentCombo >= 5) return 2;
    return 1;
  };

  const handleOrbClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : e.clientX;
    const y = rect ? e.clientY - rect.top : e.clientY;

    const now = Date.now();
    lastClickRef.current = now;

    const nextCombo = combo + 1;
    setCombo(nextCombo);

    const mult = getMultiplier(nextCombo);
    const addedPoints = 1 * mult;
    setScore((prev) => prev + addedPoints);

    const text = mult > 1 ? `+${addedPoints} (${mult}x)` : `+${addedPoints}`;
    const color = mult >= 5 ? "text-amber-400 font-extrabold text-lg" : mult >= 2 ? "text-sky-400 font-bold" : "text-white";
    addParticle(x, y, text, color);
  };

  const handleBubbleClick = (e: React.MouseEvent, bubbleId: number, points: number) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : e.clientX;
    const y = rect ? e.clientY - rect.top : e.clientY;

    setBubbles((prev) => prev.filter((b) => b.id !== bubbleId));

    const now = Date.now();
    lastClickRef.current = now;
    const nextCombo = combo + 1;
    setCombo(nextCombo);

    const mult = getMultiplier(nextCombo);
    const addedPoints = points * mult;
    setScore((prev) => prev + addedPoints);

    addParticle(x, y, `BOOM! +${addedPoints}`, "text-emerald-400 font-extrabold text-xl");
  };

  // Dynamic funny loading commentary based on score
  const getStatusText = () => {
    if (score === 0) return "Bosen nunggu loading? Klik orb atau gelembung di layar! 🎮";
    if (score < 15) return "Mempercepat loading 0.001% per klik... 🚀";
    if (score < 40) return "Kecepatan server meningkat secara psikologis! ⚡";
    if (score < 80) return "Loading-nya panik lihat jari cepat kamu! 🔥";
    if (score < 150) return "ULTRA TAPPER LOADING! Jaringan gemetar! 🌩️";
    return "GODLIKE TAPPER! Rekor tak tertandingi! 🏆";
  };

  const multiplier = getMultiplier(combo);

  return (
    <div
      ref={containerRef}
      className="relative flex h-screen w-full flex-col items-center justify-between bg-neutral-950 text-white p-6 overflow-hidden select-none"
    >
      {/* Dynamic Ambient Background Lights */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header Stats */}
      <div className="z-10 flex w-full max-w-sm items-center justify-between bg-neutral-900/80 backdrop-blur-md px-5 py-3 rounded-2xl border border-neutral-800 shadow-xl">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <FiZap size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">SCORE</span>
            <span className="text-xl font-black text-white">{score}</span>
          </div>
        </div>

        {/* Combo Indicator */}
        {combo >= 3 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-linear-to-r from-amber-500/20 to-red-500/20 border border-amber-500/40 text-amber-400 font-extrabold text-xs animate-pulse"
          >
            <span>🔥 {combo} COMBO</span>
            <span className="bg-amber-400 text-black px-1.5 py-0.5 rounded-full text-[10px]">
              {multiplier}x
            </span>
          </motion.div>
        )}

        <div className="flex items-center gap-2 text-right">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">HIGH SCORE</span>
            <span className="text-xl font-black text-amber-400">{highScore}</span>
          </div>
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <FiAward size={18} />
          </div>
        </div>
      </div>

      {/* Floating Target Bubbles */}
      <AnimatePresence>
        {bubbles.map((b) => (
          <motion.button
            key={b.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [1, 1.1, 1], opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.3, repeat: Infinity, repeatType: "reverse", repeatDelay: 0.5 }}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
            }}
            onClick={(e) => handleBubbleClick(e, b.id, b.points)}
            className={`absolute z-20 flex items-center justify-center rounded-full border shadow-lg cursor-pointer transition-transform active:scale-75 ${b.color}`}
          >
            <span className="text-xs font-black text-white drop-shadow-md">
              +{b.points}
            </span>
          </motion.button>
        ))}
      </AnimatePresence>

      {/* Floating Text Particles (+1, +2, BOOM!) */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, y: p.y - 10, scale: 0.8 }}
          animate={{ opacity: 0, y: p.y - 60, scale: 1.2 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{ left: p.x, top: p.y }}
          className={`pointer-events-none absolute z-30 transform -translate-x-1/2 -translate-y-1/2 font-black ${
            p.color || "text-white"
          } drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`}
        >
          {p.text}
        </motion.div>
      ))}

      {/* Center Interactive Orb */}
      <div className="z-10 flex flex-col items-center justify-center my-auto">
        <motion.div
          whileTap={{ scale: 0.88, rotate: -3 }}
          onClick={handleOrbClick}
          className="relative flex items-center justify-center size-40 md:size-48 rounded-full bg-neutral-900 border-2 border-sky-500/40 shadow-[0_0_50px_rgba(14,165,233,0.25)] cursor-pointer hover:border-sky-400 transition-colors group"
        >
          {/* Animated Outer Loading Ring */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-sky-500 border-r-purple-500 animate-spin" />
          <div className="absolute -inset-1 rounded-full border border-sky-500/20 animate-ping opacity-30 pointer-events-none" />

          {/* Central Logo / Tap Symbol */}
          <div className="flex flex-col items-center justify-center gap-1 group-active:scale-95 transition-transform">
            <span className="text-4xl font-black bg-linear-to-r from-sky-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent tracking-tighter">
              String
            </span>
            <span className="text-[11px] font-bold tracking-widest text-sky-400 uppercase bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
              TAP ME! 👆
            </span>
          </div>
        </motion.div>

        {/* Dynamic Status commentary */}
        <motion.p
          key={getStatusText()}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-sm font-medium text-neutral-300 text-center max-w-xs px-4 py-2 rounded-xl bg-neutral-900/60 border border-neutral-800"
        >
          {getStatusText()}
        </motion.p>
      </div>

      {/* Bottom Loading Indicator */}
      <div className="z-10 flex flex-col items-center gap-2 mb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-400 bg-neutral-900/90 px-4 py-2 rounded-full border border-neutral-800">
          <FiLoader className="animate-spin text-sky-400" size={16} />
          <span>Memuat aplikasi, harap tunggu...</span>
        </div>
      </div>
    </div>
  );
}
