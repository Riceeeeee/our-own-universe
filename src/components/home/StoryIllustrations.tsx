/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

export function Cloud({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 90"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M23 77C-5 75 1 45 27 43C20 19 56 8 72 28C78-10 135-4 141 27C165 12 191 29 185 48C225 40 235 81 203 81Z" />
    </svg>
  );
}

export function Flowers({
  className = "",
  pink = false,
}: {
  className?: string;
  pink?: boolean;
}) {
  return (
    <svg
      className={`flowers ${className}`}
      viewBox="0 0 230 110"
      fill="none"
      aria-hidden="true"
    >
      {[
        { x: 22, y: 68, s: 0.8 },
        { x: 75, y: 38, s: 1 },
        { x: 122, y: 80, s: 0.6 },
        { x: 177, y: 52, s: 1.1 },
        { x: 210, y: 91, s: 0.55 },
      ].map(({ x, y, s }, i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path
            d="M0 28Q4 13 0 0M2 22Q-18 8-16 21Q-7 28 2 25M3 16Q17 0 17 13Q12 22 3 20"
            fill="#aec18b"
            stroke="#a2b77f"
            strokeWidth="2"
          />
          <g fill={pink ? "#fac8d6" : "#fff9e7"}>
            <ellipse cy="-9" rx="6" ry="9" />
            <ellipse
              cx="9"
              cy="-2"
              rx="9"
              ry="6"
              transform="rotate(-20 9 -2)"
            />
            <ellipse cx="6" cy="8" rx="6" ry="9" transform="rotate(-35 6 8)" />
            <ellipse cx="-6" cy="8" rx="6" ry="9" transform="rotate(35 -6 8)" />
            <ellipse cx="-9" cy="-2" rx="9" ry="6" />
          </g>
          <circle r="5" fill="#efce76" />
        </g>
      ))}
    </svg>
  );
}

export function BlossomTree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 460"
      className={`blossom-tree ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M28 458C34 371 22 305 64 231L126 120L137 123L91 226L202 138L211 147L98 253L70 303L186 246L192 256L63 328L57 457Z"
        fill="#b99586"
        stroke="#a78a7b"
        strokeWidth="3"
      />
      <path
        d="M63 273L35 164L43 153L77 240M93 229L98 85L109 87L107 211M153 189L252 155L257 165L137 214M107 331L202 284"
        stroke="#b99586"
        strokeWidth="11"
        strokeLinecap="round"
      />
      {[
        { x: 42, y: 135, r: 43 },
        { x: 91, y: 83, r: 48 },
        { x: 156, y: 100, r: 54 },
        { x: 211, y: 128, r: 45 },
        { x: 256, y: 162, r: 49 },
        { x: 301, y: 192, r: 32 },
        { x: 69, y: 205, r: 50 },
        { x: 125, y: 171, r: 55 },
        { x: 191, y: 193, r: 55 },
        { x: 44, y: 259, r: 32 },
        { x: 138, y: 252, r: 34 },
      ].map(({ x, y, r }, i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 2 ? "#f8c6d6" : "#f9bfcf"} />
          <circle
            cx={x - r * 0.6}
            cy={y - r * 0.2}
            r={r * 0.6}
            fill="#ffd5df"
          />
          <circle
            cx={x + r * 0.6}
            cy={y + r * 0.2}
            r={r * 0.55}
            fill="#fac5d4"
          />
        </g>
      ))}
      {Array.from({ length: 35 }, (_, i) => {
        const x = 24 + ((i * 67) % 280),
          y = 65 + ((i * 41) % 206);
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${i * 19})`}
            fill={i % 3 ? "#fff0ee" : "#ffe0e4"}
          >
            <ellipse cy="-6" rx="4" ry="6" />
            <ellipse cx="6" cy="-1" rx="6" ry="4" />
            <ellipse cx="3" cy="5" rx="4" ry="6" />
            <ellipse cx="-4" cy="4" rx="4" ry="6" />
            <ellipse cx="-6" cy="-2" rx="6" ry="4" />
            <circle r="2.5" fill="#eaaaaf" />
          </g>
        );
      })}
    </svg>
  );
}

