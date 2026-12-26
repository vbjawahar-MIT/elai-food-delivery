import type { ReactNode } from "react";

/*
 * Every dish is drawn here, seen from above, in a 200 x 200 box.
 * Flat shapes only, so many copies can sit on one page.
 */

/** Same numbers every time, so a dish never changes shape between renders. */
function createRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

type Point = [number, number];

/** Random points inside a circle, evenly spread. */
function scatter(seed: number, count: number, x: number, y: number, radius: number): Point[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * radius;
    return [round(x + Math.cos(angle) * distance), round(y + Math.sin(angle) * distance)];
  });
}

/** A soft, uneven closed shape. */
function blob(seed: number, x: number, y: number, radius: number, roughness = 0.12, points = 10) {
  const random = createRandom(seed);
  const corners = Array.from({ length: points }, (_, index): Point => {
    const angle = (index / points) * Math.PI * 2;
    const distance = radius * (1 - roughness + random() * roughness * 2);
    return [x + Math.cos(angle) * distance, y + Math.sin(angle) * distance];
  });
  const middle = (a: Point, b: Point): Point => [round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)];
  const start = middle(corners[points - 1], corners[0]);
  const curves = corners.map((corner, index) => {
    const end = middle(corner, corners[(index + 1) % points]);
    return `Q${round(corner[0])} ${round(corner[1])} ${end[0]} ${end[1]}`;
  });
  return `M${start[0]} ${start[1]}${curves.join("")}Z`;
}

