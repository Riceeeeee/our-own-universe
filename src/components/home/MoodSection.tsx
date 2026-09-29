'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Smile } from 'lucide-react';
import { MoodSlider } from '@/components/MoodSlider';
import { SectionHeading } from './SectionHeading';

type MoodSectionProps = {
  mood: number;
  loading: boolean;
  onValueChange: (value: number[]) => void;
  onValueCommit: (value: number[]) => void;
};

const moodStops = [
  { value: 0, emoji: '☹️', label: 'Buồn' },
  { value: 25, emoji: '😕', label: 'Hơi buồn' },
  { value: 50, emoji: '🙂', label: 'Bình thường' },
  { value: 75, emoji: '😊', label: 'Rất vui' },
  { value: 100, emoji: '😍', label: 'Tuyệt vời' },
];

function getMoodInfo(level: number) {
  if (level <= 20) return { emoji: '☹️', text: 'Cần một cái ôm quá...' };
  if (level <= 40) return { emoji: '😕', text: 'Hơi buồn một chút.' };
  if (level <= 60) return { emoji: '🙂', text: 'Bình thường nè.' };
  if (level <= 80) return { emoji: '😊', text: 'Đang thấy vui vui!' };
  return { emoji: '🌟', text: 'Cực kỳ hạnh phúc luôn!' };
}

function getMoodMessage(mood: number) {
  if (mood <= 30) return 'Yên tâm, có mình luôn ở đây với cậu nhé! 💙';
  if (mood <= 70) return 'Cứ nhẹ nhàng và bình yên như thế này thôi cậu nhé. ✨';
  return 'Hạnh phúc ngập tràn cả vũ trụ của hai đứa mình luôn! 💖';
}

export function MoodSection({ mood, loading, onValueChange, onValueCommit }: MoodSectionProps) {
  const moodInfo = getMoodInfo(mood);

  return (
    <section aria-labelledby="mood-title" className="romantic-card p-5 sm:p-6">
      <SectionHeading
        icon={Smile}
        title="Tâm trạng hôm nay"
        action={<span className="hidden pt-2 text-xs font-medium text-[var(--muted-rose)] min-[430px]:block sm:text-sm">Bạn đang thấy thế nào?</span>}
      />

      <div className="mt-6">
        <div className="relative px-1 pt-8">
          <motion.output
            key={mood}
            initial={{ opacity: 0.7, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-0 -translate-x-1/2 rounded-lg bg-[var(--rose)] px-2.5 py-1 text-xs font-semibold tabular-nums text-white shadow-[0_6px_16px_rgba(174,63,91,0.24)] after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-x-[5px] after:border-t-[5px] after:border-x-transparent after:border-t-[var(--rose)]"
            style={{ left: `clamp(1rem, ${mood}%, calc(100% - 1rem))` }}
            aria-live="polite"
          >
            {mood}
          </motion.output>
          <MoodSlider
            aria-label="Mức độ tâm trạng"
            defaultValue={[50]}
            value={[mood]}
            max={100}
            step={1}
            onValueChange={onValueChange}
            onValueCommit={onValueCommit}
          />
        </div>

        <div className="mt-5 grid grid-cols-5 gap-1">
          {moodStops.map((item) => (
            <div key={item.value} className="min-w-0 text-center">
              <span
                className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-xl transition sm:h-11 sm:w-11 sm:text-2xl ${
                  Math.abs(mood - item.value) <= 12
                    ? 'bg-[var(--soft-pink)] shadow-[0_0_0_4px_rgba(244,163,174,0.18)]'
                    : 'bg-white/55'
                }`}
              >
                {item.emoji}
              </span>
              <span className="mt-1.5 block truncate text-[0.62rem] font-medium text-[var(--wine-soft)] sm:text-xs">
                {item.label}
              </span>
              <span className="mt-0.5 block text-[0.62rem] tabular-nums text-[var(--muted-rose)] sm:text-xs">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 min-h-[8.5rem] rounded-[1.4rem] border border-white/80 bg-white/48 p-4 text-center shadow-inner sm:min-h-[7.5rem]">
          {loading ? (
            <div className="flex h-24 items-center justify-center text-sm text-[var(--muted-rose)] animate-pulse">
              Đang kết nối...
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={moodInfo.text}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24 }}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="text-3xl" aria-hidden="true">{moodInfo.emoji}</span>
                <strong className="font-serif text-lg text-[var(--wine)]">{moodInfo.text}</strong>
                <p className="max-w-md text-sm leading-relaxed text-[var(--wine-soft)]">{getMoodMessage(mood)}</p>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
}