export function Landscape({
  className = "",
  sunset = false,
}: {
  className?: string;
  sunset?: boolean;
}) {
  return (
    <svg
      className={`landscape ${className}`}
      viewBox="0 0 1440 340"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 160Q150 75 310 160T630 143T950 120T1240 125T1440 103V340H0Z"
        fill={sunset ? "#d9c5e2" : "#d9dfce"}
      />
      <path
        d="M0 210Q210 120 420 200T820 190T1110 150T1440 167V340H0Z"
        fill={sunset ? "#c8c3dc" : "#c4d3b1"}
      />
      {!sunset && (
        <g fill="#fff7ed" stroke="#e8c3be" strokeWidth="1.5">
          <path d="M1150 156V125H1182V156Z" />
          <path d="M1142 125L1166 106L1190 125Z" fill="#f4c4c8" />
          <path d="M1220 144V101H1268V144Z" />
          <path d="M1211 101L1244 78L1276 101Z" fill="#edc2c4" />
          <path d="M1310 151V124H1342V151Z" />
          <path d="M1303 124L1326 107L1350 124Z" fill="#f4c4c8" />
          <path d="M1240 78V29H1247V78M1237 34H1250M1243 29V11" />
          <g fill="#c1c7cf" stroke="none">
            <path d="M1158 139H1164V147H1158ZM1171 132H1177V139H1171ZM1231 112H1238V120H1231ZM1251 112H1258V120H1251ZM1320 133H1326V141H1320Z" />
          </g>
        </g>
      )}
      <path
        d="M0 255Q160 176 360 246T740 245T1110 220T1440 240V340H0Z"
        fill={sunset ? "#d5d3bd" : "#dce3b9"}
      />
      <path
        d="M0 287Q200 240 430 292T920 281T1440 280V340H0Z"
        fill={sunset ? "#c6d3a7" : "#e8ebcb"}
      />
    </svg>
  );
}

export function WoodenSign({
  children,
  id,
}: {
  children: ReactNode;
  id: string;
}) {
  return (
    <h2 id={id} className="wooden-sign">
      <svg viewBox="0 0 320 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M40 13Q150-2 282 9L308 31Q317 44 301 65L281 79L37 91Q3 89 11 57L18 32Z"
          fill="#ffe1d0"
          stroke="#d8ad96"
          strokeWidth="2"
        />
        <path
          d="M41 19L277 14L300 33Q308 44 293 62L278 73L38 84Q12 82 19 58L25 36Z"
          fill="none"
          stroke="#fff8e8"
          strokeWidth="3"
        />
        <path
          d="M34 43L19 42M276 66L288 65M45 75L70 73M246 20L270 20"
          stroke="#edc3ad"
          strokeWidth="2"
        />
        <path
          d="M14 45Q-12 18 9 13Q22 25 14 45M15 55Q-10 48-5 67Q7 72 15 55M20 76Q-2 80 5 94Q18 94 20 76"
          fill="#b7c995"
          stroke="#92aa76"
          strokeWidth="2"
        />
      </svg>
      <span>
        {children}
        <span aria-hidden="true"> ♡</span>
      </span>
    </h2>
  );
}

export function SunsetScene() {
  return (
    <footer className="sunset-scene">
      <Cloud className="sunset-cloud cloud-drift" />
      <div className="sunset-sun" />
      <Landscape sunset />
      <div className="sunset-lake" />
      <img
        className="sunset-couple"
        src="/illustrations/sunset-couple.webp"
        alt="Quang, Linh và mèo nhỏ cùng ngắm hoàng hôn"
        width="900"
        height="600"
        loading="lazy"
      />
      <Flowers className="sunset-flowers-left" pink />
      <Flowers className="sunset-flowers-right" />
      <p>
        Made with love in our universe <span>♡</span>
      </p>
      <span className="footer-date">QUANG &amp; LINH · TỪ 15.09.2025</span>
    </footer>
  );
}
