/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef } from "react";
import { Heart } from "lucide-react";
import { Cloud } from "./StoryIllustrations";
type HugSectionProps = {
  presenceState: Record<string, { isHugging: boolean }>;
  specialConnection: boolean;
  isPlayingHug: boolean;
  pendingHugs: number;
  hugSequence: number;
  onSendHug: () => void;
  onStartHugging: () => void;
  onStopHugging: () => void;
};
export function HugSection({
  presenceState,
  specialConnection,
  isPlayingHug,
  pendingHugs,
  hugSequence,
  onSendHug,
  onStartHugging,
  onStopHugging,
}: HugSectionProps) {
  const held = useRef(false);
  const stop = () => {
    if (held.current) {
      held.current = false;
      onStopHugging();
    }
  };
  return (
    <section
      id="hug"
      className={
        "hug-scene " + (isPlayingHug || specialConnection ? "hug-active" : "")
      }
      aria-labelledby="hug-title"
    >
      <Cloud className="hug-cloud hug-cloud-left cloud-drift" />
      <Cloud className="hug-cloud hug-cloud-right cloud-drift" />
      <div className="hug-world">
        <div className="hug-rays" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <button
          className="hug-heart"
          aria-label="Gửi một cái ôm; nhấn giữ để kết nối"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = true;
            onStartHugging();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onClick={onSendHug}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              held.current = true;
              onStartHugging();
            }
          }}
          onKeyUp={stop}
          onBlur={stop}
        >
          <svg viewBox="0 0 300 270" aria-hidden="true">
            <path
              d="M150 249C129 234 18 171 11 97C2 9 111-15 150 50C197-17 301 8 290 98C281 174 171 235 150 249Z"
              fill="#f7a9b8"
              stroke="#fff5ed"
              strokeWidth="4"
            />
            <path
              d="M151 232C128 216 34 158 30 99C24 33 103 12 139 66M172 55C212 13 276 42 273 97"
              fill="none"
              stroke="#ffc4cc"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M46 77Q51 52 73 46"
              fill="none"
              stroke="#ffdae0"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </svg>
          <span id="hug-title">
            Gửi một
            <br />
            cái ôm ♡
          </span>
          {pendingHugs > 1 && <b className="hug-badge">+{pendingHugs - 1}</b>}
        </button>
        <img
          className="hug-cats"
          src="/illustrations/cats.webp"
          width="280"
          height="190"
          alt="Hai chú mèo ôm nhau"
          loading="lazy"
        />
        {isPlayingHug && (
          <div className="hug-burst" key={hugSequence} aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <Heart
                key={i}
                style={{
                  left: 12 + i * 12 + "%",
                  animationDelay: i * 0.07 + "s",
                }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="couple-presence">
        {["Quang", "Linh"].map((name) => (
          <span
            key={name}
            className={presenceState[name]?.isHugging ? "is-hugging" : ""}
          >
            <i className={presenceState[name] ? "online" : ""} />
            {name}
            <Heart size={12} />
          </span>
        ))}
      </div>
      <p className="hug-feedback" role="status">
        {specialConnection
          ? "Hai trái tim đang cùng một nhịp ♡"
          : isPlayingHug
            ? "Một cái ôm ấm áp đang bay tới cậu ♡"
            : "Chạm để gửi yêu thương · Giữ để cùng kết nối"}
      </p>
    </section>
  );
}
