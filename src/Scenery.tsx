import { useId } from "react";

// Ba bộ tranh độc lập, chỉ dùng khi chưa gắn ảnh riêng.
const palettes = [
  ["#76c6da", "#ffdfaa", "#58aab4", "#347184"],
  ["#ffd2b5", "#fff3c0", "#a2bd79", "#628765"],
  ["#29265e", "#ac91d6", "#665998", "#362f65"],
  ["#f59a95", "#ffeab4", "#8fa6b0", "#436683"],
  ["#a2d3dd", "#fff1ce", "#e4aa92", "#ae6269"],
  ["#505486", "#f4b3b7", "#805879", "#463552"],
  ["#fcb781", "#ffe1a6", "#ce7666", "#80405b"],
  ["#87c4d4", "#f9e9cb", "#659e96", "#346d72"],
  ["#172b52", "#858bc6", "#3f5477", "#203054"],
];
export function Scenery({ index, title }: { index: number; title: string }) {
  const n = index % 9,
    [sky, glow, far, near] = palettes[n],
    uid = useId();
  const night = n % 3 === 2;
  return (
    <svg
      className="scene"
      role="img"
      aria-label={title}
      data-scene={n}
      viewBox="0 0 320 320"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={uid} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".72" stopColor={glow} />
        </linearGradient>
      </defs>
      <rect width="320" height="320" fill={"url(#" + uid + ")"} />
      <circle
        cx={n % 2 ? 91 : 218}
        cy={night ? 76 : 116}
        r={night ? 33 : 48}
        fill="#fff3c2"
      />
      {night
        ? Array.from({ length: 32 }, (_, i) => (
            <path
              key={i}
              transform={
                "translate(" +
                ((i * 117 + 15) % 319) +
                " " +
                ((i * 47 + 24) % 155) +
                ") scale(" +
                ((i % 4) + 1) / 5 +
                ")"
              }
              d="M-5 0Q0 0 0 -8Q0 0 5 0Q0 0 0 8Q0 0 -5 0"
              fill="#fff6cf"
            />
          ))
        : [25, 142, 260].map((x, i) => (
            <path
              key={x}
              transform={
                "translate(" + x + " " + (48 + ((i + n) % 3) * 31) + ")"
              }
              fill="#fff9ed"
              opacity=".85"
              d="M-32 0q-2 -15 18 -14q15 -32 34 0q22 -1 22 14Z"
            />
          ))}
      <path
        d={
          n % 2
            ? "M0 162 Q80 101 170 186 Q259 129 320 145 V320H0Z"
            : "M0 118L64 171L133 137L228 196L320 127V320H0Z"
        }
        fill={far}
      />
      <path d="M0 205Q85 166 182 203T320 175V320H0Z" fill={near} />
      {n === 0 && (
        <>
          <path fill="#75c8c5" d="M0 181H320V320H0Z" />
          <path fill="#fffaf0" d="M146 119V199H83ZM155 137L192 199H155Z" />
          <path fill="#b9565e" d="M74 206H201L182 223H93Z" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={
                "M-10 " +
                (237 + 23 * i) +
                "q24 -11 48 0t48 0t48 0t48 0t48 0t48 0t48 0"
              }
              fill="none"
              stroke="#ddffef"
              strokeWidth="4"
            />
          ))}
        </>
      )}
      {n === 1 &&
        Array.from({ length: 35 }, (_, i) => (
          <g
            key={i}
            transform={
              "translate(" + i * 9 + " " + (215 + ((i * 37) % 96)) + ")"
            }
          >
            <path d="M0 20V0" stroke="#375f4a" strokeWidth="3" />
            <path
              d="M0 1C-19 -2 -11 -16 -5 -12Q2 -29 7 -11C22 -14 16 5 0 1"
              fill={["#ff8992", "#fff4e6", "#ffce69"][i % 3]}
            />
          </g>
        ))}
      {n === 2 && (
        <>
          <path d="M31 267L120 151L202 267Z" fill="#f0a16e" />
          <path d="M70 267L120 151L159 267Z" fill="#ffde93" />
          <path d="M120 151L178 165L269 262L202 267Z" fill="#bf6470" />
          <path d="M47 58L155 14" stroke="#fff2ae" strokeWidth="3" />
        </>
      )}
      {n === 3 && (
        <g transform="translate(213 117)">
          <path d="M-15 83L-7 0H9L18 83Z" fill="#fff9dc" />
          <path d="M-10 28H12L14 45H-12Z M-17 0L0 -19L18 0Z" fill="#bd4d52" />
          <path d="M-8 3L-143 -31V25Z" fill="#fff1b6" opacity=".55" />
        </g>
      )}
      {n === 4 && (
        <>
          {[0, 88, 191, 260].map((x, i) => (
            <g
              key={x}
              transform={"translate(" + x + " " + (166 + (i % 2) * 36) + ")"}
            >
              <rect
                width="84"
                height="160"
                fill={i % 2 ? "#f3a891" : "#fff1c6"}
              />
              <path d="M-9 0L42 -52L92 0Z" fill="#ae555f" />
              <rect
                x="25"
                y="21"
                width="32"
                height="44"
                rx="14"
                fill="#658b88"
              />
            </g>
          ))}
        </>
      )}
      {n === 5 && (
        <g stroke="#392847" strokeWidth="5">
          <path d="M-10 16Q147 152 331 7" fill="none" />
          {[34, 99, 161, 221, 285].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" + x + " " + (44 + Math.sin(i * 0.8) * 38) + ")"
              }
            >
              <path d="M0 0V26" />
              <rect
                x="-17"
                y="25"
                width="34"
                height="50"
                rx="13"
                fill="#ffd28a"
                stroke="#ac5259"
              />
              <path d="M0 75V90" stroke="#ffb873" />
            </g>
          ))}
        </g>
      )}
      {n === 6 && (
        <g fill="#643654">
          <path d="M-5 264L159 32L325 264Z" />
          <path
            d="M159 32L99 118L124 112L138 129L158 110L180 130L198 112L220 118Z"
            fill="#fff2dc"
          />
        </g>
      )}
      {n === 7 && (
        <g>
          {[68, 196].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" +
                x +
                " " +
                (i ? 94 : 20) +
                ") scale(" +
                (i ? 1 : 0.65) +
                ")"
              }
            >
              <path
                d="M0 0C-78 0 -63 71 -15 111H15C63 71 78 0 0 0Z"
                fill="#e96569"
              />
              <path d="M0 0Q-42 22 -5 111H5Q42 22 0 0" fill="#fff1bc" />
              <path d="M-13 116H13L8 134H-8Z" fill="#784353" />
            </g>
          ))}
        </g>
      )}
      {n === 8 && (
        <g fill="#16213d">
          {Array.from({ length: 14 }, (_, i) => (
            <g
              key={i}
              transform={
                "translate(" + i * 25 + " " + (152 + ((i * 73) % 95)) + ")"
              }
            >
              <rect width="25" height="190" />
              <path
                stroke="#ffd38b"
                strokeWidth="6"
                strokeDasharray="7 9"
                d="M9 9V59M18 40V92"
              />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
