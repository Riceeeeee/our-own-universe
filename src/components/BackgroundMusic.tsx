"use client";

import { useState, useRef, useEffect } from "react";
import { VolumeX, Music } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
} from "framer-motion";

const MUSIC_URL =
  "https://xapkuolecixkjmzwcope.supabase.co/storage/v1/object/public/memories_assets/0.9523935818320307.mp3";

export function BackgroundMusic() {
  const reducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio object if not already done
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = "anonymous"; // Enable CORS for caching
      audioRef.current.src = MUSIC_URL;
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3; // Default volume 30%
    }

    return () => {
      // Cleanup is tricky with persistence requirements,
      // but if the component truly unmounts (app close), we pause.
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      // Handle browser autoplay policies
      const playPromise = audioRef.current.play();

      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            console.error("Playback failed:", error);
            setIsPlaying(false);
          });
      }
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="music-control fixed z-[60]">
        <motion.button
          onClick={togglePlay}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className={`relative flex h-11 w-11 items-center justify-center rounded-full border shadow-[0_10px_25px_rgba(174,63,91,0.16)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2 ${
            isPlaying
              ? "border-[var(--rose)] bg-[var(--rose)] text-white"
              : "border-white/90 bg-white/72 text-[var(--rose)] backdrop-blur-md"
          }`}
          aria-label={isPlaying ? "Tắt nhạc" : "Bật nhạc nền"}
          aria-pressed={isPlaying}
          title={isPlaying ? "Tắt nhạc" : "Bật nhạc nền"}
        >
          {/* Pulse animation ring when playing */}
          {isPlaying && !reducedMotion && (
            <motion.div
              initial={{ opacity: 0.5, scale: 1 }}
              animate={{ opacity: 0, scale: 1.5 }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 z-[-1] rounded-full bg-[var(--coral)]"
            />
          )}

          <AnimatePresence mode="wait">
            {isPlaying ? (
              <motion.div
                key="playing"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                className="relative"
              >
                {/* Rotating music note when playing */}
                <motion.div
                  animate={{ rotate: reducedMotion ? 0 : 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  <Music className="w-5 h-5" />
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="paused"
                initial={{ scale: 0, rotate: 90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: -90 }}
              >
                <VolumeX className="w-5 h-5" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
