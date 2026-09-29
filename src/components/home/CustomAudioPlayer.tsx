'use client';

import { Pause, Play, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRef, useState } from 'react';

export function CustomAudioPlayer({ src }: { src: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const onTimeUpdate = () => {
    if (!audioRef.current || !Number.isFinite(audioRef.current.duration)) return;
    setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[var(--rose-border)] bg-[var(--soft-pink)]/60 p-3">
      <audio ref={audioRef} src={src} onTimeUpdate={onTimeUpdate} onEnded={() => setIsPlaying(false)} className="hidden" />
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={togglePlay}
        aria-label={isPlaying ? 'Tạm dừng âm thanh' : 'Phát âm thanh'}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--rose)] text-white shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--rose)] focus-visible:ring-offset-2"
      >
        {isPlaying ? <Pause aria-hidden="true" className="h-4 w-4 fill-current" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4 fill-current" />}
      </motion.button>
      <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/80">
        <motion.div initial={false} animate={{ width: `${progress}%` }} className="absolute inset-y-0 left-0 rounded-full bg-[var(--rose)]" />
      </div>
      <Volume2 aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--muted-rose)]" />
    </div>
  );
}
