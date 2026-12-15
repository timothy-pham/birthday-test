import { useRef, useEffect } from "react";
export function Sky() {
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function move(e: PointerEvent) {
      if (e.pointerType === "mouse")
        sky.current?.style.setProperty(
          "--shift",
          (e.clientX / innerWidth - 0.5) * 18 + "px",
        );
    }
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={sky} className="sky" aria-hidden="true">
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence
            baseFrequency=".72"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" opacity=".095" />
      </svg>
      <svg
        className="skyline"
        viewBox="0 0 1440 400"
        preserveAspectRatio="none"
      >
        <path
          fill="#eaddee"
          d="M0 10Q65 0 101 106Q180 77 231 173Q322 132 384 252Q480 222 542 340H880Q952 236 1048 265Q1100 145 1203 178Q1248 74 1343 116Q1368 32 1440 35V400H0"
        />
        <path
          fill="#fbdde3"
          d="M0 116Q89 94 128 209Q228 161 286 285Q391 223 457 343Q564 325 635 400H818Q877 318 973 348Q1045 232 1140 283Q1190 170 1306 213Q1360 99 1440 125V400H0"
        />
        <path
          fill="#fff6ed"
          d="M0 239Q83 188 151 309Q250 270 303 375Q357 348 421 400H1021Q1084 350 1140 372Q1190 286 1272 311Q1333 209 1440 241V400H0"
        />
      </svg>
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 47.7 + 4) % 98) + "%",
            top: ((i * 23.17 + 6) % 95) + "%",
            animationDelay: -i * 0.37 + "s",
            fontSize: 12 + (i % 4) * 5,
          }}
        >
          {i % 7 === 0 ? "♡" : i % 3 === 0 ? "✦" : "·"}
        </i>
      ))}
      <svg className="trail" viewBox="0 0 340 250">
        <path
          d="M-20 157C160 260 209 70 120 116S155 247 291 63"
          fill="none"
          stroke="#cf91a7"
          strokeWidth="2"
          strokeDasharray="6 8"
        />
        <g
          transform="translate(287 62) rotate(-25)"
          stroke="#ad7885"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path fill="#fff" d="M-32 -15L54 -22L-6 20L-11 1Z" />
          <path fill="#f8bacb" d="M-11 1L54 -22L0 6L-6 20Z" />
        </g>
      </svg>
      <svg
        className="planet"
        viewBox="0 0 190 150"
        stroke="#b38ca9"
        strokeWidth="2.3"
      >
        <circle cx="95" cy="76" r="46" fill="#dfcbeb" />
        <path
          d="M49 73Q77 83 132 49M64 110Q108 106 140 78"
          stroke="#fff0f4"
          fill="none"
          strokeWidth="9"
        />
        <path
          fill="#ffe19e"
          d="M50 87C-52 153 247 39 135 54L132 49C283 16-83 184 49 80Z"
        />
        <path
          d="M31 32q9 0 10 -13q1 13 10 13q-9 1 -10 13q-1 -12 -10 -13"
          fill="#ffda86"
        />
      </svg>
    </div>
  );
}
export function Bunny({ open = false }: { open?: boolean }) {
  return (
    <svg
      className={"bunny " + (open ? "opened" : "")}
      viewBox="0 0 420 300"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="paper" x2="0" y2="1">
          <stop stopColor="#ffe1e3" />
          <stop offset="1" stopColor="#ffb4c2" />
        </linearGradient>
        <path id="heart" d="M0 18C-52 -9 -14 -35 0 -15C14 -35 52 -9 0 18Z" />
        <path
          id="spark"
          d="M0 -17Q2 -2 13 0Q2 2 0 17Q-2 2 -13 0Q-2 -2 0 -17Z"
        />
        <g id="leaf" stroke="#779789" strokeWidth="2.4" fill="#b8d7b6">
          <path d="M0 0Q-30 -37 -21 -81M-20 -42Q-57 -60 -49 -82Q-21 -73 -20 -42M-14 -24Q-12 -65 10 -63Q18 -44 -14 -24M-21 -64Q-43 -108 -22 -108Q-4 -108 -21 -64M-5 -7Q-50 -11 -51 -36Q-22 -40 -5 -7" />
        </g>
        <g id="daisy" stroke="#bb8568" strokeWidth="2">
          <path
            fill="#fffdf0"
            d="M0 -10C-12 -40 17 -38 10 -10C40 -27 33 6 13 4C38 28 4 33 3 13C-7 40 -29 19 -10 7C-41 10 -30 -22 0 -10Z"
          />
          <circle r="7" fill="#ffd26e" />
        </g>
      </defs>
      <ellipse
        cx="210"
        cy="271"
        rx="143"
        ry="12"
        fill="#dd969e"
        opacity=".22"
      />
      <g
        stroke="#804e50"
        strokeWidth="3.3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <use href="#leaf" transform="translate(115 249) rotate(-12)" />
        <use
          href="#leaf"
          transform="translate(299 253) scale(-1 1) rotate(-20)"
        />
        <g fill="#ff99ae" stroke="#bc687e" strokeWidth="2.4">
          <use
            href="#heart"
            transform="translate(94 104) rotate(-22) scale(.78)"
          />
          <use
            href="#heart"
            transform="translate(317 64) rotate(18) scale(.62)"
          />
        </g>
        <g fill="#ffdb77" stroke="#ce9160" strokeWidth="2">
          <use href="#spark" x="61" y="139" />
          <use href="#spark" x="350" y="116" />
          <use href="#spark" x="123" y="51" />
          <use href="#spark" x="289" y="24" />
        </g>
        <g className="ears">
          <path
            fill="#fffaf0"
            d="M140 101C87 -4 167 -32 185 82L224 79C255 -43 313 17 266 104Z"
          />
          <path
            stroke="none"
            fill="#ffbdc5"
            d="M151 91C118 10 162 16 172 88M235 88C253 16 292 14 254 97"
          />
        </g>
        <path
          fill="#fffaf0"
          d="M130 109C148 56 249 56 279 111C322 165 268 189 210 189S90 163 130 109Z"
        />
        <g fill="#754445" stroke="none">
          <ellipse cx="173" cy="125" rx="5" ry="7" />
          <ellipse cx="242" cy="125" rx="5" ry="7" />
          <path d="M202 132Q208 129 214 132Q208 144 202 132" />
        </g>
        <path
          fill="none"
          strokeWidth="2.6"
          d="M198 140Q203 146 208 136Q212 146 219 140"
        />
        <g fill="#ffb6b8" stroke="none">
          <ellipse cx="150" cy="140" rx="14" ry="8" />
          <ellipse cx="264" cy="140" rx="14" ry="8" />
        </g>
        <use href="#daisy" transform="translate(262 85) scale(.75)" />
        <g transform="rotate(-4 210 213)" stroke="#a65e68" strokeWidth="3">
          <rect
            x="99"
            y="157"
            width="222"
            height="110"
            rx="9"
            fill="url(#paper)"
          />
          <path d="M102 263L195 193Q210 185 225 193L318 263" fill="#ffd5d9" />
          <g className="flap">
            <path
              fill="#ffe4e3"
              d="M100 162Q100 156 110 156H311Q322 156 320 162L223 222Q210 230 197 222Z"
            />
            <path
              d="M109 164L204 221M217 221L310 164"
              strokeDasharray="4 6"
              strokeWidth="1.6"
              fill="none"
            />
            <use
              href="#heart"
              transform="translate(210 214) scale(1.12)"
              fill="#ed647f"
            />
            <path
              d="M193 203Q198 196 203 201"
              stroke="#ffddd8"
              fill="none"
              strokeWidth="4"
            />
          </g>
        </g>
        <path
          fill="#fffaf0"
          d="M116 174C108 146 149 142 151 167C152 189 121 191 116 174ZM269 157C268 136 302 133 305 157C308 179 269 182 269 157Z"
        />
        <use
          href="#daisy"
          transform="translate(99 251) rotate(-22) scale(.94)"
        />
        <use
          href="#daisy"
          transform="translate(329 234) rotate(22) scale(.84)"
        />
        <use href="#daisy" transform="translate(356 252) scale(.5)" />
      </g>
    </svg>
  );
}
