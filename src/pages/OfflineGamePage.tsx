import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiWifiOff,
  FiRefreshCw,
  FiZap,
  FiAward,
  FiClock,
  FiPlay,
  FiTarget,
} from "react-icons/fi";

interface Target {
  id: number;
  type: "standard" | "golden" | "speed" | "bomb";
  x: number; // percentage
  y: number; // percentage
  size: number;
  points: number;
  label: string;
  color: string;
}

interface ClickParticle {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

const GAME_DURATION = 30; // 30 seconds

export default function OfflineGamePage() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem("offline_high_score");
    return saved ? parseInt(saved, 10) : 0;
  });
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [targets, setTargets] = useState<Target[]>([]);
  const [particles, setParticles] = useState<ClickParticle[]>([]);
  const arenaRef = useRef<HTMLDivElement>(null);
  const lastCatchRef = useRef<number>(0);

  // High score tracking
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("offline_high_score", score.toString());
    }
  }, [score, highScore]);

  // Timer countdown
  useEffect(() => {
    let timer;
    if (isPlaying && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPlaying(false);
            setIsGameOver(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);

  // Combo decay
  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastCatchRef.current > 1300 && combo > 0) {
        setCombo(0);
      }
    }, 300);
    return () => clearInterval(interval);
  }, [combo]);

  // Spawn targets periodically during play
  useEffect(() => {
    if (!isPlaying) {
      setTargets([]);
      return;
    }

    const spawnTarget = () => {
      setTargets((prev) => {
        if (prev.length >= 5) return prev;

        const rand = Math.random();
        let type: Target["type"] = "standard";
        let points = 1;
        let label = "S";
        let color = "bg-sky-500 border-sky-300 shadow-sky-500/50";
        let size = 48;

        if (rand > 0.85) {
          type = "golden";
          points = 5;
          label = "⭐";
          color = "bg-amber-500 border-amber-300 shadow-amber-500/60";
          size = 42;
        } else if (rand > 0.65) {
          type = "speed";
          points = 3;
          label = "⚡";
          color = "bg-indigo-500 border-indigo-300 shadow-indigo-500/50";
          size = 40;
        } else if (rand < 0.15) {
          type = "bomb";
          points = -3;
          label = "💣";
          color = "bg-red-500 border-red-300 shadow-red-500/60";
          size = 46;
        }

        const newTarget: Target = {
          id: Date.now() + Math.random(),
          type,
          x: Math.floor(Math.random() * 75) + 12,
          y: Math.floor(Math.random() * 70) + 15,
          size,
          points,
          label,
          color,
        };
        return [...prev, newTarget];
      });
    };

    // Initial targets spawn
    spawnTarget();
    spawnTarget();

    const interval = setInterval(spawnTarget, 900);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const addParticle = (x: number, y: number, text: string, color: string) => {
    const id = Date.now() + Math.random();
    setParticles((prev) => [...prev, { id, x, y, text, color }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 800);
  };

  const getMultiplier = (c: number) => {
    if (c >= 25) return 5;
    if (c >= 12) return 3;
    if (c >= 5) return 2;
    return 1;
  };

  const handleStartGame = () => {
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_DURATION);
    setIsGameOver(false);
    setIsPlaying(true);
  };

  const handleTargetClick = (e: React.MouseEvent, target: Target) => {
    e.stopPropagation();
    if (!isPlaying) return;

    const rect = arenaRef.current?.getBoundingClientRect();
    const x = rect ? e.clientX - rect.left : e.clientX;
    const y = rect ? e.clientY - rect.top : e.clientY;

    // Remove clicked target
    setTargets((prev) => prev.filter((t) => t.id !== target.id));

    lastCatchRef.current = Date.now();

    if (target.type === "bomb") {
      setCombo(0);
      setScore((prev) => Math.max(0, prev - 3));
      addParticle(x, y, "BOMB! -3", "text-red-500 font-extrabold text-xl");
      return;
    }

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const mult = getMultiplier(nextCombo);
    const addedPoints = target.points * mult;

    setScore((prev) => prev + addedPoints);

    let pText = `+${addedPoints}`;
    let pColor = "text-sky-400 font-bold";
    if (target.type === "golden") {
      pText = `GOLDEN! +${addedPoints}`;
      pColor = "text-amber-400 font-extrabold text-xl";
    } else if (mult > 1) {
      pText = `+${addedPoints} (${mult}x)`;
      pColor = "text-indigo-400 font-extrabold";
    }

    addParticle(x, y, pText, pColor);
  };

  const mult = getMultiplier(combo);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-white p-4 overflow-hidden select-none">
      {/* Dynamic Background Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Offline Status Badge */}
      <div className="z-10 flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-1.5 rounded-full mb-4">
        <FiWifiOff size={16} className="animate-pulse" />
        <span className="text-xs font-bold uppercase tracking-wider">
          Kamu Sedang Offline
        </span>
      </div>

      <h1 className="z-10 text-3xl font-black bg-linear-to-r from-sky-400 via-indigo-300 to-amber-400 bg-clip-text text-transparent mb-1">
        String Rush 🎯
      </h1>
      <p className="z-10 text-xs text-neutral-400 text-center max-w-xs mb-4">
        Internet terputus? Tangkap target sebanyak mungkin sebelum waktu 30
        detik habis!
      </p>

      {/* Dashboard Stats */}
      <div className="z-10 flex items-center gap-4 mb-4 bg-neutral-900/90 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-neutral-800 shadow-xl w-full max-w-md justify-between">
        {/* Score */}
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <FiZap size={18} />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold tracking-wider text-neutral-500 block">
              SKOR
            </span>
            <span className="text-xl font-black text-sky-400">{score}</span>
          </div>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-xl border border-neutral-800">
          <FiClock
            className={
              timeLeft <= 5 ? "text-red-500 animate-bounce" : "text-amber-400"
            }
            size={16}
          />
          <div>
            <span className="text-[9px] uppercase font-bold tracking-wider text-neutral-500 block">
              WAKTU
            </span>
            <span
              className={`text-base font-black ${timeLeft <= 5 ? "text-red-500 animate-pulse" : "text-white"}`}
            >
              {timeLeft}s
            </span>
          </div>
        </div>

        {/* High Score */}
        <div className="flex items-center gap-2 text-right">
          <div>
            <span className="text-[9px] uppercase font-bold tracking-wider text-neutral-500 block">
              REKOR
            </span>
            <span className="text-xl font-black text-amber-400">
              {highScore}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <FiAward size={18} />
          </div>
        </div>
      </div>

      {/* Combo Badge Banner */}
      {combo >= 3 && isPlaying && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="z-10 mb-2 flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-black shadow-lg animate-pulse"
        >
          <span>🔥 COMBO {combo}!</span>
          <span className="bg-amber-400 text-black px-1.5 py-0.5 rounded-full text-[10px]">
            {mult}x POIN
          </span>
        </motion.div>
      )}

      {/* Arena Game Window */}
      <div
        ref={arenaRef}
        className="relative w-full max-w-md h-88 bg-neutral-900/80 backdrop-blur-md border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl z-10"
      >
        {/* Particles Popups */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, y: p.y, scale: 0.8 }}
            animate={{ opacity: 0, y: p.y - 50, scale: 1.2 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ left: p.x, top: p.y }}
            className={`pointer-events-none absolute z-40 transform -translate-x-1/2 -translate-y-1/2 font-black ${p.color} drop-shadow-md`}
          >
            {p.text}
          </motion.div>
        ))}

        {/* Start / Game Over Overlay */}
        {!isPlaying ? (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-6 text-center">
            {isGameOver ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center"
              >
                <div className="p-4 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 mb-3 animate-bounce">
                  <FiAward size={36} />
                </div>
                <h2 className="text-2xl font-black text-white mb-1">
                  Permainan Selesai! 🎉
                </h2>
                <p className="text-sm text-neutral-400 mb-4">
                  Skor Akhir Kamu:{" "}
                  <span className="text-sky-400 font-extrabold text-lg">
                    {score}
                  </span>
                  {score >= highScore && score > 0 && (
                    <span className="block text-amber-400 font-bold text-xs mt-1">
                      🏆 REKOR BARU!
                    </span>
                  )}
                </p>
                <button
                  onClick={handleStartGame}
                  className="flex items-center gap-2 bg-linear-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-black text-sm px-6 py-3 rounded-full transition-transform active:scale-95 shadow-lg shadow-sky-500/30 cursor-pointer"
                >
                  <FiPlay size={18} />
                  Main Lagi
                </button>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="p-4 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/30 mb-3">
                  <FiTarget size={36} />
                </div>
                <h2 className="text-xl font-black text-white mb-2">
                  Siap Uji Ketangkasan?
                </h2>
                <ul className="text-xs text-neutral-400 space-y-1 mb-5 text-left bg-neutral-950/60 p-3 rounded-xl border border-neutral-800">
                  <li>
                    🔹 <b className="text-sky-400">S (Biru)</b>: +1 Poin
                  </li>
                  <li>
                    ⚡ <b className="text-indigo-400">Cepat (Ungu)</b>: +3 Poin
                  </li>
                  <li>
                    ⭐ <b className="text-amber-400">Bintang (Emas)</b>: +5 Poin
                  </li>
                  <li>
                    💣 <b className="text-red-400">Bom (Merah)</b>: -3 Poin &
                    Reset Kombo
                  </li>
                </ul>
                <button
                  onClick={handleStartGame}
                  className="flex items-center gap-2 bg-linear-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-black text-sm px-6 py-3 rounded-full transition-transform active:scale-95 shadow-lg shadow-sky-500/30 cursor-pointer"
                >
                  <FiZap size={18} />
                  Mulai Rush (30 Detik)
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Active Target Buttons */
          <AnimatePresence>
            {targets.map((t) => (
              <motion.button
                key={t.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [1, 1.08, 1], opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{
                  duration: 0.3,
                  repeat: Infinity,
                  repeatType: "reverse",
                  repeatDelay: 0.6,
                }}
                style={{
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  width: `${t.size}px`,
                  height: `${t.size}px`,
                }}
                onClick={(e) => handleTargetClick(e, t)}
                className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border shadow-xl cursor-pointer transition-transform active:scale-75 ${t.color}`}
              >
                <span className="text-base font-black text-white drop-shadow-md">
                  {t.label}
                </span>
              </motion.button>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Manual Connection Retry Button */}
      <button
        onClick={() => window.location.reload()}
        className="mt-6 z-10 flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white bg-neutral-900/80 px-4 py-2 rounded-full border border-neutral-800 transition-colors cursor-pointer"
      >
        <FiRefreshCw size={14} className="animate-spin text-sky-400" /> Coba
        Sambung Ulang Internet
      </button>
    </div>
  );
}
