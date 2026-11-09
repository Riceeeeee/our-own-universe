"use client";
import { useState } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { MoodSlider } from "@/components/MoodSlider";
type MoodSectionProps = {
  mood: number;
  loading: boolean;
  onValueChange: (value: number[]) => void;
  onValueCommit: (value: number[]) => void;
};
const moods = [
  { value: 0, label: "Buồn", color: "#cbe8f6" },
  { value: 25, label: "Hơi buồn", color: "#e1cff7" },
  { value: 50, label: "Bình thường", color: "#ffe9c6" },
  { value: 75, label: "Rất vui", color: "#fbedad" },
  { value: 100, label: "Tuyệt vời", color: "#fad5df" },
];
function MoodCloud({ color, level }: { color: string; level: number }) {
  return (
    <svg viewBox="0 0 110 85" aria-hidden="true">
      <path
        d="M24 66C-1 68-3 37 17 33C12 14 36 7 47 20C55-1 85 7 86 28C113 23 121 61 94 65C74 72 43 73 24 66Z"
        fill={color}
        stroke="#fffaf5"
        strokeWidth="2.5"
      />
      <g fill="#775e83">
        <ellipse cx="39" cy="43" rx="2.8" ry="3.7" />
        <ellipse cx="69" cy="43" rx="2.8" ry="3.7" />
      </g>
      <g fill="#edabbc" opacity=".65">
        <ellipse cx="30" cy="50" rx="5" ry="3" />
        <ellipse cx="78" cy="50" rx="5" ry="3" />
      </g>
      <path
        d={
          level < 50
            ? "M48 55Q54 46 60 55"
            : level === 50
              ? "M49 51Q54 55 59 51"
              : "M47 50Q54 62 62 50"
        }
        fill="none"
        stroke="#775e83"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {level === 0 && (
        <path d="M75 53Q67 64 74 66Q81 65 75 53" fill="#a2caea" />
      )}
    </svg>
  );
}
export function MoodSection({
  mood,
  loading,
  onValueChange,
  onValueCommit,
}: MoodSectionProps) {
  const [fine, setFine] = useState(false);
  const selected = Math.min(4, Math.max(0, Math.round(mood / 25)));
  return (
    <section id="mood" className="mood-scene" aria-labelledby="mood-title">
      <div className="pastel-rainbow" aria-hidden="true" />
      <div className="scene-content">
        <p className="little-eyebrow">MÂY NHỎ KỂ CHUYỆN</p>
        <h2 id="mood-title" className="hand-heading">
          Hôm nay mình thế nào? <span>♡</span>
        </h2>
        <div className="mood-options" role="group" aria-label="Chọn tâm trạng">
          {moods.map((item, i) => (
            <button
              key={item.value}
              className={"mood-option " + (selected === i ? "selected" : "")}
              aria-pressed={selected === i}
              onClick={() => {
                onValueChange([item.value]);
                onValueCommit([item.value]);
              }}
            >
              <span className="mood-cloud">
                <MoodCloud color={item.color} level={item.value} />
                {selected === i && (
                  <span className="mood-check">
                    <Check size={14} />
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <p className="mood-feedback" role="status">
          {loading
            ? "Đang kết nối với vũ trụ của mình…"
            : mood <= 30
              ? "Có mình ở đây, cậu không một mình đâu."
              : mood <= 70
                ? "Một ngày bình yên, có cậu bên cạnh."
                : "Niềm vui của cậu làm cả vũ trụ sáng lên!"}{" "}
          <span>♡</span>
        </p>
        <button
          className="fine-mood-toggle"
          onClick={() => setFine(!fine)}
          aria-expanded={fine}
        >
          <SlidersHorizontal size={13} /> Điều chỉnh cảm xúc
        </button>
        {fine && (
          <div className="fine-mood">
            <MoodSlider
              aria-label="Mức độ tâm trạng"
              value={[mood]}
              max={100}
              step={1}
              onValueChange={onValueChange}
              onValueCommit={onValueCommit}
            />
            <output>{mood} / 100</output>
          </div>
        )}
      </div>
    </section>
  );
}