function Dots({ at, r, fill }: { at: Point[]; r: number; fill: string }) {
  return (
    <g fill={fill}>
      {at.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Grains of rice in several colours, on a mound of the first one. */
function Rice({ seed, colors, x = 100, y = 100, radius = 62 }: { seed: number; colors: string[]; x?: number; y?: number; radius?: number }) {
  const random = createRandom(seed + 500);
  const paths = colors.map(() => "");
  for (const [gx, gy] of scatter(seed, 330, x, y, radius - 3)) {
    const angle = random() * Math.PI;
    const color = Math.floor(random() * colors.length);
    paths[color] += `M${gx} ${gy}l${round(Math.cos(angle) * 6)} ${round(Math.sin(angle) * 6)}`;
  }
  return (
    <>
      <path d={blob(seed, x, y + 4, radius + 3, 0.05, 14)} fill="#000" opacity=".12" />
      <path d={blob(seed, x, y, radius + 2, 0.05, 14)} fill={colors[0]} />
      {paths.map((d, index) => (
        <path key={colors[index]} d={d} stroke={colors[index]} strokeWidth="3.1" strokeLinecap="round" />
      ))}
      <path d={blob(seed + 1, x - 9, y - 11, radius * 0.6, 0.1)} fill="#fff" opacity=".12" />
    </>
  );
}

function CurryLeaves({ at }: { at: [x: number, y: number, turn: number][] }) {
  return at.map(([x, y, turn]) => (
    <g key={`${x},${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M0 0Q8-8 20 0Q8 8 0 0Z" fill="#2c6e31" />
      <path d="M1 0H18" stroke="#6fae55" strokeWidth="1.2" />
    </g>
  ));
}

function Cashews({ at }: { at: [x: number, y: number, turn: number][] }) {
  return at.map(([x, y, turn]) => (
    <path
      key={`${x},${y}`}
      transform={`translate(${x} ${y}) rotate(${turn})`}
      d="M-8 0A8 8 0 0 1 8 0"
      fill="none"
      stroke="#f3d9a4"
      strokeWidth="6"
      strokeLinecap="round"
    />
  ));
}

function Bowl({ x, y, r, fill, children }: { x: number; y: number; r: number; fill: string; children?: ReactNode }) {
  return (
    <>
      <circle cx={x} cy={y + 3} r={r + 1} opacity=".18" />
      <circle cx={x} cy={y} r={r} fill="#cdd5d6" />
      <circle cx={x} cy={y} r={r - 2} fill="#f2f5f5" />
      <circle cx={x} cy={y} r={r - 5} fill={fill} />
      {children}
      <path d={`M${x - r + 9} ${y - 3}a${r - 9} ${r - 9} 0 0 1 ${r - 9}-${r - 10}`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".5" />
    </>
  );
}

function Plate() {
  return (
    <>
      <circle cx="100" cy="105" r="96" opacity=".16" />
      <circle cx="100" cy="100" r="96" fill="#c3cccd" />
      <circle cx="100" cy="100" r="94" fill="#e6ebeb" />
      <circle cx="100" cy="100" r="81" fill="#cfd7d8" />
      <circle cx="100" cy="100" r="79" fill="#f0f3f3" />
      <path d="M19 78A84 84 0 0 1 78 19M181 122A84 84 0 0 1 122 181" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

const coconutChutney = (x: number, y: number, r: number) => (
  <Bowl x={x} y={y} r={r} fill="#eef0dc">
    <Dots at={scatter(x, 7, x, y, r - 9)} r={1.4} fill="#4d7f3a" />
    <Dots at={scatter(y, 5, x, y, r - 9)} r={1.6} fill="#5b2a14" />
  </Bowl>
);

const sambar = (x: number, y: number, r: number) => (
  <Bowl x={x} y={y} r={r} fill="#c9661d">
    <Dots at={scatter(x + 3, 6, x, y, r - 9)} r={2.4} fill="#e58f35" />
    <Dots at={scatter(y + 5, 5, x, y, r - 9)} r={1.6} fill="#3f7431" />
  </Bowl>
);

const idli: Point[] = [[74, 74], [66, 124], [113, 108]];
const vadai: Point[] = [[77, 71], [128, 98], [78, 128]];

/** One jangiri: a ring of loops, like a flower. */
function swirl(x: number, y: number, size: number) {
  const steps = 200;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * Math.PI * 2;
    const distance = size * (0.68 + 0.32 * Math.cos(angle * 9));
    const twist = angle + 0.34 * Math.sin(angle * 9);
    return `${step ? "L" : "M"}${round(x + Math.cos(twist) * distance)} ${round(y + Math.sin(twist) * distance)}`;
  }).join("");
}

function spiral(x: number, y: number, radius: number, turns: number) {
  const steps = turns * 28;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / 28) * Math.PI * 2;
    const distance = (step / steps) * radius;
    return `${step ? "L" : "M"}${round(x + Math.cos(angle) * distance)} ${round(y + Math.sin(angle) * distance)}`;
  }).join("");
}

const food: Record<string, () => ReactNode> = {
  idli: () => (
    <>
      {idli.map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 4} r="28" opacity=".14" />
          <circle cx={x} cy={y} r="28" fill="#e9e6d6" />
          <circle cx={x - 1} cy={y - 2} r="25.5" fill="#fbfaf2" />
          <circle cx={x - 6} cy={y - 8} r="13" fill="#fff" />
          <Dots at={scatter(x, 12, x, y, 21)} r={1} fill="#dcd8c4" />
        </g>
      ))}
      {sambar(131, 62, 26)}
      {coconutChutney(114, 153, 19)}
    </>
  ),

  dosai: () => (
    <>
      <g transform="rotate(-24 100 100)">
        <rect x="20" y="75" width="164" height="58" rx="24" opacity=".15" />
        <path d="M24 72Q100 62 180 72Q190 98 180 126Q100 134 24 126Q14 98 24 72Z" fill="#c97a21" />
        <path d="M27 75Q100 66 177 75Q184 90 180 106Q100 114 22 106Q18 88 27 75Z" fill="#e29a36" />
        <path d="M34 82Q100 74 168 82" stroke="#f3bd62" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M30 118Q100 126 174 117" stroke="#a85f17" strokeWidth="3" strokeLinecap="round" fill="none" />
        <Dots at={scatter(11, 26, 100, 96, 25).map(([x, y]) => [round(100 + (x - 100) * 2.8), y])} r={2.2} fill="#b9691b" />
        <path d={blob(5, 181, 99, 14, 0.2)} fill="#f0c33f" />
        <Dots at={scatter(8, 7, 181, 99, 9)} r={1.7} fill="#4d7f3a" />
      </g>
      {coconutChutney(66, 56, 19)}
      {sambar(138, 146, 21)}
    </>
  ),

  pongal: () => (
    <>
      <path d={blob(21, 97, 103, 60, 0.06, 14)} opacity=".13" transform="translate(0 4)" />
      <path d={blob(21, 97, 103, 59, 0.06, 14)} fill="#e6c25d" />
      <path d={blob(22, 93, 97, 47, 0.08, 12)} fill="#f3d983" />
      <path d={blob(23, 87, 89, 26, 0.12)} fill="#fae9ad" />
      <Dots at={scatter(24, 60, 97, 103, 52)} r={1.8} fill="#dcb44a" />
      <Dots at={scatter(25, 13, 97, 103, 45)} r={2.6} fill="#2d2417" />
      <Cashews at={[[84, 80, 20], [118, 104, 140], [82, 122, 260], [106, 72, 80]]} />
      <CurryLeaves at={[[96, 92, 30], [68, 100, -40], [104, 128, 10]]} />
      {coconutChutney(148, 62, 20)}
    </>
  ),

  vadai: () => (
    <>
      {vadai.map(([x, y]) => (
        <g key={y}>
          <circle cx={x} cy={y + 5} r="32" opacity=".16" />
          <path d={blob(x + y, x, y, 33, 0.07, 16)} fill="#8a4415" />
          <path d={blob(x, x - 1, y - 2, 29, 0.07, 14)} fill="#b96a24" />
          <circle cx={x - 2} cy={y - 4} r="20" fill="none" stroke="#d68c3c" strokeWidth="7" strokeDasharray="13 6 20 5" strokeLinecap="round" />
          <circle cx={x} cy={y} r="9" fill="#5a290b" />
          <circle cx={x + 1} cy={y + 2} r="6.5" fill="#f0f3f3" opacity=".9" />
          <Dots at={scatter(x * 2, 9, x, y, 27)} r={1.5} fill="#3b1c08" />
        </g>
      ))}
      {coconutChutney(133, 151, 20)}
    </>
  ),

  poori: () => (
    <>
      {([[74, 80], [104, 122]] as Point[]).map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 5} r="41" opacity=".15" />
          <circle cx={x} cy={y} r="41" fill="#c47c22" />
          <circle cx={x - 1} cy={y - 2} r="38" fill="#e3a440" />
          <path d={blob(x, x - 8, y - 10, 22, 0.15)} fill="#f2c26b" />
          <Dots at={scatter(y, 9, x, y, 31)} r={3} fill="#cd8a2d" />
        </g>
      ))}
      <path d={blob(31, 142, 72, 28, 0.13, 12)} fill="#e2ad25" />
      <path d={blob(32, 139, 68, 18, 0.2)} fill="#f3c944" />
      <Dots at={scatter(33, 8, 142, 72, 21)} r={2.2} fill="#4d7f3a" />
      <Dots at={scatter(34, 6, 142, 72, 21)} r={1.6} fill="#3b1c08" />
      <Dots at={scatter(35, 5, 142, 72, 19)} r={3.4} fill="#f8e3a0" />
    </>
  ),

  uthappam: () => (
    <>
      <circle cx="100" cy="105" r="66" opacity=".15" />
      <path d={blob(41, 100, 100, 66, 0.03, 18)} fill="#b87427" />
      <path d={blob(42, 100, 99, 60, 0.04, 16)} fill="#e6b565" />
      <path d={blob(43, 98, 96, 48, 0.08, 14)} fill="#f4d79b" />
      <g fill="none" stroke="#c0567c" strokeWidth="3.4" strokeLinecap="round">
        {scatter(44, 17, 100, 100, 47).map(([x, y], index) => (
          <path key={index} transform={`translate(${x} ${y}) rotate(${index * 67})`} d="M-7 0A8 8 0 0 1 7 0" />
        ))}
      </g>
      <Dots at={scatter(45, 12, 100, 100, 46)} r={4.4} fill="#cf3b22" />
      <Dots at={scatter(46, 13, 100, 100, 50)} r={3.4} fill="#3f8a35" />
      <Dots at={scatter(46, 13, 100, 100, 50)} r={1.4} fill="#cfe59a" />
    </>
  ),

  biryani: () => (
    <>
      <Rice seed={51} colors={["#f0b44c", "#fff3d6", "#e0852a", "#f7cf7d"]} radius={66} />
      <path d={blob(52, 76, 83, 25, 0.16)} fill="#7c3413" />
      <path d={blob(53, 73, 79, 17, 0.18)} fill="#a94f1d" />
      <path d={blob(54, 118, 129, 21, 0.18)} fill="#8a3b15" />
      <path d={blob(55, 115, 125, 13, 0.2)} fill="#b85a22" />
      <g transform="translate(130 82) rotate(-24)">
        <ellipse cy="3" rx="22" ry="17" opacity=".16" />
        <ellipse rx="22" ry="17" fill="#fdfdf8" />
        <circle cx="2" r="9.5" fill="#f2a71b" />
        <circle cx="-1" cy="-3" r="3.4" fill="#ffd566" />
      </g>
      <CurryLeaves at={[[84, 116, 200], [103, 74, -60], [143, 113, 70], [90, 134, 25]]} />
    </>
  ),

  parotta: () => (
    <>
      {([[71, 82], [98, 129]] as Point[]).map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y + 5} r="40" opacity=".15" />
          <path d={blob(x, x, y, 40, 0.05, 16)} fill="#c98f3f" />
          <path d={blob(y, x, y - 1, 37, 0.05, 16)} fill="#efca85" />
          <path d={spiral(x, y, 35, 6)} fill="none" stroke="#cf9748" strokeWidth="2.6" />
          <Dots at={scatter(x + 9, 9, x, y, 29)} r={3.4} fill="#a8651f" />
        </g>
      ))}
      <Bowl x={139} y={77} r={32} fill="#a8331a">
        <Dots at={scatter(61, 10, 139, 77, 21)} r={3} fill="#d9622b" />
        <Dots at={scatter(62, 6, 139, 77, 20)} r={2} fill="#3f8a35" />
      </Bowl>
    </>
  ),

  chicken65: () => (
    <>
      {scatter(77, 13, 98, 100, 47).map(([x, y], index) => (
        <g key={x}>
          <path d={blob(index + 70, x, y + 3, 17, 0.2, 8)} opacity=".18" />
          <path d={blob(index + 70, x, y, 17, 0.2, 8)} fill={index % 2 ? "#a3260f" : "#b93415"} />
          <path d={blob(index + 90, x - 3, y - 4, 9, 0.25, 7)} fill="#dc5a2b" />
        </g>
      ))}
      <CurryLeaves at={[[78, 76, 40], [104, 112, -20], [70, 124, -70], [120, 82, 80], [94, 96, 160]]} />
      <g transform="translate(146 138) rotate(-40)">
        <path d="M-20 0A20 20 0 0 1 20 0Z" fill="#e8c51d" />
        <path d="M-16 0A16 16 0 0 1 16 0Z" fill="#fdf0a0" />
        <path d="M0 0V-15M0 0L-11-10M0 0L11-10" stroke="#e8c51d" strokeWidth="1.8" />
      </g>
      <g fill="none" stroke="#c0567c" strokeWidth="3.6">
        <circle cx="54" cy="70" r="13" />
        <circle cx="61" cy="59" r="9" />
      </g>
    </>
  ),

  lemonrice: () => (
    <>
      <Rice seed={81} colors={["#f2c81f", "#ffe564", "#f9d838", "#fff0a0"]} radius={65} />
      <g fill="#c98a4b">
        {scatter(82, 13, 100, 100, 50).map(([x, y], index) => (
          <ellipse key={index} cx={x} cy={y} rx="6.4" ry="4.4" transform={`rotate(${index * 53} ${x} ${y})`} />
        ))}
      </g>
      <Dots at={scatter(83, 20, 100, 100, 54)} r={1.6} fill="#2d2417" />
      <path d="M112 62Q136 66 142 92" fill="none" stroke="#b3261e" strokeWidth="6" strokeLinecap="round" />
      <path d="M112 62l-8-4" stroke="#4d7f3a" strokeWidth="3.4" strokeLinecap="round" />
      <CurryLeaves at={[[66, 92, -30], [104, 98, 60], [78, 128, 15], [122, 128, -40]]} />
    </>
  ),

  curdrice: () => (
    <Bowl x={100} y={100} r={71} fill="#f8f8f0">
      <path d={blob(91, 98, 98, 50, 0.08, 14)} fill="#fff" />
      <Dots at={scatter(92, 70, 100, 100, 58)} r={1.7} fill="#e3e4d4" />
      <Dots at={scatter(93, 24, 100, 100, 46)} r={1.7} fill="#2d2417" />
      <Dots at={scatter(94, 15, 96, 104, 38)} r={4} fill="#b0173a" />
      <Dots at={scatter(94, 15, 95, 103, 38)} r={1.3} fill="#f08ba0" />
      <CurryLeaves at={[[88, 78, -30], [116, 104, 40], [72, 112, 10]]} />
      <path d="M116 70Q138 76 140 100" fill="none" stroke="#b3261e" strokeWidth="6" strokeLinecap="round" />
      <path d="M116 70l-8-5" stroke="#4d7f3a" strokeWidth="3.4" strokeLinecap="round" />
    </Bowl>
  ),

  kesari: () => (
    <>
      <path d={blob(101, 100, 105, 58, 0.05, 16)} opacity=".15" />
      <g fill="#d9620c">
        {Array.from({ length: 10 }, (_, index) => {
          const angle = (index / 10) * Math.PI * 2;
          return <circle key={index} cx={round(100 + Math.cos(angle) * 42)} cy={round(100 + Math.sin(angle) * 42)} r="18" />;
        })}
      </g>
      <circle cx="100" cy="100" r="47" fill="#ee7f16" />
      <circle cx="96" cy="95" r="34" fill="#f89a2f" />
      <Dots at={scatter(102, 80, 100, 100, 52)} r={1.6} fill="#ffb95a" />
      <Cashews at={[[88, 82, 30], [116, 96, 150], [92, 118, 270]]} />
      <g fill="#5b2a14">
        {scatter(103, 7, 100, 100, 38).map(([x, y], index) => (
          <ellipse key={index} cx={x} cy={y} rx="5" ry="3.4" transform={`rotate(${index * 41} ${x} ${y})`} />
        ))}
      </g>
    </>
  ),

  jangiri: () => (
    <>
      {([[77, 78, 41], [122, 124, 41]] as const).map(([x, y, size]) => (
        <g key={x} fill="none" strokeLinejoin="round">
          <path d={swirl(x, y + 4, size)} stroke="#000" strokeWidth="11" opacity=".14" />
          <path d={swirl(x, y, size)} stroke="#c9480f" strokeWidth="11" />
          <path d={swirl(x, y - 1, size)} stroke="#f27a1d" strokeWidth="6.5" />
          <path d={swirl(x - 1, y - 2, size)} stroke="#ffc07a" strokeWidth="1.6" strokeDasharray="10 16" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),

  payasam: () => (
    <Bowl x={100} y={100} r={69} fill="#f3dfb6">
      <circle cx="96" cy="95" r="48" fill="#f9eccd" />
      <g fill="none" stroke="#d9b36c" strokeWidth="2.6" strokeLinecap="round">
        {scatter(111, 34, 100, 100, 50).map(([x, y], index) => (
          <path key={index} transform={`translate(${x} ${y}) rotate(${index * 47})`} d="M-11 0Q-3-7 2 0T12 1" />
        ))}
      </g>
      <Cashews at={[[80, 84, 20], [122, 92, 120], [98, 124, 240], [104, 68, 300]]} />
      <Dots at={scatter(112, 7, 100, 100, 40)} r={5} fill="#6b3216" />
      <g stroke="#d9480f" strokeWidth="2" strokeLinecap="round">
        {scatter(113, 9, 100, 100, 44).map(([x, y], index) => (
          <path key={index} transform={`translate(${x} ${y}) rotate(${index * 61})`} d="M-4 0H4" />
        ))}
      </g>
    </Bowl>
  ),

  coffee: () => (
    <>
      <circle cx="100" cy="105" r="70" opacity=".16" />
      <circle cx="100" cy="100" r="70" fill="#b98f3f" />
      <circle cx="100" cy="100" r="67" fill="#e5c06b" />
      <circle cx="100" cy="100" r="57" fill="#a87d31" />
      <circle cx="100" cy="100" r="54" fill="#c99f4c" />
      <circle cx="102" cy="104" r="43" opacity=".22" />
      <circle cx="100" cy="100" r="42" fill="#f0d38a" />
      <circle cx="100" cy="100" r="37" fill="#8a5326" />
      <path d={blob(121, 98, 98, 31, 0.08, 12)} fill="#c99565" />
      <path d={blob(122, 93, 93, 19, 0.14)} fill="#ecd2ae" />
      <Dots at={scatter(123, 24, 100, 100, 32)} r={2.3} fill="#f7e6cb" />
      <path d="M43 82A60 60 0 0 1 82 43" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" />
    </>
  ),

  mor: () => (
    <>
      <circle cx="100" cy="105" r="58" opacity=".16" />
      <circle cx="100" cy="100" r="58" fill="#b8c2c4" />
      <circle cx="100" cy="100" r="55" fill="#f2f5f5" />
      <circle cx="100" cy="100" r="49" fill="#e8ecd6" />
      <circle cx="96" cy="95" r="37" fill="#f8faec" />
      <Dots at={scatter(131, 22, 100, 100, 42)} r={2.2} fill="#fff" />
      <Dots at={scatter(132, 6, 100, 100, 34)} r={4} fill="#4f9440" />
      <Dots at={scatter(132, 6, 100, 100, 34)} r={1.6} fill="#dcecb0" />
      <CurryLeaves at={[[78, 92, -25], [102, 112, 25], [98, 76, 50]]} />
      <Dots at={scatter(133, 12, 100, 100, 38)} r={1.5} fill="#5b4a22" />
      <path d="M53 86A50 50 0 0 1 86 53" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
};

/** Drinks and bowls bring their own dish, so they never sit on a plate. */
const ownDish = new Set(["coffee", "mor", "curdrice", "payasam"]);

/** `bare` is how it looks served on the leaf: no plate, and drawn larger. */
export function DishArt({ id, bare = false }: { id: string; bare?: boolean }) {
  const plate = !bare && !ownDish.has(id);
  return (
    <svg viewBox={plate ? "0 0 200 200" : "24 24 152 158"} aria-hidden className="dish-art">
      {plate && <Plate />}
      {food[id]?.()}
    </svg>
  );
}
