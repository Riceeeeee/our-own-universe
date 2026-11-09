/* eslint-disable @next/next/no-img-element */
import { CalendarHeart } from "lucide-react";
import type { ElapsedTime } from "./types";
import { BlossomTree, Cloud, Flowers, Landscape } from "./StoryIllustrations";
const units: Array<{ key: keyof ElapsedTime; label: string }> = [
  { key: "days", label: "Ngày" },
  { key: "hours", label: "Giờ" },
  { key: "minutes", label: "Phút" },
  { key: "seconds", label: "Giây" },
];
export function RelationshipCounter({ elapsed }: { elapsed: ElapsedTime }) {
  return (
    <section className="welcome-scene" aria-labelledby="universe-title">
      <Cloud className="hero-cloud hero-cloud-one cloud-drift" />
      <Cloud className="hero-cloud hero-cloud-two cloud-drift" />
      <BlossomTree />
      <div className="petals" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <i
            key={i}
            style={{ left: 10 + i * 15 + "%", animationDelay: i * 2.4 + "s" }}
          />
        ))}
      </div>
      <div className="welcome-copy">
        <p className="little-eyebrow">MỘT THẾ GIỚI NHỎ, HAI TRÁI TIM</p>
        <h1 id="universe-title">
          Our Own
          <br />
          <span>Universe</span>
          <span className="title-heart" aria-hidden="true">
            ♡
          </span>
        </h1>
        <p className="couple-names">
          <span aria-hidden="true">♥</span> Quang &amp; Linh{" "}
          <span aria-hidden="true">♥</span>
        </p>
        <p className="relationship-date">
          <CalendarHeart size={27} strokeWidth={1.5} />
          <span>
            Bên nhau từ <strong>15 / 09 / 2025</strong>
          </span>
        </p>
        <div
          className="relationship-counter"
          role="timer"
          aria-label="Thời gian đã bên nhau"
        >
          {units.map(({ key, label }) => (
            <div key={key}>
              <strong>{String(elapsed[key]).padStart(2, "0")}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="counter-caption">
          và còn thật nhiều ngày thương nhau <span>♡</span>
        </p>
      </div>
      <Landscape />
      <img
        className="welcome-couple idle-breathe"
        src="/illustrations/couple.webp"
        alt="Quang và Linh ngồi tựa vào nhau bên mèo nhỏ"
        width="900"
        height="600"
        fetchPriority="high"
      />
      <Flowers className="hero-flowers" />
      <a href="#mood" className="journey-link">
        Dạo một vòng cùng nhau <span>↓</span>
      </a>
    </section>
  );
}
