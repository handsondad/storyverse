/**
 * 背景：都画在舞台坐标里（1600×1000，地面 880），并往四周多画一圈，镜头推到边上也不露白。
 * 同一页里有好几格，渐变 id 要带上 uid，免得互相串。
 */
import { INK, PARTY_HAT } from "../cast/characters.ts";
import { EMOJI_FONT, SOCK } from "../cast/Figure.tsx";
import { PartyHat } from "../cast/Head.tsx";
import { KidSofa } from "../cast/KidSofa.tsx";
import type { Pt } from "../cast/rig.ts";
import { BOARD_RIDER, STAGE, stageX, thingHeight } from "../engine/stage.ts";
import type { Prop, SceneSpec, Thing } from "../story/types.ts";
import type { TimeOfDay } from "../story/vocab.ts";

const X0 = -500;
const W = STAGE.w + 1000;
const Y0 = -400;
const H = STAGE.h + 800;
const G = STAGE.ground;

const SKY: Record<TimeOfDay, [string, string]> = {
  morning: ["#bfe3ff", "#fff1d6"],
  day: ["#86cbff", "#e3f4ff"],
  evening: ["#ff9f7a", "#ffe0a8"],
  night: ["#1d2758", "#41508f"],
};

const line = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export function Background({ scene, uid }: { scene: SceneSpec; uid: string }) {
  const time = scene.time ?? "day";
  switch (scene.place) {
    case "living-room": return <LivingRoom time={time} uid={uid} rain={scene.weather === "rain"} />;
    case "dining-room": return <DiningRoom time={time} uid={uid} rain={scene.weather === "rain"} />;
    case "bathroom": return <Bathroom />;
    case "hospital": return <Hospital sign={scene.sign ?? "产房"} />;
    case "pharmacy": return <Pharmacy />;
    case "street": return <Street time={time} uid={uid} sign={scene.sign ?? "药店"} />;
    case "gateball": return <Gateball time={time} uid={uid} />;
    case "farm": return <Farm time={time} uid={uid} />;
    case "bedroom": return <Bedroom time={time} uid={uid} rain={scene.weather === "rain"} />;
    case "park": return <Park time={time} uid={uid} rain={scene.weather === "rain"} />;
    case "museum": return <Museum time={time} uid={uid} tint={scene.tint ?? "#f4f0e6"} />;
    case "subway": return <Subway tint={scene.tint ?? "#e8f5e9"} />;
    case "plain": return <Plain tint={scene.tint ?? "#fff1c9"} />;
    case "burst": return <Burst tint={scene.tint ?? "#ffd166"} />;
  }
}

/** 天空：窗户里、公园里都用 */
function Sky({ time, uid, rain, x, y, w, h }: { time: TimeOfDay; uid: string; rain: boolean; x: number; y: number; w: number; h: number }) {
  const [top, bottom] = rain ? (time === "night" ? ["#1c2340", "#3a4466"] : ["#9fb0c4", "#d9e2ea"]) : SKY[time];
  const id = `sky-${uid}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
    </g>
  );
}

function Celestial({ time, rain, sunAt, moonAt }: { time: TimeOfDay; rain: boolean; sunAt: [number, number]; moonAt: [number, number] }) {
  if (rain) return <Clouds y={sunAt[1] - 20} dark spread={[sunAt[0] - 260, sunAt[0] + 40]} />;
  if (time === "night") {
    return (
      <g>
        {stars(moonAt[0] - 700, moonAt[1] - 120, 900, 380, 18).map(([sx, sy, r], i) => <circle key={i} cx={sx} cy={sy} r={r} fill="#fff6c8" />)}
        <circle cx={moonAt[0]} cy={moonAt[1]} r={56} fill="#fff3b0" />
        <circle cx={moonAt[0] + 24} cy={moonAt[1] - 14} r={50} fill={SKY.night[0]} />
      </g>
    );
  }
  const color = time === "evening" ? "#ff8a4c" : "#ffd84d";
  return (
    <g>
      <circle cx={sunAt[0]} cy={sunAt[1]} r={110} fill={color} opacity={0.25} />
      <circle cx={sunAt[0]} cy={sunAt[1]} r={72} fill={color} />
    </g>
  );
}

/** 固定的伪随机，同一个场景每次画出来都一样 */
function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function stars(x: number, y: number, w: number, h: number, n: number): [number, number, number][] {
  const r = rand(7);
  return Array.from({ length: n }, () => [x + r() * w, y + r() * h, 2 + r() * 3.5]);
}

function Clouds({ y, dark, spread }: { y: number; dark?: boolean; spread: [number, number] }) {
  const fill = dark ? "#c3ccd8" : "#ffffff";
  const at = [spread[0], (spread[0] + spread[1]) / 2 + 160, spread[1] + 260];
  return (
    <g fill={fill} opacity={dark ? 0.95 : 0.9}>
      {at.map((cx, i) => (
        <g key={i} transform={`translate(${cx},${y + (i % 2) * 50})`}>
          <ellipse rx={95} ry={38} />
          <circle cx={-40} cy={-24} r={42} />
          <circle cx={30} cy={-36} r={50} />
        </g>
      ))}
    </g>
  );
}

function Window({ x, y, w, h, time, uid, rain, curtain }: { x: number; y: number; w: number; h: number; time: TimeOfDay; uid: string; rain: boolean; curtain: string }) {
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={10} fill="#ffffff" {...line} />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky time={time} uid={`${uid}-win`} rain={rain} x={0} y={0} w={w} h={h} />
        <Celestial time={time} rain={rain} sunAt={[w * 0.7, h * 0.3]} moonAt={[w * 0.72, h * 0.3]} />
        {rain && <Rain x={0} y={0} w={w} h={h} seed={3} />}
        {time !== "night" && !rain && <path d={`M 0,${h * 0.82} Q ${w * 0.3},${h * 0.62} ${w * 0.6},${h * 0.8} T ${w},${h * 0.76} L ${w},${h} L 0,${h} Z`} fill="#a8dc8c" />}
      </svg>
      <path d={`M ${x + w / 2},${y} L ${x + w / 2},${y + h} M ${x},${y + h / 2} L ${x + w},${y + h / 2}`} stroke="#ffffff" strokeWidth={12} />
      <path d={`M ${x + w / 2},${y} L ${x + w / 2},${y + h} M ${x},${y + h / 2} L ${x + w},${y + h / 2}`} stroke={INK} strokeWidth={3} opacity={0.4} />
      <path d={`M ${x - 40},${y - 30} Q ${x + 30},${y + h * 0.5} ${x - 10},${y + h + 40} L ${x - 70},${y + h + 40} L ${x - 70},${y - 30} Z`} fill={curtain} {...line} />
      <path d={`M ${x + w + 40},${y - 30} Q ${x + w - 30},${y + h * 0.5} ${x + w + 10},${y + h + 40} L ${x + w + 70},${y + h + 40} L ${x + w + 70},${y - 30} Z`} fill={curtain} {...line} />
      <rect x={x - 90} y={y - 46} width={w + 180} height={20} rx={10} fill="#c98b52" {...line} />
    </g>
  );
}

function Night({ time }: { time: TimeOfDay }) {
  if (time === "night") return <rect x={X0} y={Y0} width={W} height={H} fill="#1b2350" opacity={0.3} />;
  if (time === "evening") return <rect x={X0} y={Y0} width={W} height={H} fill="#ff9a5a" opacity={0.1} />;
  return null;
}

function Floor({ color, plank }: { color: string; plank: string }) {
  const r = rand(11);
  return (
    <g>
      <rect x={X0} y={G - 70} width={W} height={H} fill={color} />
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} d={`M ${X0},${G - 30 + i * 60} L ${X0 + W},${G - 30 + i * 60}`} stroke={plank} strokeWidth={4} />
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const row = i % 4;
        const x = X0 + r() * W;
        return <path key={`v${i}`} d={`M ${x},${G - 70 + row * 60 + (row ? 40 : 0)} l 0,${row ? 60 : 40}`} stroke={plank} strokeWidth={4} />;
      })}
      <rect x={X0} y={G - 84} width={W} height={18} fill="#ffffff" {...line} strokeWidth={4} />
    </g>
  );
}

function LivingRoom({ time, uid, rain }: { time: TimeOfDay; uid: string; rain: boolean }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#fff1dc" />
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={X0 + i * 160} y={Y0} width={60} height={H} fill="#ffe7c7" />)}
      <rect x={X0} y={G - 250} width={W} height={180} fill="#f8dcbb" />
      <path d={`M ${X0},${G - 250} L ${X0 + W},${G - 250}`} {...line} strokeWidth={4} opacity={0.5} />
      <Window x={170} y={220} w={360} h={330} time={time} uid={uid} rain={rain} curtain="#ffb3a7" />
      <g>
        <rect x={700} y={246} width={180} height={148} rx={10} fill="#ffffff" {...line} />
        <rect x={718} y={264} width={144} height={112} rx={4} fill="#fff6e6" />
        <path d={`M 790,366 L 790,318`} stroke="#5eb36b" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={773} cy={346} rx={14} ry={7} transform="rotate(-24 773 346)" fill="#76c87e" />
        <ellipse cx={807} cy={342} rx={14} ry={7} transform="rotate(24 807 342)" fill="#76c87e" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx={790} cy={292} rx={10} ry={18} transform={`rotate(${deg} 790 310)`} fill="#ff9f43" />
        ))}
        <circle cx={790} cy={310} r={12} fill="#ffd84d" stroke={INK} strokeWidth={3} />
      </g>
      <Floor color="#e9c096" plank="#d9a97a" />
      <ellipse cx={800} cy={G + 20} rx={560} ry={70} fill="#f7c4a6" stroke={INK} strokeWidth={5} opacity={0.9} />
      <Sofa x={960} y={G - 300} w={520} />
      <g>
        <path d={`M 1565,${G - 10} L 1565,${G - 380}`} {...line} strokeWidth={10} />
        <path d={`M 1500,${G - 380} L 1630,${G - 380} L 1600,${G - 470} L 1530,${G - 470} Z`} fill={time === "night" ? "#fff3a6" : "#ffe9a8"} {...line} />
        {time === "night" && <circle cx={1565} cy={G - 400} r={130} fill="#fff3a6" opacity={0.25} />}
        <ellipse cx={1565} cy={G - 6} rx={50} ry={12} fill={INK} />
      </g>
      <Plant x={60} />
      <Night time={time} />
    </g>
  );
}

function Sofa({ x, y, w }: { x: number; y: number; w: number }) {
  const c = "#c7a3d9";
  const d = "#b48cc8";
  return (
    <g>
      <rect x={x} y={y} width={w} height={200} rx={40} fill={c} {...line} />
      <rect x={x - 30} y={y + 110} width={w + 60} height={150} rx={30} fill={d} {...line} />
      <rect x={x + 40} y={y + 120} width={w / 2 - 50} height={70} rx={22} fill={c} {...line} />
      <rect x={x + w / 2 + 10} y={y + 120} width={w / 2 - 50} height={70} rx={22} fill={c} {...line} />
      <rect x={x - 60} y={y + 80} width={80} height={190} rx={36} fill={c} {...line} />
      <rect x={x + w - 20} y={y + 80} width={80} height={190} rx={36} fill={c} {...line} />
      <rect x={x + 60} y={y + 30} width={110} height={90} rx={24} fill="#ffd166" {...line} transform={`rotate(-8 ${x + 115} ${y + 75})`} />
    </g>
  );
}

function Plant({ x }: { x: number }) {
  return (
    <g>
      <path d={`M ${x - 50},${G - 160} L ${x + 50},${G - 160} L ${x + 38},${G - 30} L ${x - 38},${G - 30} Z`} fill="#e88a5a" {...line} />
      {[-60, -20, 20, 60].map((a, i) => (
        <ellipse key={i} cx={x + a * 0.9} cy={G - 240 - (i % 2) * 40} rx={34} ry={78} fill={i % 2 ? "#5fb86a" : "#7bcb79"} {...line} transform={`rotate(${a * 0.6} ${x + a * 0.9} ${G - 240})`} />
      ))}
    </g>
  );
}

function DiningRoom({ time, uid, rain }: { time: TimeOfDay; uid: string; rain: boolean }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#fdf0d8" />
      {Array.from({ length: 30 }, (_, i) => (
        <circle key={i} cx={X0 + (i % 10) * 270 + (Math.floor(i / 10) % 2) * 135} cy={Y0 + 200 + Math.floor(i / 10) * 200} r={14} fill="#f6dfb8" />
      ))}
      <rect x={X0} y={G - 300} width={W} height={230} fill="#cfe3c8" />
      <path d={`M ${X0},${G - 300} L ${X0 + W},${G - 300}`} {...line} strokeWidth={4} opacity={0.5} />
      <Window x={1080} y={200} w={330} h={300} time={time} uid={uid} rain={rain} curtain="#ffd28a" />
      <g>
        <circle cx={300} cy={260} r={70} fill="#ffffff" {...line} />
        <path d="M 300,260 L 300,215 M 300,260 L 332,276" {...line} strokeWidth={7} />
        <circle cx={300} cy={260} r={7} fill={INK} />
      </g>
      <g>
        <rect x={-180} y={G - 330} width={340} height={260} rx={16} fill="#c98b52" {...line} />
        <path d={`M -10,${G - 320} L -10,${G - 80}`} {...line} strokeWidth={4} opacity={0.6} />
        <circle cx={-30} cy={G - 200} r={9} fill={INK} />
        <circle cx={10} cy={G - 200} r={9} fill={INK} />
        <text x={-80} y={G - 375} fontSize={80} textAnchor="middle" fontFamily={EMOJI_FONT}>🫖</text>
        <text x={70} y={G - 375} fontSize={80} textAnchor="middle" fontFamily={EMOJI_FONT}>🍎</text>
      </g>
      <Floor color="#e3b98e" plank="#d2a273" />
      <g>
        <path d={`M 800,${Y0} L 800,150`} {...line} strokeWidth={5} />
        <path d="M 690,230 Q 800,110 910,230 Z" fill="#ffb84d" {...line} />
        {time === "night" || time === "evening" ? <ellipse cx={800} cy={245} rx={120} ry={30} fill="#fff3a6" opacity={0.5} /> : null}
      </g>
      <Night time={time} />
    </g>
  );
}

function Bathroom() {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#e4f3fb" />
      {Array.from({ length: 22 }, (_, i) => <path key={`v${i}`} d={`M ${X0 + i * 120},${Y0} L ${X0 + i * 120},${G}`} stroke="#c9e3f0" strokeWidth={5} />)}
      {Array.from({ length: 14 }, (_, i) => <path key={`h${i}`} d={`M ${X0},${Y0 + i * 120} L ${X0 + W},${Y0 + i * 120}`} stroke="#c9e3f0" strokeWidth={5} />)}
      <rect x={X0} y={G - 40} width={W} height={H} fill="#b9d7e6" />
      <path d={`M ${X0},${G - 40} L ${X0 + W},${G - 40}`} {...line} strokeWidth={4} opacity={0.5} />
      <rect x={910} y={170} width={300} height={330} rx={150} fill="#d9f2ff" {...line} />
      <path d="M 960,260 L 1010,210 M 975,320 L 1060,235" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" />
      <path d={`M 1110,${G - 470} l 0,-40 l -60,0`} {...line} strokeWidth={14} fill="none" />
      <path d={`M 1110,${G - 470} l 0,-40 l -60,0`} stroke="#cfd8dc" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M 880,${G - 460} L 1240,${G - 460} Q 1230,${G - 330} 1060,${G - 320} Q 890,${G - 330} 880,${G - 460} Z`} fill="#ffffff" {...line} />
      <rect x={1030} y={G - 330} width={60} height={290} fill="#ffffff" {...line} />
      <rect x={1320} y={G - 560} width={110} height={260} rx={20} fill="#ff9fb2" {...line} />
      <path d={`M 1300,${G - 560} L 1450,${G - 560}`} {...line} strokeWidth={10} />
      <text x={950} y={G - 470} fontSize={70} textAnchor="middle" fontFamily={EMOJI_FONT}>🧼</text>
      <text x={1200} y={G - 470} fontSize={60} textAnchor="middle" fontFamily={EMOJI_FONT}>🪥</text>
    </g>
  );
}

/** 医院走廊：双开门（门上的牌子写 sign）、扶手、长椅、挂钟 */
function Hospital({ sign }: { sign: string }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#eaf6f1" />
      {[150, 750, 1350].map((x) => <rect key={x} x={x - 120} y={Y0 + 380} width={240} height={36} rx={10} fill="#ffffff" {...line} strokeWidth={4} />)}
      <rect x={X0} y={G - 280} width={W} height={210} fill="#cfe9df" />
      <path d={`M ${X0},${G - 300} L ${X0 + W},${G - 300}`} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <path d={`M ${X0},${G - 300} L ${X0 + W},${G - 300}`} stroke="#c9d3db" strokeWidth={10} strokeLinecap="round" />
      <g>
        <rect x={960} y={G - 560} width={440} height={490} fill="#9ecfe8" {...line} />
        <path d={`M 1180,${G - 560} L 1180,${G - 70}`} {...line} />
        {[1020, 1240].map((x) => <rect key={x} x={x} y={G - 500} width={100} height={120} rx={8} fill="#e3f4fb" {...line} strokeWidth={4} />)}
        {[1160, 1200].map((x) => <path key={x} d={`M ${x},${G - 340} l 0,60`} {...line} strokeWidth={8} />)}
        <rect x={1060} y={G - 650} width={240} height={70} rx={12} fill="#ff8fa3" {...line} />
        <text x={1180} y={G - 615} fontSize={44} textAnchor="middle" dominantBaseline="central" fill="#ffffff" className="story-font">{sign}</text>
      </g>
      <g>
        <circle cx={620} cy={300} r={64} fill="#ffffff" {...line} />
        <path d="M 620,300 L 648,316 M 620,300 L 620,250" {...line} strokeWidth={7} />
        <circle cx={620} cy={300} r={7} fill={INK} />
      </g>
      <g>
        <rect x={120} y={G - 200} width={360} height={36} rx={12} fill="#7fc4a8" {...line} />
        <rect x={130} y={G - 270} width={340} height={60} rx={14} fill="#7fc4a8" {...line} />
        {[150, 450].map((x) => <path key={x} d={`M ${x},${G - 164} L ${x},${G - 70}`} {...line} strokeWidth={10} />)}
      </g>
      <rect x={X0} y={G - 70} width={W} height={H} fill="#dfe7ec" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M ${X0 + i * 120},${G - 70} L ${X0 + i * 120 - 40},${G + 400}`} stroke="#c8d3da" strokeWidth={4} />)}
      <path d={`M ${X0},${G - 70} L ${X0 + W},${G - 70}`} {...line} strokeWidth={4} opacity={0.5} />
    </g>
  );
}

/** 药店里：一墙药架、绿十字灯牌，过年贴着「福」。柜台用 scene.table 画在人前面 */
function Pharmacy() {
  const r = rand(23);
  const colors = ["#ff9f9f", "#8fc1ff", "#ffd166", "#9fe0b8", "#d7b8ff", "#ffffff"];
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#eef8f3" />
      <rect x={X0} y={G - 70} width={W} height={H} fill="#dfe9e4" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M ${X0 + i * 120},${G - 70} L ${X0 + i * 120 - 40},${G + 400}`} stroke="#c9d8d1" strokeWidth={4} />)}
      <path d={`M ${X0},${G - 70} L ${X0 + W},${G - 70}`} {...line} strokeWidth={4} opacity={0.5} />
      {[-20, 1100].map((sx) => (
        <g key={sx}>
          <rect x={sx} y={190} width={520} height={G - 260 - 190} fill="#f7e7cf" {...line} />
          {[0, 1, 2, 3].map((row) => {
            const y = 190 + 30 + row * 105;
            let x = sx + 24;
            const boxes: { x: number; w: number; h: number; c: string }[] = [];
            while (x < sx + 480) {
              const w = 50 + r() * 40;
              const h = 50 + r() * 30;
              if (x + w > sx + 500) break;
              boxes.push({ x, w, h, c: colors[Math.floor(r() * colors.length)] });
              x += w + 8;
            }
            return (
              <g key={row}>
                {boxes.map((b) => <rect key={b.x} x={b.x} y={y + 80 - b.h} width={b.w} height={b.h} rx={5} fill={b.c} {...line} strokeWidth={3.5} />)}
                <rect x={sx} y={y + 80} width={520} height={14} fill="#c98b52" {...line} strokeWidth={4} />
              </g>
            );
          })}
        </g>
      ))}
      <g>
        <rect x={660} y={150} width={280} height={110} rx={18} fill="#3fb37f" {...line} />
        <path d="M 715,205 h 50 M 740,180 v 50" stroke="#ffffff" strokeWidth={16} strokeLinecap="round" />
        <text x={850} y={207} fontSize={56} textAnchor="middle" dominantBaseline="central" fill="#ffffff" className="story-font">药店</text>
      </g>
      <g transform="rotate(45 800 400)">
        <rect x={740} y={340} width={120} height={120} rx={8} fill="#e8453c" {...line} />
      </g>
      <text x={800} y={402} fontSize={70} textAnchor="middle" dominantBaseline="central" fill="#ffd84d" className="story-font">福</text>
    </g>
  );
}

/** 街上一排小店，过年都拉着卷帘门、贴着「放假」；屋檐下挂着红灯笼 */
function Street({ time, uid, sign }: { time: TimeOfDay; uid: string; sign: string }) {
  const shops: [number, string, string][] = [[90, "诊所", "#8fc1ff"], [610, sign, "#9fe0b8"], [1130, "超市", "#ffd166"]];
  return (
    <g>
      <Sky time={time} uid={uid} rain={false} x={X0} y={Y0} w={W} h={H} />
      <Celestial time={time} rain={false} sunAt={[1350, 120]} moonAt={[1350, 110]} />
      <rect x={X0} y={170} width={W} height={G - 170} fill="#e9d8c4" {...line} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${X0},${230 + i * 22} L ${X0 + W},${230 + i * 22}`} stroke="#dcc6ad" strokeWidth={4} />)}
      {shops.map(([x, name, color]) => (
        <g key={x}>
          <rect x={x} y={330} width={380} height={90} rx={10} fill={color} {...line} />
          <text x={x + 190} y={377} fontSize={56} textAnchor="middle" dominantBaseline="central" fill={INK} className="story-font">{name}</text>
          <rect x={x + 10} y={440} width={360} height={G - 40 - 440} fill="#b8c2cc" {...line} />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${x + 10},${470 + i * 28} L ${x + 370},${470 + i * 28}`} stroke="#98a4b0" strokeWidth={4} />)}
          <rect x={x + 150} y={520} width={80} height={100} fill="#ffffff" stroke={INK} strokeWidth={3} transform={`rotate(-4 ${x + 190} 570)`} />
          <text x={x + 190} y={555} fontSize={30} textAnchor="middle" dominantBaseline="central" fill="#e8453c" className="story-font">放</text>
          <text x={x + 190} y={590} fontSize={30} textAnchor="middle" dominantBaseline="central" fill="#e8453c" className="story-font">假</text>
        </g>
      ))}
      {[40, 560, 1080, 1560].map((x) => (
        <g key={x}>
          <path d={`M ${x},300 l 0,40`} {...line} strokeWidth={4} />
          {time === "night" && <circle cx={x} cy={380} r={70} fill="#ffb199" opacity={0.35} />}
          <ellipse cx={x} cy={380} rx={40} ry={34} fill="#e8453c" {...line} strokeWidth={4} />
          <rect x={x - 18} y={340} width={36} height={10} fill="#ffd84d" {...line} strokeWidth={3} />
          <path d={`M ${x},414 l 0,26`} stroke="#ffd84d" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <rect x={X0} y={G - 40} width={W} height={H} fill="#c9c4bc" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M ${X0 + i * 140},${G - 40} L ${X0 + i * 140 - 50},${G + 400}`} stroke="#b3ada4" strokeWidth={4} />)}
      <path d={`M ${X0},${G - 40} L ${X0 + W},${G - 40}`} {...line} strokeWidth={4} />
      <Night time={time} />
    </g>
  );
}

/** 体育公园里的门球场：绿色人造草皮、白边线、几个小球门和中间的门柱，后面是围网和树 */
function Gateball({ time, uid }: { time: TimeOfDay; uid: string }) {
  const night = time === "night";
  const turf = night ? "#3f7a55" : "#5cbf7a";
  const top = G - 230;
  const wicket = (x: number, y: number, s: number) => (
    <g key={`${x},${y}`}>
      <path d={`M ${x - 18 * s},${y} L ${x - 18 * s},${y - 34 * s} Q ${x},${y - 46 * s} ${x + 18 * s},${y - 34 * s} L ${x + 18 * s},${y}`} fill="none" stroke={INK} strokeWidth={11 * s} strokeLinejoin="round" />
      <path d={`M ${x - 18 * s},${y} L ${x - 18 * s},${y - 34 * s} Q ${x},${y - 46 * s} ${x + 18 * s},${y - 34 * s} L ${x + 18 * s},${y}`} fill="none" stroke="#ffffff" strokeWidth={5 * s} strokeLinejoin="round" />
    </g>
  );
  return (
    <g>
      <Sky time={time} uid={uid} rain={false} x={X0} y={Y0} w={W} h={H} />
      <Celestial time={time} rain={false} sunAt={[1300, 150]} moonAt={[1300, 150]} />
      {!night && time !== "evening" && <Clouds y={170} spread={[120, 560]} />}
      <path d={`M ${X0},560 Q 300,470 700,550 T 1500,520 T 2100,560 L 2100,1400 L ${X0},1400 Z`} fill={night ? "#3e6150" : "#b9e3a0"} />
      <Tree x={60} y={top + 10} s={0.8} night={night} />
      <Tree x={1540} y={top + 10} s={0.9} night={night} />
      <rect x={X0} y={top - 210} width={W} height={210} fill="#2f8f5b" opacity={0.18} />
      {Array.from({ length: 60 }, (_, i) => (
        <path key={i} d={`M ${X0 + i * 50},${top - 210} l 50,210 M ${X0 + i * 50 + 50},${top - 210} l -50,210`} stroke="#2f7a4f" strokeWidth={2.5} opacity={0.5} />
      ))}
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={X0 + i * 220} y={top - 230} width={14} height={232} fill="#7a8f86" {...line} strokeWidth={3} />)}
      <path d={`M ${X0},${top - 222} L ${X0 + W},${top - 222}`} stroke={INK} strokeWidth={8} />
      <rect x={640} y={top - 190} width={320} height={84} rx={12} fill="#ffffff" {...line} />
      <text x={800} y={top - 147} fontSize={50} textAnchor="middle" dominantBaseline="central" fill="#2f8f5b" className="story-font">门球场</text>
      <rect x={X0} y={top} width={W} height={H} fill={turf} />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={X0 + i * 220} y={top} width={110} height={H} fill="#ffffff" opacity={0.07} />)}
      <path d={`M ${X0},${top + 40} L ${X0 + W},${top + 40}`} stroke="#ffffff" strokeWidth={8} opacity={0.9} />
      <path d={`M 120,${top + 40} L 40,${G + 200} M 1480,${top + 40} L 1560,${G + 200}`} stroke="#ffffff" strokeWidth={8} opacity={0.9} />
      {[[300, top + 110, 0.9], [1220, top + 95, 0.9], [560, top + 70, 0.7]].map(([x, y, s]) => wicket(x, y, s))}
      <g>
        <path d={`M 860,${top + 110} L 860,${top - 30}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M 860,${top + 100 - i * 35} l 0,-18`} stroke={i % 2 ? "#ffffff" : "#e8453c"} strokeWidth={9} />)}
      </g>
      <Night time={time} />
    </g>
  );
}

/** 老家的田：远处小山和农家小院，中间一垄垄庄稼地，脚下是土路，右边一个草垛 */
function Farm({ time, uid }: { time: TimeOfDay; uid: string }) {
  const night = time === "night";
  const rows = [690, 722, 758, 798, 842];
  return (
    <g>
      <Sky time={time} uid={uid} rain={false} x={X0} y={Y0} w={W} h={H} />
      <Celestial time={time} rain={false} sunAt={[1280, time === "evening" ? 460 : 160]} moonAt={[1280, 160]} />
      {!night && time !== "evening" && <Clouds y={190} spread={[140, 600]} />}
      <path d={`M ${X0},600 Q 250,500 600,580 T 1300,540 T 2100,590 L 2100,1400 L ${X0},1400 Z`} fill={night ? "#3e6150" : "#b9dca0"} />
      <g>
        <rect x={250} y={545} width={190} height={110} fill="#fff8ec" {...line} strokeWidth={5} />
        <path d={`M 225,550 L 345,480 L 465,550 Z`} fill="#c8553d" {...line} strokeWidth={5} />
        <rect x={322} y={590} width={46} height={65} rx={6} fill="#8a5a3c" {...line} strokeWidth={4} />
        <rect x={270} y={575} width={36} height={32} fill="#bfe6ff" {...line} strokeWidth={4} />
      </g>
      <rect x={X0} y={rows[0] - 30} width={W} height={G - rows[0] + 30} fill={night ? "#6b5238" : "#c99b62"} />
      {rows.map((y, i) => {
        const s = 0.6 + i * 0.15;
        return (
          <g key={y}>
            <path d={`M ${X0},${y} L ${X0 + W},${y}`} stroke="#a87a48" strokeWidth={6 * s} />
            {Array.from({ length: 34 }, (_, k) => {
              const x = X0 + 40 + k * 72 + (i % 2) * 36;
              return <path key={k} d={`M ${x - 9 * s},${y - 2} q ${4 * s},${-14 * s} ${9 * s},${-22 * s} q ${5 * s},${8 * s} ${9 * s},${22 * s}`} fill="none" stroke={night ? "#4f8a5a" : "#6cbf5a"} strokeWidth={5 * s} strokeLinecap="round" />;
            })}
          </g>
        );
      })}
      <rect x={X0} y={G - 40} width={W} height={H} fill={night ? "#8a8270" : "#ead2a0"} />
      <path d={`M ${X0},${G - 40} L ${X0 + W},${G - 40}`} stroke="#b88f5a" strokeWidth={5} />
      <path d={`M ${X0},${G + 40} L ${X0 + W},${G + 40} M ${X0},${G + 75} L ${X0 + W},${G + 75}`} stroke="#d4b47c" strokeWidth={6} strokeDasharray="60 40" />
      <g>
        <path d={`M 1330,${G - 40} Q 1335,${G - 210} 1430,${G - 220} Q 1525,${G - 210} 1530,${G - 40} Z`} fill="#e9c35a" {...line} strokeWidth={5} />
        {[1370, 1410, 1450, 1490].map((x) => <path key={x} d={`M ${x},${G - 60} q 5,-60 ${x < 1430 ? 15 : -15},-120`} fill="none" stroke="#c99a2e" strokeWidth={4} />)}
      </g>
      <Tree x={1560} y={G - 50} s={0.9} night={night} />
      <Night time={time} />
    </g>
  );
}

/** 饭桌：画在人前面，桌面离地 TABLE_TOP */
export const TABLE_TOP = 205;

export function Table({ from, to, counter }: { from: number; to: number; counter?: boolean }) {
  const x0 = stageX(from);
  const x1 = stageX(to);
  const top = G - TABLE_TOP;
  const wood = "#d9a066";
  if (counter) {
    return (
      <g>
        <rect x={x0} y={top + 20} width={x1 - x0} height={TABLE_TOP - 20} fill="#ffffff" {...line} />
        <rect x={x0 + 30} y={top + 60} width={x1 - x0 - 60} height={TABLE_TOP - 110} rx={10} fill="#d6f0e4" {...line} strokeWidth={4} />
        <path d={`M ${(x0 + x1) / 2 - 22},${top + 112} h 44 M ${(x0 + x1) / 2},${top + 90} v 44`} stroke="#3fb37f" strokeWidth={14} strokeLinecap="round" />
        <rect x={x0 - 24} y={top} width={x1 - x0 + 48} height={30} rx={10} fill="#9fd8c0" {...line} />
      </g>
    );
  }
  return (
    <g>
      {[x0 + 40, x1 - 70].map((x) => <rect key={x} x={x} y={top + 20} width={30} height={TABLE_TOP - 20} rx={8} fill="#c48a52" {...line} />)}
      <rect x={x0} y={top + 18} width={x1 - x0} height={44} rx={8} fill="#c48a52" {...line} />
      <rect x={x0 - 24} y={top} width={x1 - x0 + 48} height={30} rx={12} fill={wood} {...line} />
      <path d={`M ${x0 + 10},${top + 9} L ${x1 - 10},${top + 9}`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" opacity={0.35} />
    </g>
  );
}

function Bedroom({ time, uid, rain }: { time: TimeOfDay; uid: string; rain: boolean }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#ece8ff" />
      {stars(X0, Y0 + 300, W, 400, 26).map(([x, y, r], i) => <path key={i} d={sparkle(x, y, r * 3)} fill="#d7d0ff" />)}
      <Window x={560} y={200} w={300} h={300} time={time} uid={uid} rain={rain} curtain="#9cc7ff" />
      <g>
        <rect x={80} y={330} width={320} height={22} rx={8} fill="#c98b52" {...line} />
        <text x={150} y={318} fontSize={90} textAnchor="middle" fontFamily={EMOJI_FONT}>🧸</text>
        <text x={290} y={318} fontSize={80} textAnchor="middle" fontFamily={EMOJI_FONT}>🚀</text>
      </g>
      <Floor color="#dcb894" plank="#c99f78" />
      <ellipse cx={700} cy={G + 30} rx={420} ry={60} fill="#bfe0ff" stroke={INK} strokeWidth={5} opacity={0.85} />
      <Bed x={1060} />
      <Night time={time} />
      {time === "night" && <circle cx={1010} cy={G - 120} r={90} fill="#fff3a6" opacity={0.35} />}
      {time === "night" && <path d={sparkle(1010, G - 120, 30)} fill="#ffe066" {...line} strokeWidth={4} />}
    </g>
  );
}

function Bed({ x }: { x: number }) {
  return (
    <g>
      <rect x={x + 420} y={G - 420} width={60} height={420} rx={20} fill="#c98b52" {...line} />
      <rect x={x} y={G - 230} width={470} height={150} rx={24} fill="#ffffff" {...line} />
      <rect x={x + 300} y={G - 290} width={150} height={80} rx={34} fill="#fff8e6" {...line} />
      <path d={`M ${x - 10},${G - 220} Q ${x + 150},${G - 260} ${x + 290},${G - 230} L ${x + 300},${G - 70} L ${x - 10},${G - 70} Z`} fill="#8fc1ff" {...line} />
      {[[x + 60, G - 170], [x + 170, G - 130], [x + 240, G - 190]].map(([sx, sy], i) => <path key={i} d={sparkle(sx, sy, 16)} fill="#ffe066" />)}
      <rect x={x - 20} y={G - 80} width={510} height={30} rx={10} fill="#c98b52" {...line} />
      <rect x={x - 10} y={G - 50} width={30} height={50} fill="#c98b52" {...line} />
      <rect x={x + 450} y={G - 50} width={30} height={50} fill="#c98b52" {...line} />
    </g>
  );
}

function Park({ time, uid, rain }: { time: TimeOfDay; uid: string; rain: boolean }) {
  const night = time === "night";
  const grass = night ? "#4f7a5a" : "#9ed67b";
  return (
    <g>
      <Sky time={time} uid={uid} rain={rain} x={X0} y={Y0} w={W} h={H} />
      <Celestial time={time} rain={rain} sunAt={[1250, time === "evening" ? 470 : 170]} moonAt={[1250, 170]} />
      {!rain && !night && <Clouds y={210} spread={[150, 620]} />}
      <path d={`M ${X0},620 Q 200,480 520,600 T 1200,560 T 2100,600 L 2100,1400 L ${X0},1400 Z`} fill={night ? "#3e6150" : "#c4e8a8"} />
      <path d={`M ${X0},700 Q 300,600 700,690 T 1500,650 T 2100,700 L 2100,1400 L ${X0},1400 Z`} fill={night ? "#466d55" : "#ade08f"} />
      <Tree x={980} y={690} s={0.55} night={night} />
      <rect x={X0} y={G - 90} width={W} height={H} fill={grass} />
      <path d={`M ${X0},${G - 10} Q 400,${G - 40} 800,${G - 10} T 2100,${G - 10} L 2100,${G + 70} Q 1200,${G + 40} 800,${G + 70} T ${X0},${G + 60} Z`} fill={night ? "#8a8270" : "#f1ddb0"} />
      <Tree x={150} y={G - 60} s={1} night={night} />
      <Tree x={1480} y={G - 70} s={1.1} night={night} />
      {flowers().map(([fx, fy, c], i) => (
        <g key={i}>
          <circle cx={fx} cy={fy} r={11} fill={c} stroke={INK} strokeWidth={3} />
          <circle cx={fx} cy={fy} r={4} fill="#fff3b0" />
        </g>
      ))}
      {rain && [[420, G + 30, 120], [1050, G + 45, 150], [1330, G + 20, 90]].map(([px, py, rx], i) => (
        <ellipse key={i} cx={px} cy={py} rx={rx} ry={rx * 0.22} fill="#a6d4ff" stroke="#5aa5e6" strokeWidth={4} />
      ))}
      <Night time={time} />
    </g>
  );
}

function Tree({ x, y, s, night }: { x: number; y: number; s: number; night: boolean }) {
  const leaf = night ? "#3f7a4e" : "#6cc070";
  const leaf2 = night ? "#356b43" : "#5cae62";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M -26,0 L -18,-230 L 18,-230 L 26,0 Z" fill="#a0703f" {...line} />
      <circle cx={-80} cy={-260} r={110} fill={leaf2} {...line} />
      <circle cx={80} cy={-270} r={110} fill={leaf2} {...line} />
      <circle cx={0} cy={-360} r={140} fill={leaf} {...line} />
    </g>
  );
}

function flowers(): [number, number, string][] {
  const r = rand(5);
  const colors = ["#ff8fab", "#ffd166", "#ffffff", "#b39ddb"];
  return Array.from({ length: 16 }, (_, i) => [X0 + 200 + r() * (W - 400), G - 70 + r() * 40 + (i % 2) * 110, colors[i % colors.length]]);
}

/** 美术馆外景：台阶 + 柱廊。tint 换墙色，好区分「中国美术馆」和「工艺美术馆」 */
function Museum({ time, uid, tint }: { time: TimeOfDay; uid: string; tint: string }) {
  const night = time === "night";
  return (
    <g>
      <Sky time={time} uid={uid} rain={false} x={X0} y={Y0} w={W} h={H} />
      <Celestial time={time} rain={false} sunAt={[1280, 160]} moonAt={[1280, 160]} />
      {!night && time !== "evening" && <Clouds y={180} spread={[80, 500]} />}
      <rect x={X0} y={G - 40} width={W} height={H} fill={night ? "#6b7368" : "#c5cfc0"} />
      <rect x={120} y={G - 620} width={1360} height={580} fill={tint} {...line} />
      <rect x={80} y={G - 650} width={1440} height={50} fill="#d4c4a8" {...line} />
      {[220, 420, 620, 820, 1020, 1220].map((x) => (
        <g key={x}>
          <rect x={x} y={G - 560} width={70} height={420} fill="#fffaf0" {...line} />
          <rect x={x - 10} y={G - 580} width={90} height={28} fill="#e8dcc8" {...line} />
        </g>
      ))}
      <rect x={680} y={G - 420} width={240} height={280} fill={night ? "#2a3558" : "#b8d8f0"} {...line} />
      <path d={`M 680,${G - 420} L 800,${G - 420} L 800,${G - 140} L 680,${G - 140} Z`} fill="#ffffff" opacity={0.25} />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${40 + i * 30},${G - 40 - i * 28} H ${1560 - i * 30} L ${1560 - i * 30},${G - i * 28} H ${40 + i * 30} Z`}
          fill={i % 2 ? "#ebe4d6" : "#f7f1e6"} stroke={INK} strokeWidth={4} />
      ))}
      <Night time={time} />
    </g>
  );
}

/** 地铁车厢：绿色八号线味道，座位 + 拉手 */
function Subway({ tint }: { tint: string }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#1f2a33" />
      <rect x={60} y={120} width={1480} height={780} rx={40} fill={tint} {...line} />
      <rect x={100} y={160} width={400} height={260} rx={16} fill="#9fd0e8" {...line} />
      <rect x={560} y={160} width={400} height={260} rx={16} fill="#9fd0e8" {...line} />
      <rect x={1020} y={160} width={400} height={260} rx={16} fill="#9fd0e8" {...line} />
      <rect x={100} y={G - 220} width={1400} height={160} rx={20} fill="#2f9e6b" {...line} />
      {[180, 420, 660, 900, 1140, 1380].map((x) => (
        <rect key={x} x={x} y={G - 200} width={160} height={120} rx={18} fill="#248a5b" {...line} />
      ))}
      {[280, 560, 840, 1120, 1400].map((x) => (
        <g key={x}>
          <path d={`M ${x},220 L ${x},520`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d={`M ${x},220 L ${x},520`} stroke="#cfd8dc" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx={x} cy={200} rx={28} ry={14} fill="#ffb74d" {...line} />
        </g>
      ))}
      <rect x={700} y={480} width={200} height={280} rx={12} fill="#90caf9" {...line} />
      <text x={800} y={640} fontSize={72} textAnchor="middle" fill={INK} opacity={0.35} className="story-font">8</text>
      <rect x={X0} y={G - 20} width={W} height={H} fill="#37474f" />
      <path d={`M ${X0},${G - 20} H ${X0 + W}`} stroke="#90a4ae" strokeWidth={8} />
    </g>
  );
}

function Plain({ tint }: { tint: string }) {
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill={tint} />
      {Array.from({ length: 30 * 18 }, (_, i) => {
        const cx = X0 + (i % 30) * 90 + (Math.floor(i / 30) % 2) * 45;
        const cy = Y0 + Math.floor(i / 30) * 90;
        return <circle key={i} cx={cx} cy={cy} r={9} fill="#ffffff" opacity={0.35} />;
      })}
    </g>
  );
}

function Burst({ tint }: { tint: string }) {
  const cx = STAGE.w / 2;
  const cy = STAGE.h / 2;
  const n = 36;
  const R = 2000;
  return (
    <g>
      <rect x={X0} y={Y0} width={W} height={H} fill="#ffffff" />
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 0.5) / n) * Math.PI * 2;
        return <path key={i} d={`M ${cx},${cy} L ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} L ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R} Z`} fill={tint} />;
      })}
      <circle cx={cx} cy={cy} r={260} fill="#ffffff" opacity={0.85} />
    </g>
  );
}

function sparkle(x: number, y: number, r: number): string {
  const k = r * 0.3;
  return `M ${x},${y - r} Q ${x + k},${y - k} ${x + r},${y} Q ${x + k},${y + k} ${x},${y + r} Q ${x - k},${y + k} ${x - r},${y} Q ${x - k},${y - k} ${x},${y - r} Z`;
}

/** 下雨：斜斜的雨丝，画在角色前面 */
export function Rain({ x = X0, y = Y0, w = W, h = H, seed = 1 }: { x?: number; y?: number; w?: number; h?: number; seed?: number }) {
  const r = rand(seed * 97);
  const n = Math.round((w * h) / 9000);
  return (
    <g stroke="#ffffff" strokeWidth={4} strokeLinecap="round" opacity={0.7}>
      {Array.from({ length: n }, (_, i) => {
        const sx = x + r() * w;
        const sy = y + r() * h;
        return <path key={i} d={`M ${sx},${sy} l -10,34`} stroke={i % 3 ? "#ffffff" : "#bfe0ff"} />;
      })}
    </g>
  );
}

export function PropView({ prop, uid }: { prop: Prop; uid: string }) {
  const size = prop.size ?? 90;
  const x = stageX(prop.x);
  const bottom = STAGE.ground - (prop.lift ?? 0);
  const y = bottom - (prop.thing ? thingHeight(prop.thing, size) : size) / 2;
  const id = `glow-${uid}`;
  return (
    <g>
      {prop.glow && (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0" stopColor={prop.glow} stopOpacity={0.85} />
              <stop offset="1" stopColor={prop.glow} stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={x} cy={y} r={size * 1.1} fill={`url(#${id})`} />
        </>
      )}
      {(prop.lift ?? 0) < 10 && <ellipse cx={x} cy={STAGE.ground} rx={size * 0.4} ry={size * 0.08} fill="#000" opacity={0.12} />}
      {prop.thing
        ? <ThingView x={x} bottom={bottom} w={size} thing={prop.thing} />
        : <text x={x} y={y} fontSize={size} textAnchor="middle" dominantBaseline="central" fontFamily={EMOJI_FONT}>{prop.emoji}</text>}
    </g>
  );
}

function ThingView(p: { x: number; bottom: number; w: number; thing: Thing }) {
  if (p.thing.flip) return <g transform={`translate(${2 * p.x},0) scale(-1,1)`}><ThingView {...p} thing={{ ...p.thing, flip: false }} /></g>;
  switch (p.thing.kind) {
    case "pillow": return <Pillow {...p} />;
    case "baby":
      if (p.thing.move === "crawl") return <CrawlingBaby {...p} />;
      if (p.thing.move === "sit") return <SittingBaby {...p} />;
      if (p.thing.move === "stand") return <StandingBaby {...p} />;
      return p.thing.kick ? <KickingBaby {...p} /> : p.thing.diaper ? <LyingBaby {...p} /> : <Baby {...p} />;
    case "band": return <Band {...p} />;
    case "ball": return <Ball cx={p.x} cy={p.bottom - p.w / 2} r={p.w / 2} spin={0} />;
    case "clipper": return <Clipper {...p} />;
    case "box": return <MedicineBox {...p} />;
    case "tub": return <Tub {...p} />;
    case "steam": return <Steam {...p} />;
    case "photo": return <OldPhoto {...p} />;
    case "board": return <Board {...p} />;
    case "trike": return <Trike {...p} />;
    case "screen": return <Screen {...p} />;
    case "glasses": return <Specs {...p} />;
    case "trampoline": return <Trampoline {...p} />;
    case "pad": return <LearningPad {...p} />;
    case "highchair": return <HighChairThing {...p} />;
    case "cushion": return <CushionPad x0={p.x - p.w / 2} x1={p.x + p.w / 2} top={p.bottom - p.w * 0.3} h={p.w * 0.3} state={p.thing.cushion} needle />;
    case "sofa": return <KidSofa back={p.x - p.w * 0.4} front={p.x + p.w * 0.45} seat={p.bottom - p.w * 0.42} rest={p.bottom - p.w * 1.1} bottom={p.bottom} line={5} />;
    case "sock": return p.thing.worn ? <WrongSockFoot {...p} /> : <LoneSock {...p} />;
    case "shoes": return <DadShoes {...p} />;
    case "puddle": return <Puddle {...p} />;
    case "tissue": return <Tissues {...p} />;
    case "phone": return <Phone {...p} />;
    case "jug": return <Jug {...p} />;
    case "puzzle": return <Puzzle {...p} />;
    case "ridecar": return <RideCar {...p} />;
    case "manhole": return <Manhole {...p} />;
  }
}

const PUZZLE = { cols: 4, rows: 3, mixed: [5, 2, 9, 0, 11, 7, 1, 10, 3, 8, 6, 4], torn: [1, 6, 9] } as const;

/**
 * 一板拼图（正面）：4×3 块，图上是蓝天、太阳、白云、小山、马路和一辆小红车。
 * 每块的凸起用同一条边的路径正着、反着走，相邻两块严丝合缝。
 * mixed 时每块形状不动、里面的画换成别的块上的；torn 时有几块只剩上面一条画，底下露出纸板。
 */
function Puzzle({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const pad = w * 0.03;
  const W = w - pad * 2;
  const H = W * 0.75;
  const L = x - W / 2;
  const T = bottom - pad - H;
  const cw = W / PUZZLE.cols;
  const ch = H / PUZZLE.rows;
  const m = w * 0.08;
  const sw = Math.max(2.5, w * 0.006);
  const id = `puzzle-${Math.round(x)}-${Math.round(bottom)}-${Math.round(w)}`;
  const seg = (p: Pt, q: Pt, n: Pt | null): string => {
    if (!n) return `L ${q[0]},${q[1]}`;
    const at = (t: number, out = 0): string => `${p[0] + (q[0] - p[0]) * t + n[0] * out},${p[1] + (q[1] - p[1]) * t + n[1] * out}`;
    const k = w * 0.07;
    return `L ${at(0.36)} C ${at(0.24, k)} ${at(0.76, k)} ${at(0.64)} L ${q[0]},${q[1]}`;
  };
  const vSign = (r: number, c: number) => ((r + c) % 2 === 0 ? 1 : -1);
  const hSign = (r: number, c: number) => ((r + c) % 2 === 1 ? 1 : -1);
  const cell = (r: number, c: number): string => {
    const x0 = L + c * cw, x1 = x0 + cw, y0 = T + r * ch, y1 = y0 + ch;
    return [
      `M ${x0},${y0}`,
      seg([x0, y0], [x1, y0], r > 0 ? [0, hSign(r - 1, c)] : null),
      seg([x1, y0], [x1, y1], c < PUZZLE.cols - 1 ? [vSign(r, c), 0] : null),
      seg([x1, y1], [x0, y1], r < PUZZLE.rows - 1 ? [0, hSign(r, c)] : null),
      seg([x0, y1], [x0, y0], c > 0 ? [vSign(r, c - 1), 0] : null),
      "Z",
    ].join(" ");
  };
  const picture = (
    <g>
      <rect x={L - m} y={T - m} width={W + m * 2} height={H + m * 2} fill="#8fd3ff" />
      <circle cx={L + W * 0.82} cy={T + H * 0.22} r={W * 0.09} fill="#ffd84d" stroke="#f0a830" strokeWidth={sw} />
      <ellipse cx={L + W * 0.24} cy={T + H * 0.2} rx={W * 0.1} ry={H * 0.06} fill="#ffffff" />
      <ellipse cx={L + W * 0.32} cy={T + H * 0.17} rx={W * 0.07} ry={H * 0.06} fill="#ffffff" />
      <ellipse cx={L + W * 0.22} cy={T + H * 0.8} rx={W * 0.45} ry={H * 0.3} fill="#7ccf6b" />
      <ellipse cx={L + W * 0.82} cy={T + H * 0.84} rx={W * 0.4} ry={H * 0.26} fill="#5fb85a" />
      <rect x={L - m} y={T + H * 0.82} width={W + m * 2} height={H * 0.18 + m} fill="#9aa0a6" />
      <path d={`M ${L - m},${T + H * 0.91} L ${L + W + m},${T + H * 0.91}`} stroke="#ffffff" strokeWidth={sw * 1.6} strokeDasharray={`${W * 0.06} ${W * 0.05}`} />
      <g stroke={INK} strokeWidth={sw}>
        <rect x={L + W * 0.45} y={T + H * 0.5} width={W * 0.16} height={H * 0.14} rx={W * 0.03} fill="#ff5a5a" />
        <rect x={L + W * 0.48} y={T + H * 0.53} width={W * 0.1} height={H * 0.07} rx={W * 0.01} fill="#bfe6ff" />
        <rect x={L + W * 0.38} y={T + H * 0.62} width={W * 0.3} height={H * 0.14} rx={W * 0.04} fill="#ff5a5a" />
        <circle cx={L + W * 0.45} cy={T + H * 0.78} r={W * 0.04} fill="#3a3a48" />
        <circle cx={L + W * 0.61} cy={T + H * 0.78} r={W * 0.04} fill="#3a3a48" />
      </g>
    </g>
  );
  const cells = Array.from({ length: PUZZLE.cols * PUZZLE.rows }, (_, i) => ({ i, r: Math.floor(i / PUZZLE.cols), c: i % PUZZLE.cols }));
  return (
    <g>
      <rect x={x - w / 2} y={bottom - H - pad * 2} width={w} height={H + pad * 2} rx={pad} fill="#d9b98c" {...line} strokeWidth={Math.max(4, w * 0.012)} />
      {cells.map(({ i, r, c }) => {
        const src = thing.pieces === "mixed" ? PUZZLE.mixed[i] : i;
        const dx = (c - (src % PUZZLE.cols)) * cw;
        const dy = (r - Math.floor(src / PUZZLE.cols)) * ch;
        const torn = thing.pieces === "torn" && (PUZZLE.torn as readonly number[]).includes(i);
        const x0 = L + c * cw, y0 = T + r * ch;
        const teeth = Array.from({ length: 7 }, (_, k) => `${x0 - m + (k / 6) * (cw + m * 2)},${y0 + ch * (k % 2 ? 0.2 : 0.32)}`).join(" ");
        return (
          <g key={i}>
            <clipPath id={`${id}-${i}`}><path d={cell(r, c)} /></clipPath>
            <g clipPath={`url(#${id}-${i})`}>
              <g transform={`translate(${dx},${dy})`}>{picture}</g>
              {torn && (
                <>
                  <polygon points={`${teeth} ${x0 + cw + m},${y0 + ch + m} ${x0 - m},${y0 + ch + m}`} fill="#d9b98c" stroke="#ffffff" strokeWidth={sw * 2} strokeLinejoin="round" />
                  {[0.5, 0.7].map((k) => <path key={k} d={`M ${x0 + cw * 0.2},${y0 + ch * k} l ${cw * 0.5},${ch * 0.04}`} stroke="#b8956a" strokeWidth={sw} strokeLinecap="round" />)}
                </>
              )}
            </g>
            <path d={cell(r, c)} fill="none" stroke="#4a3b2c" strokeWidth={sw} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
}

const GOO = { fill: "#3f9cf0", stroke: "#1d5fa8" };

/** 洗衣液大桶的盖子（侧面），cx, cy 是盖子中心 */
function JugCap({ cx, cy, w, a = 0 }: { cx: number; cy: number; w: number; a?: number }) {
  const cw = w * 0.3;
  const ch = w * 0.16;
  return (
    <g transform={`rotate(${a} ${cx} ${cy})`}>
      <rect x={cx - cw / 2} y={cy - ch / 2} width={cw} height={ch} rx={ch * 0.25} fill="#ff5a5a" {...line} strokeWidth={Math.max(4, w * 0.02)} />
      {[-0.25, 0, 0.25].map((k) => <line key={k} x1={cx + cw * k} y1={cy - ch * 0.25} x2={cx + cw * k} y2={cy + ch * 0.25} stroke="#c93c3c" strokeWidth={Math.max(3, w * 0.015)} strokeLinecap="round" />)}
    </g>
  );
}

/**
 * 洗衣液大桶（侧面）：蓝桶、白标签，左上提手，右上瓶口。
 * 先在以桶底中点为原点的局部坐标里画立着的桶；spill 时整个转 90 度躺下，瓶口落到右下贴着地。
 */
function Jug({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const sw = Math.max(5, w * 0.022);
  const open = !!thing.cap;
  const bodyTop = -0.95 * w;
  const neck = { x0: w * 0.15, x1: w * 0.39, top: -1.06 * w };
  const handle = `M ${-w * 0.4},${bodyTop + w * 0.04} Q ${-w * 0.4},${-1.14 * w} ${-w * 0.2},${-1.14 * w} Q ${-w * 0.02},${-1.14 * w} ${-w * 0.02},${bodyTop + w * 0.04}`;
  const jug = (
    <g>
      <path d={handle} fill="none" stroke={INK} strokeWidth={w * 0.11 + sw * 2} strokeLinecap="round" />
      <path d={handle} fill="none" stroke="#4f9fe0" strokeWidth={w * 0.11} strokeLinecap="round" />
      <rect x={neck.x0} y={neck.top} width={neck.x1 - neck.x0} height={-bodyTop + neck.top + w * 0.2} fill="#4f9fe0" {...line} strokeWidth={sw} />
      {open
        ? <ellipse cx={(neck.x0 + neck.x1) / 2} cy={neck.top} rx={(neck.x1 - neck.x0) / 2} ry={w * 0.035} fill="#1e4f80" {...line} strokeWidth={sw * 0.8} />
        : <JugCap cx={(neck.x0 + neck.x1) / 2} cy={neck.top - w * 0.05} w={w} />}
      <rect x={-w / 2} y={bodyTop} width={w} height={-bodyTop} rx={w * 0.13} fill="#5aaef0" {...line} strokeWidth={sw} />
      <rect x={-w * 0.42} y={bodyTop + w * 0.1} width={w * 0.08} height={w * 0.6} rx={w * 0.04} fill="#ffffff" opacity={0.4} />
      <rect x={-w * 0.3} y={-0.72 * w} width={w * 0.62} height={w * 0.46} rx={w * 0.06} fill="#ffffff" {...line} strokeWidth={sw * 0.7} />
      {[[-0.12, -0.6, 0.05], [0.02, -0.64, 0.035], [0.14, -0.59, 0.045]].map(([dx, dy, r]) => (
        <circle key={dx} cx={dx * w} cy={dy * w} r={r * w} fill="#bfe6ff" stroke="#3b8fd6" strokeWidth={sw * 0.5} />
      ))}
      <text x={w * 0.01} y={-0.41 * w} fontSize={w * 0.15} textAnchor="middle" dominantBaseline="central" fill="#2f6fae" className="story-font">洗衣液</text>
    </g>
  );
  if (thing.cap !== "spill") {
    return (
      <g>
        <g transform={`translate(${x},${bottom})`}>{jug}</g>
        {open && <JugCap cx={x - w * 0.75} cy={bottom - w * 0.07} w={w} a={-18} />}
      </g>
    );
  }
  const h = 1.2 * w;
  const x0 = x - (h + w * 1.6) / 2;
  const mouth: Pt = [x0 + -neck.top, bottom - w / 2 + (neck.x0 + neck.x1) / 2];
  const pc = x0 + h + w * 0.5;
  const ph = w * 0.28;
  const cy = bottom - ph * 0.2;
  const pool = `M ${x0 + w * 0.6},${cy} Q ${x0 + w * 0.55},${cy - ph * 0.55} ${x0 + w * 0.95},${cy - ph * 0.5}
    Q ${pc - w * 0.2},${cy - ph * 0.7} ${pc + w * 0.3},${cy - ph * 0.5} Q ${pc + w * 0.95},${cy - ph * 0.6} ${pc + w * 0.9},${cy - ph * 0.05}
    Q ${pc + w * 0.98},${cy + ph * 0.45} ${pc + w * 0.4},${cy + ph * 0.4} Q ${pc - w * 0.1},${cy + ph * 0.62} ${pc - w * 0.5},${cy + ph * 0.42}
    Q ${x0 + w * 0.7},${cy + ph * 0.55} ${x0 + w * 0.6},${cy} Z`;
  return (
    <g>
      <path d={pool} fill={GOO.fill} fillOpacity={0.9} stroke={GOO.stroke} strokeWidth={sw} strokeLinejoin="round" />
      <g transform={`translate(${x0},${bottom - w / 2}) rotate(90)`}>{jug}</g>
      <path d={`M ${mouth[0]},${mouth[1] - w * 0.11} Q ${mouth[0] + w * 0.24},${mouth[1] - w * 0.11} ${mouth[0] + w * 0.34},${cy - ph * 0.25}
        L ${mouth[0] + w * 0.04},${cy - ph * 0.25} Q ${mouth[0] + w * 0.02},${mouth[1] + w * 0.06} ${mouth[0]},${mouth[1] + w * 0.11} Z`}
        fill={GOO.fill} stroke={GOO.stroke} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      <ellipse cx={pc + w * 0.3} cy={cy - ph * 0.15} rx={w * 0.2} ry={ph * 0.12} fill="#ffffff" opacity={0.75} />
      {[[0.1, -0.75, 0.07], [0.36, -1.05, 0.05], [0.62, -0.7, 0.065], [0.85, -1.0, 0.04], [-0.2, -0.95, 0.045]].map(([dx, dy, r]) => (
        <circle key={dx} cx={pc + dx * w} cy={cy + dy * ph} r={r * w} fill="#ffffff" fillOpacity={0.7} stroke={GOO.stroke} strokeWidth={sw * 0.6} />
      ))}
      <JugCap cx={pc + w * 1.1} cy={bottom - w * 0.07} w={w} a={24} />
    </g>
  );
}

/** 手机特写：竖着的黑边手机，屏幕上在放动画片（小山、太阳、小兔子），右边一排点赞小圆圈，底下进度条 */
function Phone({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const h = w * 1.8;
  const L = x - w / 2;
  const T = bottom - h;
  const b = w * 0.06;
  const sx = L + b;
  const sy = T + b * 2;
  const sw = w - b * 2;
  const sh = h - b * 4;
  const st = Math.max(3, w * 0.012);
  const id = `phone-${Math.round(x)}-${Math.round(bottom)}-${Math.round(w)}`;
  const ad = thing.show === "ad";
  const call = thing.show === "call";
  return (
    <g>
      <rect x={L} y={T} width={w} height={h} rx={w * 0.12} fill="#2f2f3a" {...line} strokeWidth={Math.max(5, w * 0.02)} />
      <rect x={x - w * 0.12} y={T + b * 0.7} width={w * 0.24} height={b * 0.55} rx={b * 0.28} fill="#55556a" />
      <clipPath id={id}><rect x={sx} y={sy} width={sw} height={sh} rx={w * 0.05} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {call ? (
          <>
            <rect x={sx} y={sy} width={sw} height={sh} fill="#bcd7ef" />
            <path d={`M ${sx},${sy + sh} Q ${sx + sw * 0.5},${sy + sh * 0.55} ${sx + sw},${sy + sh} Z`} fill="#5b8fc7" />
            <rect x={sx + sw * 0.18} y={sy + sh * 0.66} width={sw * 0.64} height={sh * 0.34} rx={sw * 0.16} fill="#5b9bd5" {...line} strokeWidth={st} />
            <ellipse cx={x} cy={sy + sh * 0.42} rx={sw * 0.27} ry={sh * 0.27} fill="#f6d2b8" {...line} strokeWidth={st} />
            <path d={`M ${x - sw * 0.27},${sy + sh * 0.36} Q ${x},${sy + sh * 0.06} ${x + sw * 0.27},${sy + sh * 0.36} Q ${x + sw * 0.18},${sy + sh * 0.22} ${x},${sy + sh * 0.22} Q ${x - sw * 0.18},${sy + sh * 0.22} ${x - sw * 0.27},${sy + sh * 0.36} Z`} fill="#4a4a4a" />
            <ellipse cx={x - sw * 0.11} cy={sy + sh * 0.42} rx={sw * 0.09} ry={sw * 0.075} fill="#ffffff" fillOpacity={0.55} stroke={INK} strokeWidth={st} />
            <ellipse cx={x + sw * 0.11} cy={sy + sh * 0.42} rx={sw * 0.09} ry={sw * 0.075} fill="#ffffff" fillOpacity={0.55} stroke={INK} strokeWidth={st} />
            <path d={`M ${x - sw * 0.02},${sy + sh * 0.42} H ${x + sw * 0.02}`} stroke={INK} strokeWidth={st} />
            <circle cx={x - sw * 0.11} cy={sy + sh * 0.42} r={sw * 0.018} fill={INK} />
            <circle cx={x + sw * 0.11} cy={sy + sh * 0.42} r={sw * 0.018} fill={INK} />
            <path d={`M ${x - sw * 0.05},${sy + sh * 0.54} Q ${x},${sy + sh * 0.59} ${x + sw * 0.05},${sy + sh * 0.54}`} fill="none" stroke={INK} strokeWidth={st * 0.8} strokeLinecap="round" />
            <circle cx={sx + sw * 0.13} cy={sy + sh * 0.1} r={sw * 0.06} fill="#4ade80" stroke={INK} strokeWidth={st * 0.8} />
          </>
        ) : ad ? (
          <>
            <rect x={sx} y={sy} width={sw} height={sh} fill="#ffd84d" />
            {[0.2, 0.5, 0.8].map((k) => <circle key={k} cx={sx + sw * k} cy={sy + sh * (k === 0.5 ? 0.78 : 0.24)} r={sw * 0.08} fill="#ffe98f" />)}
            <rect x={sx + sw * 0.1} y={sy + sh * 0.36} width={sw * 0.8} height={sh * 0.24} rx={sw * 0.06} fill="#ff4d4d" stroke={INK} strokeWidth={st} />
            <text x={x} y={sy + sh * 0.48} fontSize={sw * 0.3} textAnchor="middle" dominantBaseline="central" fill="#ffffff" className="story-font">广告</text>
            <circle cx={sx + sw * 0.86} cy={sy + sh * 0.06} r={sw * 0.06} fill="#ffffff" stroke={INK} strokeWidth={st * 0.8} />
            <path d={`M ${sx + sw * 0.83},${sy + sh * 0.06 - sw * 0.03} l ${sw * 0.06},${sw * 0.06} M ${sx + sw * 0.89},${sy + sh * 0.06 - sw * 0.03} l ${-sw * 0.06},${sw * 0.06}`} stroke={INK} strokeWidth={st * 0.8} strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x={sx} y={sy} width={sw} height={sh} fill="#8fd3ff" />
            <circle cx={sx + sw * 0.75} cy={sy + sh * 0.2} r={sw * 0.12} fill="#ffd84d" />
            <ellipse cx={sx + sw * 0.3} cy={sy + sh * 0.72} rx={sw * 0.6} ry={sh * 0.16} fill="#7ccf6b" />
            <ellipse cx={sx + sw * 0.9} cy={sy + sh * 0.76} rx={sw * 0.5} ry={sh * 0.14} fill="#5fb85a" />
            <rect x={sx} y={sy + sh * 0.78} width={sw} height={sh * 0.22} fill="#5fb85a" />
            <g stroke={INK} strokeWidth={st}>
              <ellipse cx={sx + sw * 0.34} cy={sy + sh * 0.4} rx={sw * 0.05} ry={sw * 0.14} fill="#ffffff" />
              <ellipse cx={sx + sw * 0.46} cy={sy + sh * 0.4} rx={sw * 0.05} ry={sw * 0.14} fill="#ffffff" />
              <circle cx={sx + sw * 0.4} cy={sy + sh * 0.53} r={sw * 0.15} fill="#ffffff" />
              <ellipse cx={sx + sw * 0.4} cy={sy + sh * 0.68} rx={sw * 0.17} ry={sw * 0.14} fill="#ffffff" />
            </g>
            <circle cx={sx + sw * 0.35} cy={sy + sh * 0.52} r={sw * 0.018} fill={INK} />
            <circle cx={sx + sw * 0.45} cy={sy + sh * 0.52} r={sw * 0.018} fill={INK} />
            <ellipse cx={sx + sw * 0.4} cy={sy + sh * 0.56} rx={sw * 0.025} ry={sw * 0.018} fill="#ff8fa3" />
            {[0.38, 0.5, 0.62].map((k) => <circle key={k} cx={sx + sw * 0.88} cy={sy + sh * k} r={sw * 0.06} fill="#ffffff" opacity={0.9} />)}
            <path d={`M ${sx + sw * 0.88},${sy + sh * 0.39} l ${-sw * 0.03},${-sw * 0.02} a ${sw * 0.015},${sw * 0.015} 0 0 1 ${sw * 0.03},${-sw * 0.01} a ${sw * 0.015},${sw * 0.015} 0 0 1 ${sw * 0.03},${sw * 0.01} Z`} fill="#ff5a6e" />
            <rect x={sx + sw * 0.06} y={sy + sh * 0.93} width={sw * 0.88} height={sh * 0.012} rx={sh * 0.006} fill="#ffffff" opacity={0.6} />
            <rect x={sx + sw * 0.06} y={sy + sh * 0.93} width={sw * 0.38} height={sh * 0.012} rx={sh * 0.006} fill="#ff5a6e" />
          </>
        )}
        {thing.show === "swipe" && (
          <g>
            {[0.18, 0.28].map((k) => (
              <path key={k} d={`M ${x - sw * 0.12},${sy + sh * (k + 0.06)} L ${x},${sy + sh * k} L ${x + sw * 0.12},${sy + sh * (k + 0.06)}`}
                fill="none" stroke="#ffffff" strokeWidth={sw * 0.05} strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </g>
        )}
      </g>
      {thing.show === "swipe" && (() => {
        const tip: Pt = [x + sw * 0.05, sy + sh * 0.5];
        const fist: Pt = [x + sw * 0.2, bottom + w * 0.1];
        const fw = w * 0.13;
        const finger = `M ${tip[0]},${tip[1]} L ${fist[0]},${fist[1]}`;
        return (
          <g>
            <path d={finger} stroke={INK} strokeWidth={fw + 10} strokeLinecap="round" />
            <path d={finger} stroke={BABY_SKIN} strokeWidth={fw} strokeLinecap="round" />
            <ellipse cx={fist[0] + fw * 0.4} cy={fist[1] + fw * 0.6} rx={fw * 1.5} ry={fw * 1.2} fill={BABY_SKIN} {...line} strokeWidth={5} />
            <path d={`M ${tip[0] - fw * 0.9},${tip[1] + fw * 0.6} l 0,${fw * 1.6} M ${tip[0] + fw * 0.9},${tip[1] + fw * 0.8} l 0,${fw * 1.4}`} stroke="#ffffff" strokeWidth={st * 1.4} strokeLinecap="round" opacity={0.8} />
          </g>
        );
      })()}
    </g>
  );
}

/** 地上洒的一摊水：扁扁的浅蓝水洼，边上溅着几个小水点，亮光一闪 */
function Puddle({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.16;
  const cy = bottom - h / 2;
  const sw = Math.max(4, w * 0.012);
  const d = `M ${x - w * 0.42},${cy} Q ${x - w * 0.46},${cy - h * 0.5} ${x - w * 0.2},${cy - h * 0.45} Q ${x - w * 0.05},${cy - h * 0.62} ${x + w * 0.12},${cy - h * 0.42}
    Q ${x + w * 0.38},${cy - h * 0.55} ${x + w * 0.4},${cy - h * 0.05} Q ${x + w * 0.44},${cy + h * 0.45} ${x + w * 0.1},${cy + h * 0.42}
    Q ${x - w * 0.1},${cy + h * 0.6} ${x - w * 0.3},${cy + h * 0.4} Q ${x - w * 0.44},${cy + h * 0.35} ${x - w * 0.42},${cy} Z`;
  return (
    <g>
      <path d={d} fill="#aee0ff" fillOpacity={0.85} stroke="#4aa3df" strokeWidth={sw} strokeLinejoin="round" />
      <ellipse cx={x - w * 0.12} cy={cy - h * 0.08} rx={w * 0.12} ry={h * 0.12} fill="#ffffff" opacity={0.8} />
      <ellipse cx={x + w * 0.16} cy={cy + h * 0.12} rx={w * 0.05} ry={h * 0.08} fill="#ffffff" opacity={0.6} />
      {[[0.5, -0.1, 0.035], [0.56, 0.25, 0.022], [-0.52, 0.15, 0.028]].map(([dx, dy, r]) => (
        <ellipse key={dx} cx={x + dx * w} cy={cy + dy * h} rx={r * w} ry={r * w * 0.5} fill="#aee0ff" stroke="#4aa3df" strokeWidth={sw * 0.8} />
      ))}
    </g>
  );
}

/** 两张白纸巾，一前一后错开，有点皱 */
function Tissues({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.8;
  const sw = Math.max(4, w * 0.03);
  const sheet = (cx: number, cy: number, a: number, shade: string) => {
    const s = w * 0.36;
    const d = `M ${cx - s},${cy - s * 0.9} Q ${cx},${cy - s * 1.05} ${cx + s},${cy - s * 0.85} Q ${cx + s * 1.08},${cy} ${cx + s * 0.92},${cy + s * 0.9}
      Q ${cx},${cy + s * 1.02} ${cx - s * 0.95},${cy + s * 0.88} Q ${cx - s * 1.06},${cy} ${cx - s},${cy - s * 0.9} Z`;
    return (
      <g transform={`rotate(${a} ${cx} ${cy})`}>
        <path d={d} fill={shade} {...line} strokeWidth={sw} />
        <path d={`M ${cx - s * 0.6},${cy - s * 0.2} q ${s * 0.3},${s * 0.2} ${s * 0.7},${s * 0.05}`} fill="none" stroke="#c9d6e2" strokeWidth={sw * 0.8} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g>
      {sheet(x - w * 0.1, bottom - h * 0.56, -14, "#eef3f8")}
      {sheet(x + w * 0.1, bottom - h * 0.44, 10, "#ffffff")}
    </g>
  );
}

/** 爸爸的一双棕皮鞋（侧面，鞋头朝右）：摆好了是并排一前一后；messy 一只鞋头朝左歪着、一只鞋头翘起来 */
function DadShoes({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const L = w * 0.82;
  const H = w * 0.36;
  const sw = Math.max(5, w * 0.02);
  const shoe = (x0: number, b: number, shade: boolean) => {
    const u = (k: number) => x0 + k * L;
    const v = (k: number) => b - k * H;
    const upper = `M ${u(0)},${v(0.12)} L ${u(0)},${v(0.7)} Q ${u(0)},${v(1)} ${u(0.12)},${v(1)} L ${u(0.4)},${v(0.92)}
      Q ${u(0.58)},${v(0.62)} ${u(0.8)},${v(0.52)} Q ${u(1)},${v(0.45)} ${u(1)},${v(0.25)} L ${u(1)},${v(0.12)} Z`;
    return (
      <g>
        <rect x={u(-0.01)} y={v(0.16)} width={L * 1.02} height={H * 0.16} rx={H * 0.07} fill="#3d2a1e" {...line} strokeWidth={sw} />
        <path d={upper} fill={shade ? "#5f4130" : "#7a5238"} {...line} strokeWidth={sw} />
        <ellipse cx={u(0.25)} cy={v(0.95)} rx={L * 0.14} ry={H * 0.07} fill="#3d2a1e" />
        <path d={`M ${u(0.44)},${v(0.86)} l ${L * 0.08},${H * 0.1} M ${u(0.5)},${v(0.76)} l ${L * 0.08},${H * 0.1}`} stroke="#f3e6d3" strokeWidth={sw * 0.8} strokeLinecap="round" />
        <path d={`M ${u(0.7)},${v(0.48)} q ${L * 0.1},${-H * 0.04} ${L * 0.18},${H * 0.06}`} fill="none" stroke="#ffffff" strokeWidth={sw * 0.7} strokeLinecap="round" opacity={0.35} />
      </g>
    );
  };
  if (thing.messy) {
    const ax = x - w * 1.05;
    const acx = ax + L / 2;
    const bx = x + w * 0.25;
    return (
      <g>
        <g transform={`rotate(-12 ${acx} ${bottom}) translate(${2 * acx},0) scale(-1,1)`}>{shoe(ax, bottom, false)}</g>
        <g transform={`rotate(-24 ${bx} ${bottom})`}>{shoe(bx, bottom, false)}</g>
      </g>
    );
  }
  return (
    <g>
      {shoe(x - w / 2 + w * 0.18, bottom - w * 0.05, true)}
      {shoe(x - w / 2, bottom, false)}
    </g>
  );
}

/** 一只小蓝袜子，侧面、袜头朝右，袜跟和袜头颜色深一点，歪着放 */
function LoneSock({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.9;
  const top = bottom - h;
  const L = x - w * 0.42;
  const tubeR = L + w * 0.4;
  const R = x + w * 0.5;
  const foot = w * 0.38;
  const r = foot / 2;
  const sw = Math.max(5, w * 0.025);
  const id = `sock-${Math.round(x)}-${Math.round(bottom)}-${Math.round(w)}`;
  const d = `M ${L},${top} L ${tubeR},${top} L ${tubeR},${bottom - foot} L ${R - r},${bottom - foot}
    Q ${R},${bottom - foot} ${R},${bottom - r} Q ${R},${bottom} ${R - r},${bottom} L ${L + r},${bottom} Q ${L},${bottom} ${L},${bottom - r} Z`;
  return (
    <g transform={`rotate(-12 ${x} ${bottom - h / 2})`}>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={SOCK.cloth} />
      <g clipPath={`url(#${id})`} fill={SOCK.patch}>
        <circle cx={L + r * 0.4} cy={bottom - r * 0.4} r={r * 1.1} />
        <rect x={R - r * 1.2} y={bottom - foot} width={r * 1.2} height={foot} />
        <rect x={L} y={top} width={tubeR - L} height={h * 0.16} fill={SOCK.cuff} />
      </g>
      {[0.3, 0.5, 0.7].map((k) => (
        <path key={k} d={`M ${L + (tubeR - L) * k},${top + h * 0.03} l 0,${h * 0.1}`} stroke={SOCK.patch} strokeWidth={sw * 0.6} strokeLinecap="round" opacity={0.5} />
      ))}
      <path d={d} fill="none" {...line} strokeWidth={sw} />
    </g>
  );
}

/** 小脚丫特写（脚尖朝右）：袜子套反了，深色的袜跟鼓在脚背上，脚后跟露在外面 */
function WrongSockFoot({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const skin = "#ffd9b8";
  const top = bottom - w * 0.7;
  const u = (k: number) => x + k * w;
  const v = (k: number) => bottom - k * w;
  const sw = Math.max(5, w * 0.014);
  const id = `sockfoot-${Math.round(x)}-${Math.round(bottom)}-${Math.round(w)}`;
  const foot = `M ${u(-0.32)},${top} L ${u(-0.32)},${v(0.3)} Q ${u(-0.45)},${v(0.28)} ${u(-0.45)},${v(0.12)} Q ${u(-0.45)},${bottom} ${u(-0.3)},${bottom}
    L ${u(0.38)},${bottom} Q ${u(0.5)},${bottom} ${u(0.5)},${v(0.12)} Q ${u(0.5)},${v(0.22)} ${u(0.36)},${v(0.26)}
    L ${u(-0.02)},${v(0.34)} Q ${u(-0.06)},${v(0.38)} ${u(-0.06)},${top} Z`;
  // 袜口斜着卡在脚踝前面到脚心之间，后面整个脚后跟露在外面
  const rim = `M ${u(-0.06)},${v(0.42)} Q ${u(-0.2)},${v(0.3)} ${u(-0.24)},${bottom}`;
  return (
    <g>
      <clipPath id={id}><path d={foot} /></clipPath>
      <path d={foot} fill={skin} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={u(-0.36)} cy={v(0.1)} rx={w * 0.07} ry={w * 0.05} fill="#ff9e9e" opacity={0.45} />
        <path d={`${rim} L ${u(0.6)},${bottom} L ${u(0.6)},${v(0.42)} Z`} fill={SOCK.cloth} />
        <rect x={u(0.36)} y={top} width={w * 0.2} height={w * 0.7} fill={SOCK.patch} />
        {[0.24, 0.15, 0.06].map((k) => (
          <path key={k} d={`M ${u(0.04)},${v(k + 0.02)} q ${w * 0.08},${-w * 0.02} ${w * 0.16},0`} fill="none" stroke={SOCK.patch} strokeWidth={sw * 0.6} strokeLinecap="round" opacity={0.5} />
        ))}
      </g>
      <path d={foot} fill="none" {...line} strokeWidth={sw} />
      <path d={rim} fill="none" stroke={SOCK.cuff} strokeWidth={w * 0.03} strokeLinecap="round" />
      <path d={rim} fill="none" {...line} strokeWidth={sw * 0.7} />
      <path d={`M ${u(0.02)},${v(0.31)} Q ${u(0.04)},${v(0.46)} ${u(0.16)},${v(0.44)} Q ${u(0.28)},${v(0.42)} ${u(0.26)},${v(0.27)}`}
        fill={SOCK.patch} {...line} strokeWidth={sw} />
    </g>
  );
}

/** 药盒：正面贴着白标签写药名，带个小绿十字；颜色跟着药名变 */
function MedicineBox({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const label = thing.label ?? "";
  const colors = ["#8fc1ff", "#ffb3a7", "#9fe0b8", "#ffd166", "#d7b8ff"];
  const color = colors[[...label].reduce((s, c) => s + (c.codePointAt(0) ?? 0), 0) % colors.length];
  const depth = w * 0.16;
  const fw = w - depth;
  const fh = w * 0.8 - depth;
  const L = x - w / 2;
  const T = bottom - fh;
  const font = Math.min(fh * 0.26, (fw * 0.8) / Math.max(1, [...label].length));
  return (
    <g strokeLinejoin="round">
      <path d={`M ${L},${T} l ${depth},${-depth} h ${fw} l ${-depth},${depth} Z`} fill="#ffffff" {...line} strokeWidth={5} />
      <path d={`M ${L + fw},${T} l ${depth},${-depth} v ${fh} l ${-depth},${depth} Z`} fill={color} {...line} strokeWidth={5} />
      <rect x={L} y={T} width={fw} height={fh} fill={color} {...line} strokeWidth={5} />
      <path d={`M ${L + fw},${T} l ${depth},${-depth} v ${fh} l ${-depth},${depth} Z`} fill={INK} opacity={0.12} />
      <rect x={L + fw * 0.08} y={T + fh * 0.38} width={fw * 0.84} height={fh * 0.4} rx={6} fill="#ffffff" stroke={INK} strokeWidth={3} />
      <text x={L + fw / 2} y={T + fh * 0.58} fontSize={font} textAnchor="middle" dominantBaseline="central" fill={INK} className="story-font">{label}</text>
      <path d={`M ${L + fw / 2 - fh * 0.08},${T + fh * 0.19} h ${fh * 0.16} M ${L + fw / 2},${T + fh * 0.11} v ${fh * 0.16}`} stroke="#3fb37f" strokeWidth={Math.max(5, fh * 0.06)} strokeLinecap="round" />
    </g>
  );
}

/** 理发的电推子，刀头朝左，往上斜一点 */
function Clipper({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.26;
  const cy = bottom - w * 0.2;
  const L = x - w * 0.46;
  const blade = w * 0.16;
  return (
    <g transform={`rotate(-14 ${x} ${cy})`}>
      <rect x={L + blade - 6} y={cy - h / 2} width={w * 0.92 - blade + 6} height={h} rx={h / 2} fill="#5b8def" {...line} strokeWidth={5} />
      <rect x={L + blade + w * 0.2} y={cy - h / 2 + 5} width={w * 0.3} height={h - 10} rx={(h - 10) / 2} fill="#86aaf5" />
      <circle cx={L + blade + w * 0.12} cy={cy} r={h * 0.16} fill="#ffd84d" stroke={INK} strokeWidth={3} />
      <rect x={L} y={cy - h * 0.62} width={blade} height={h * 1.24} rx={6} fill="#dfe5ec" {...line} strokeWidth={5} />
      <path d={[0.2, 0.4, 0.6, 0.8].map((f) => `M ${L},${cy - h * 0.62 + h * 1.24 * f} l ${blade * 0.45},0`).join(" ")} stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** 裹在襁褓里睡着的小宝宝，头朝左 */
function Baby({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.62;
  const cy = bottom - h / 2;
  const r = h * 0.4;
  const hx = x - w * 0.28;
  const hy = cy - h * 0.04;
  const wrap = "#cfe6ff";
  const eye = { fill: "none", stroke: INK, strokeWidth: 4, strokeLinecap: "round" as const };
  return (
    <g>
      <ellipse cx={x + w * 0.08} cy={cy} rx={w * 0.42} ry={h * 0.46} fill={wrap} {...line} strokeWidth={5} />
      <circle cx={hx} cy={hy} r={r * 1.28} fill={wrap} {...line} strokeWidth={5} />
      <path d={`M ${x - w * 0.05},${cy - h * 0.32} Q ${x + w * 0.15},${cy + h * 0.05} ${x + w * 0.42},${cy - h * 0.1}`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      <path d={`M ${x + w * 0.02},${cy + h * 0.38} Q ${x + w * 0.2},${cy + h * 0.1} ${x + w * 0.46},${cy + h * 0.12}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.3} />
      <circle cx={hx} cy={hy} r={r} fill="#ffd9b8" {...line} strokeWidth={4} />
      <path d={`M ${hx - r * 0.15},${hy - r * 0.95} q ${r * 0.25},${-r * 0.3} ${r * 0.35},${r * 0.05}`} fill="none" stroke="#3b2a20" strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${hx - r * 0.5},${hy - r * 0.05} q ${r * 0.16},${r * 0.14} ${r * 0.32},0 M ${hx + r * 0.18},${hy - r * 0.05} q ${r * 0.16},${r * 0.14} ${r * 0.32},0`} {...eye} />
      <path d={`M ${hx - r * 0.12},${hy + r * 0.38} q ${r * 0.12},${r * 0.12} ${r * 0.24},0`} {...eye} strokeWidth={3.5} />
      {[-1, 1].map((s) => <ellipse key={s} cx={hx + s * r * 0.55} cy={hy + r * 0.3} rx={r * 0.18} ry={r * 0.1} fill="#ff7b7b" opacity={0.45} />)}
    </g>
  );
}

/** 只穿纸尿裤、仰面躺着的宝宝，从上往下看，头朝左，两条小腿像青蛙一样弯着 */
function LyingBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const h = w * 0.5;
  const cy = bottom - h / 2;
  const skin = "#ffd9b8";
  const r = h * 0.4;
  const hx = x - w * 0.3;
  const limb = h * 0.17;
  const nx = x + w * 0.02;
  const diaperL = thing.diaper === "high" ? x - w * 0.06 : x + w * 0.07;
  const diaperR = x + w * 0.24;
  const dh = h * 0.34;
  const sausage = (d: string, key: string) => (
    <g key={key}>
      <path d={d} fill="none" stroke={INK} strokeWidth={limb + 10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={skin} strokeWidth={limb} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const eye = { fill: "none", stroke: INK, strokeWidth: Math.max(3, w * 0.008), strokeLinecap: "round" as const };
  return (
    <g>
      {[-1, 1].map((s) => sausage(`M ${x + w * 0.16},${cy + s * h * 0.16} L ${x + w * 0.3},${cy + s * h * 0.38} L ${x + w * 0.42},${cy + s * h * 0.24}`, `leg${s}`))}
      {[-1, 1].map((s) => sausage(`M ${x - w * 0.12},${cy + s * h * 0.26} L ${x - w * 0.16},${cy + s * h * 0.44} L ${x - w * 0.22},${cy + s * h * 0.36}`, `arm${s}`))}
      <ellipse cx={x} cy={cy} rx={w * 0.2} ry={h * 0.36} fill={skin} {...line} strokeWidth={5} />
      {thing.diaper !== "high" && <Navel x={nx} y={cy} r={w * 0.022} kind={thing.navel ?? "stump"} />}
      <g>
        <rect x={diaperL} y={cy - dh} width={diaperR - diaperL} height={dh * 2} rx={dh * 0.5}
          fill={thing.diaper === "airy" ? "#f2fbff" : "#ffffff"} {...line} strokeWidth={5} />
        {thing.diaper === "airy" && (
          <>
            <rect x={diaperL} y={cy - dh} width={w * 0.035} height={dh * 2} rx={w * 0.015} fill="#bfe6ff" {...line} strokeWidth={4} />
            {[-0.5, 0, 0.5].flatMap((fy) => [0.45, 0.7].map((fx) => (
              <circle key={`${fx}${fy}`} cx={diaperL + (diaperR - diaperL) * fx} cy={cy + dh * fy} r={w * 0.009} fill="#9fd3ff" />
            )))}
          </>
        )}
        {thing.diaper !== "airy" && <path d={`M ${diaperL + w * 0.03},${cy - dh * 0.55} q ${w * 0.03},${dh * 0.55} 0,${dh * 1.1}`} fill="none" stroke="#d6e4f0" strokeWidth={5} strokeLinecap="round" />}
      </g>
      <circle cx={hx} cy={cy} r={r} fill={skin} {...line} strokeWidth={5} />
      <path d={`M ${hx - r * 0.75},${cy - r * 0.2} q ${-r * 0.3},${r * 0.2} 0,${r * 0.4}`} fill="none" stroke="#3b2a20" strokeWidth={Math.max(4, w * 0.01)} strokeLinecap="round" />
      <path d={`M ${hx - r * 0.1},${cy - r * 0.55} q ${-r * 0.14},${r * 0.16} 0,${r * 0.32} M ${hx - r * 0.1},${cy + r * 0.23} q ${-r * 0.14},${r * 0.16} 0,${r * 0.32}`} {...eye} />
      <path d={`M ${hx + r * 0.4},${cy - r * 0.12} q ${r * 0.12},${r * 0.12} 0,${r * 0.24}`} {...eye} />
      {[-1, 1].map((s) => <ellipse key={s} cx={hx + r * 0.25} cy={cy + s * r * 0.62} rx={r * 0.1} ry={r * 0.17} fill="#ff7b7b" opacity={0.45} />)}
    </g>
  );
}

/** 侧面：穿连体衣的宝宝仰面躺在爬行垫上，头朝左，两条小腿举起来蹬，脚丫上可以顶个小球 */
function KickingBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const skin = "#ffd9b8";
  const romper = "#ffe08a";
  const matH = w * 0.04;
  const top = bottom - matH;
  const r = w * 0.12;
  const hx = x - w * 0.3;
  const hy = top - r;
  const cy = top - w * 0.075;
  const limb = w * 0.05;
  const turn = thing.kick === "left" ? -1 : thing.kick === "right" ? 1 : 0;
  const grab = thing.kick === "grab";
  const toes = thing.kick === "toes";
  const hip: Pt = [x + w * 0.05, cy];
  const kneeUp: Pt = [x + w * 0.17, cy - w * 0.17];
  const footUp: Pt = [x + w * 0.11 + turn * w * 0.05, cy - w * 0.31];
  const knee: Pt = grab ? [x + w * 0.15, cy - w * 0.2] : toes ? [x - w * 0.04, cy - w * 0.25] : kneeUp;
  const foot: Pt = grab ? [x + w * 0.01, cy - w * 0.27] : toes ? [hx + r * 0.95, hy - r * 0.3] : footUp;
  const shoulder: Pt = [x - w * 0.14, cy - w * 0.04];
  const hands: Pt[] = grab
    ? [[foot[0] - w * 0.035, foot[1] + w * 0.01]]
    : toes ? [[(knee[0] + foot[0]) / 2 + w * 0.02, (knee[1] + foot[1]) / 2 + w * 0.01]] : [[x - w * 0.1, cy - w * 0.16]];
  const ballR = w * 0.075;
  const sausage = (d: string, color: string, key: string) => (
    <g key={key}>
      <path d={d} fill="none" stroke={INK} strokeWidth={limb + 10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={limb} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const leg = (k: Pt, f: Pt, tilt: number, key: string) => (
    <g key={key}>
      {sausage(`M ${hip[0]},${hip[1]} L ${k[0]},${k[1]} L ${f[0]},${f[1]}`, romper, `${key}l`)}
      <ellipse cx={f[0]} cy={f[1] - limb * 0.35} rx={limb * 0.95} ry={limb * 0.6} fill={skin} transform={`rotate(${tilt} ${f[0]} ${f[1]})`} {...line} strokeWidth={5} />
    </g>
  );
  const far = (p: Pt): Pt => [p[0] + w * 0.035, p[1] + w * 0.014];
  // 啃脚丫时只有近处这条腿凑到嘴边，远处那条照常举着
  const farLeg = toes ? leg(far(kneeUp), far(footUp), 0, "far") : leg(far(knee), far(foot), turn * 14, "far");
  const nearLeg = leg(knee, foot, toes ? -50 : turn * 14, "near");
  const arms = hands.map((h, i) => (
    <g key={`arm${i}`}>
      {sausage(`M ${shoulder[0]},${shoulder[1]} L ${h[0]},${h[1]}`, romper, `a${i}`)}
      <circle cx={h[0]} cy={h[1]} r={limb * 0.7} fill={skin} {...line} strokeWidth={5} />
    </g>
  ));
  const eye = { fill: "none", stroke: INK, strokeWidth: Math.max(3, w * 0.008), strokeLinecap: "round" as const };
  return (
    <g>
      <rect x={x - w * 0.5} y={top} width={w} height={matH} rx={matH / 2} fill="#9fd8c4" {...line} strokeWidth={5} />
      {[0.2, 0.4, 0.6, 0.8].map((f) => <rect key={f} x={x - w * 0.5 + w * f - w * 0.04} y={top + 3} width={w * 0.08} height={matH - 6} fill={f === 0.4 || f === 0.8 ? "#ffc4d6" : "#fff2b8"} />)}
      {farLeg}
      <ellipse cx={x - w * 0.07} cy={cy} rx={w * 0.17} ry={w * 0.075} fill={romper} {...line} strokeWidth={5} />
      {!grab && !toes && arms}
      {!toes && nearLeg}
      {grab && arms}
      <circle cx={hx} cy={hy} r={r} fill={skin} {...line} strokeWidth={5} />
      <path d={`M ${hx - r * 0.2},${hy - r * 0.98} q ${r * 0.2},${-r * 0.3} ${r * 0.4},${-r * 0.05}`} fill="none" stroke="#3b2a20" strokeWidth={Math.max(4, w * 0.01)} strokeLinecap="round" />
      <path d={`M ${hx + r * 0.1},${hy - r * 0.45} q ${r * 0.14},${-r * 0.16} ${r * 0.28},0`} {...eye} />
      {thing.giggle && !toes
        ? <path d={`M ${hx + r * 0.45},${hy - r * 0.12} q ${r * 0.28},${r * 0.05} ${r * 0.5},${-r * 0.06} q ${-r * 0.05},${r * 0.45} ${-r * 0.3},${r * 0.42} q ${-r * 0.2},${-r * 0.06} ${-r * 0.2},${-r * 0.36} Z`} fill="#e8505b" stroke={INK} strokeWidth={Math.max(3, w * 0.007)} strokeLinejoin="round" />
        : <path d={`M ${hx + r * 0.5},${hy - r * 0.05} q ${r * 0.2},${r * 0.25} ${r * 0.42},${-r * 0.02}`} {...eye} />}
      <ellipse cx={hx + r * 0.2} cy={hy + r * 0.05} rx={r * 0.17} ry={r * 0.11} fill="#ff7b7b" opacity={0.45} />
      {toes && nearLeg}
      {toes && arms}
      {thing.ball && (
        <g>
          <Ball cx={foot[0] + w * 0.018} cy={foot[1] - limb * 0.9 - ballR} r={ballR} spin={turn * 35} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${foot[0] + w * 0.018 + s * ballR * 1.35},${foot[1] - limb * 0.9 - ballR * 1.6} q ${s * ballR * 0.5},${ballR * 0.6} 0,${ballR * 1.2}`}
              fill="none" stroke={INK} strokeWidth={Math.max(3, w * 0.007)} strokeLinecap="round" opacity={0.55} />
          ))}
        </g>
      )}
    </g>
  );
}

const BABY_SKIN = "#ffd9b8";
const ROMPER = "#ffe08a";

function babyLimb(d: string, limb: number, color: string) {
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={limb + 10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={limb} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** 侧脸朝右的宝宝头：笑眯眯，或者哇哇大哭；头发可以毛茸茸、可以是小光头，还能戴生日帽 */
function BabyHead({ cx, cy, r, w, thing }: { cx: number; cy: number; r: number; w: number; thing: Thing }) {
  const { cry, hair } = thing;
  const stroke = Math.max(3, w * 0.008);
  const eye = { fill: "none", stroke: INK, strokeWidth: stroke, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  // 毛茸茸的头发从后脑勺（左下）盖过头顶，到额头（右上）为止
  const back: Pt = [cx - r * 0.985, cy + r * 0.17];
  const brow: Pt = [cx + r * 0.57, cy - r * 0.82];
  const tufts = [150, 120, 90].map((deg) => {
    const a = (deg * Math.PI) / 180;
    return `M ${cx + Math.cos(a) * r * 0.98},${cy - Math.sin(a) * r * 0.98} l ${Math.cos(a - 0.5) * r * 0.16},${-Math.sin(a - 0.5) * r * 0.16}`;
  }).join(" ");
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={BABY_SKIN} {...line} strokeWidth={5} />
      {hair === "fuzz" && (
        <g>
          <path d={`M ${back[0]},${back[1]} A ${r} ${r} 0 0 1 ${brow[0]},${brow[1]} Q ${cx - r * 0.1},${cy - r * 0.42} ${back[0]},${back[1]} Z`} fill="#6b4a33" {...line} strokeWidth={5} />
          <path d={tufts} fill="none" stroke="#6b4a33" strokeWidth={stroke * 1.6} strokeLinecap="round" />
        </g>
      )}
      {hair === "bald" && (
        <g fill="#ffffff">
          <ellipse cx={cx - r * 0.3} cy={cy - r * 0.62} rx={r * 0.26} ry={r * 0.11} transform={`rotate(-28 ${cx - r * 0.3} ${cy - r * 0.62})`} opacity={0.9} />
          <circle cx={cx + r * 0.02} cy={cy - r * 0.8} r={r * 0.06} opacity={0.9} />
        </g>
      )}
      {!hair && <path d={`M ${cx - r * 0.25},${cy - r * 0.98} q ${r * 0.2},${-r * 0.3} ${r * 0.4},${-r * 0.05}`} fill="none" stroke="#3b2a20" strokeWidth={Math.max(4, w * 0.01)} strokeLinecap="round" />}
      <path d={`M ${cx - r * 0.75},${cy + r * 0.05} q ${-r * 0.22},${-r * 0.02} ${-r * 0.2},${r * 0.25}`} fill="none" stroke={INK} strokeWidth={stroke} strokeLinecap="round" opacity={0.6} />
      {cry ? (
        <>
          <path d={`M ${cx + r * 0.25},${cy - r * 0.32} l ${r * 0.22},${r * 0.1} l ${-r * 0.22},${r * 0.1}`} {...eye} />
          <path d={`M ${cx + r * 0.42},${cy - r * 0.05} q ${-r * 0.1},${r * 0.35} ${-r * 0.02},${r * 0.55}`} fill="none" stroke="#7cc4ff" strokeWidth={stroke * 2.2} strokeLinecap="round" />
          <ellipse cx={cx + r * 0.66} cy={cy + r * 0.38} rx={r * 0.2} ry={r * 0.25} fill="#e8505b" stroke={INK} strokeWidth={stroke} />
        </>
      ) : thing.sick ? (
        <>
          <path d={`M ${cx + r * 0.22},${cy - r * 0.3} l ${r * 0.32},${r * 0.06}`} {...eye} />
          <path d={`M ${cx + r * 0.26},${cy - r * 0.26} q ${r * 0.12},${r * 0.14} ${r * 0.24},${r * 0.04}`} {...eye} />
          <ellipse cx={cx + r * 0.68} cy={cy + r * 0.4} rx={r * 0.1} ry={r * 0.12} fill="#e8505b" stroke={INK} strokeWidth={stroke} />
        </>
      ) : (
        <>
          <path d={`M ${cx + r * 0.25},${cy - r * 0.2} q ${r * 0.14},${-r * 0.16} ${r * 0.28},0`} {...eye} />
          {thing.blow ? (
            <>
              <ellipse cx={cx + r * 0.86} cy={cy + r * 0.32} rx={r * 0.1} ry={r * 0.12} fill="#e8505b" stroke={INK} strokeWidth={stroke} />
              {[-0.22, 0.06, 0.34].map((dy) => (
                <path key={dy} d={`M ${cx + r * 1.12},${cy + r * (0.32 + dy)} l ${r * (dy === 0.06 ? 0.55 : 0.4)},${r * dy * 0.4}`} fill="none" stroke="#7cc4ff" strokeWidth={stroke * 1.4} strokeLinecap="round" />
              ))}
            </>
          ) : thing.giggle
            ? <path d={`M ${cx + r * 0.48},${cy + r * 0.28} q ${r * 0.24},${r * 0.06} ${r * 0.44},${-r * 0.04} q ${-r * 0.04},${r * 0.38} ${-r * 0.24},${r * 0.36} q ${-r * 0.18},${-r * 0.04} ${-r * 0.2},${-r * 0.32} Z`} fill="#e8505b" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />
            : <path d={`M ${cx + r * 0.55},${cy + r * 0.35} q ${r * 0.14},${r * 0.12} ${r * 0.3},${-r * 0.04}`} {...eye} />}
        </>
      )}
      {thing.sick
        ? <ellipse cx={cx + r * 0.18} cy={cy + r * 0.18} rx={r * 0.3} ry={r * 0.18} fill="#ff5a5a" opacity={0.55} />
        : <ellipse cx={cx + r * 0.2} cy={cy + r * 0.2} rx={r * 0.17} ry={r * 0.11} fill="#ff7b7b" opacity={0.45} />}
      {thing.patch && (
        <rect x={cx + r * 0.1} y={cy - r * 0.78} width={r * 0.62} height={r * 0.36} rx={r * 0.1} fill="#bfe6ff" stroke={INK} strokeWidth={stroke}
          transform={`rotate(38 ${cx + r * 0.41} ${cy - r * 0.6})`} />
      )}
      {thing.hat === "party" && <PartyHat x={cx - r * 0.05} y={cy - r * 0.8} w={r * 1.05} h={r * 1.35} tilt={r * 0.3} color={PARTY_HAT} line={stroke * 1.4} />}
      {thing.hat === "big" && <PartyHat x={cx - r * 0.05} y={cy - r * 0.75} w={r * 1.4} h={r * 2.2} tilt={r * 0.45} color="#7fc8ff" line={stroke * 1.5} />}
      {thing.specs && (
        <g stroke={INK} strokeWidth={stroke * 1.9} strokeLinecap="round">
          <path d={`M ${cx + r * 0.02},${cy - r * 0.18} L ${cx - r * 0.66},${cy - r * 0.1}`} fill="none" />
          <path d={`M ${cx + r * 0.8},${cy - r * 0.2} L ${cx + r * 0.98},${cy - r * 0.22}`} fill="none" />
          <ellipse cx={cx + r * 1.08} cy={cy - r * 0.18} rx={r * 0.12} ry={r * 0.38} fill="#dff1ff" fillOpacity={0.45} />
          <circle cx={cx + r * 0.41} cy={cy - r * 0.18} r={r * 0.4} fill="#dff1ff" fillOpacity={0.45} />
          <path d={`M ${cx + r * 0.2},${cy - r * 0.36} q ${r * 0.1},${-r * 0.1} ${r * 0.22},${-r * 0.1}`} fill="none" stroke="#ffffff" strokeWidth={stroke * 1.2} />
        </g>
      )}
      {thing.hat === "grad" && (
        <g stroke={INK} strokeWidth={stroke * 1.4} strokeLinejoin="round">
          <path d={`M ${cx - r * 0.8},${cy - r * 0.55} Q ${cx},${cy - r * 0.72} ${cx + r * 0.8},${cy - r * 0.55} L ${cx + r * 0.72},${cy - r * 0.95} L ${cx - r * 0.72},${cy - r * 0.95} Z`} fill="#34495e" />
          <path d={`M ${cx - r * 1.2},${cy - r * 1.0} L ${cx},${cy - r * 1.28} L ${cx + r * 1.2},${cy - r * 1.0} L ${cx},${cy - r * 0.74} Z`} fill="#34495e" />
          <path d={`M ${cx},${cy - r * 1.01} L ${cx + r * 0.95},${cy - r * 0.86} L ${cx + r * 0.95},${cy - r * 0.45}`} fill="none" stroke="#ffd166" strokeWidth={stroke * 1.3} strokeLinecap="round" />
          <rect x={cx + r * 0.87} y={cy - r * 0.5} width={r * 0.16} height={r * 0.24} rx={r * 0.05} fill="#ffd166" strokeWidth={stroke} />
          <circle cx={cx} cy={cy - r * 1.01} r={r * 0.08} fill="#ffd166" strokeWidth={stroke} />
        </g>
      )}
    </g>
  );
}

/** 坐着的宝宝（侧面，脸朝右），两腿往前伸；哭的时候一只手捂着头 */
function SittingBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  if (thing.tub) return <TubBaby x={x} bottom={bottom} w={w} thing={thing} />;
  if (thing.ride) return <RideBaby x={x} bottom={bottom} w={w} thing={thing} />;
  const limb = w * 0.05;
  const r = w * 0.12;
  const hip: Pt = [x, bottom - limb * 0.6];
  const hx = x + w * 0.01;
  const hy = bottom - w * 0.42;
  const shoulder: Pt = [x + w * 0.01, bottom - w * 0.25];
  const onHead = thing.cry && !thing.hand;
  const hand: Pt = onHead ? [hx - r * 0.35, hy - r * 0.92]
    : thing.splash ? [x + w * 0.2, bottom - w * 0.3]
    : thing.hand ? [x + w * 0.18, bottom - w * 0.22] : [x + w * 0.13, bottom - w * 0.13];
  const romper = thing.color ?? ROMPER;
  const fist = <BabyHand at={hand} r={limb * 0.7} kind={thing.hand} />;
  return (
    <g>
      {babyLimb(`M ${hip[0]},${hip[1]} L ${x + w * 0.12},${bottom - limb * 0.9} L ${x + w * 0.22},${bottom - limb * 0.6}`, limb, romper)}
      <ellipse cx={x + w * 0.235} cy={bottom - limb * 0.9} rx={limb * 0.6} ry={limb * 0.9} fill={BABY_SKIN} {...line} strokeWidth={5} />
      <ellipse cx={x - w * 0.01} cy={bottom - w * 0.15} rx={w * 0.1} ry={w * 0.14} fill={romper} {...line} strokeWidth={5} />
      {!onHead && babyLimb(`M ${shoulder[0]},${shoulder[1]} L ${hand[0]},${hand[1]}`, limb, romper)}
      {!onHead && fist}
      {onHead && babyLimb(`M ${shoulder[0]},${shoulder[1]} L ${hx - r * 1.05},${hy + r * 0.2} L ${hand[0]},${hand[1]}`, limb, romper)}
      <BabyHead cx={hx} cy={hy} r={r} w={w} thing={thing} />
      {onHead && fist}
    </g>
  );
}

/** 宝宝的小拳头：烫着了是红红的一团（不画伤口），包扎好是一团白纱布 */
function BabyHand({ at, r, kind }: { at: Pt; r: number; kind?: Thing["hand"] }) {
  if (kind === "bandage") {
    return (
      <g>
        <circle cx={at[0]} cy={at[1]} r={r * 1.35} fill="#ffffff" {...line} strokeWidth={5} />
        <path d={`M ${at[0] - r * 1.1},${at[1] - r * 0.5} q ${r * 1.1},${r * 0.35} ${r * 2.2},0 M ${at[0] - r * 1.2},${at[1] + r * 0.25} q ${r * 1.2},${r * 0.35} ${r * 2.4},0`}
          fill="none" stroke="#c9d6e0" strokeWidth={Math.max(3, r * 0.18)} strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle cx={at[0]} cy={at[1]} r={r} fill={BABY_SKIN} {...line} strokeWidth={5} />
      {kind === "red" && <circle cx={at[0]} cy={at[1]} r={r * 0.72} fill="#ff6b6b" opacity={0.55} />}
    </g>
  );
}

/** 站着的宝宝（侧面，脸朝右），两只小手一前一后张开保持平衡 */
function StandingBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const limb = w * 0.05;
  const leg0 = w * 0.065;
  const r = w * 0.12;
  const romper = thing.color ?? ROMPER;
  const hip: Pt = [x, bottom - w * 0.15];
  const shoulder: Pt = [x + w * 0.01, bottom - w * 0.36];
  const leg = (dx: number) => (
    <g>
      {babyLimb(`M ${hip[0] + dx * 0.4},${hip[1]} L ${x + dx},${bottom - leg0 * 0.9}`, leg0, romper)}
      <ellipse cx={x + dx + leg0 * 0.4} cy={bottom - leg0 * 0.5} rx={leg0 * 0.9} ry={leg0 * 0.5} fill={BABY_SKIN} {...line} strokeWidth={5} />
    </g>
  );
  const arm = (to: Pt) => (
    <g>
      {babyLimb(`M ${shoulder[0]},${shoulder[1]} L ${to[0]},${to[1]}`, limb, romper)}
      <circle cx={to[0]} cy={to[1]} r={limb * 0.7} fill={BABY_SKIN} {...line} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {leg(-w * 0.045)}
      {arm(thing.reach ? [x + w * 0.14, bottom - w * 0.66] : [x - w * 0.2, bottom - w * 0.45])}
      <ellipse cx={x - w * 0.01} cy={bottom - w * 0.27} rx={w * 0.11} ry={w * 0.14} fill={romper} {...line} strokeWidth={5} />
      {leg(w * 0.045)}
      {arm(thing.reach ? [x + w * 0.24, bottom - w * 0.6] : [x + w * 0.21, bottom - w * 0.42])}
      <BabyHead cx={x + w * 0.01} cy={bottom - w * 0.52} r={r} w={w} thing={thing} />
    </g>
  );
}

const WOOD = "#e0a86a";

/** 拱形大木板（平衡板）：rock 弧面朝下能摇，arch 弧面朝上像拱桥，slide 一头立起来当滑梯；rider 是板上的宝宝 */
function Board({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const shape = thing.shape ?? "rock";
  const half = w / 2;
  const t = w * 0.08;
  const sag = w * 0.16;
  const rise = w * 0.32;
  // 板底面的弧线：u 从 -1（左头）到 1（右头）；rock / slide 中间着地，arch 两头着地
  const under = (u: number) => (shape === "arch" ? -rise * (1 - u * u) : -sag * u * u);
  const slope = (u: number) => (shape === "arch" ? (2 * rise * u) / half : (-2 * sag * u) / half);
  const us = Array.from({ length: 25 }, (_, i) => -1 + i / 12);
  const top = us.map((u) => `${u * half},${under(u) - t}`);
  const base = [...us].reverse().map((u) => `${u * half},${under(u)}`);
  const spine = us.map((u) => `${u * half},${under(u) - t * 0.5}`).join(" ");
  const place = shape === "slide"
    ? `translate(${x + w * 0.4},${bottom}) rotate(30) translate(${-half},${sag})`
    : shape === "rock" ? `translate(${x},${bottom}) rotate(${thing.tilt ?? 0})` : `translate(${x},${bottom})`;
  const u = Math.max(-1, Math.min(1, thing.spot ?? 0));
  const angle = (Math.atan(slope(u)) * 180) / Math.PI + (thing.lean ?? 0);
  return (
    <g transform={place}>
      <polygon points={[...top, ...base].join(" ")} fill={WOOD} {...line} strokeWidth={5} />
      <polyline points={spine} fill="none" stroke="#f3c993" strokeWidth={Math.max(3, t * 0.18)} strokeLinecap="round" />
      {[-0.55, 0, 0.55].map((k) => (
        <circle key={k} cx={k * half} cy={under(k) - t * 0.5} r={t * 0.16} fill="#b97f45" />
      ))}
      {thing.rider && (
        <g transform={`translate(${u * half},${under(u) - t}) rotate(${angle})`}>
          <ThingView x={0} bottom={0} w={w * BOARD_RIDER} thing={thing.rider} />
        </g>
      )}
    </g>
  );
}

/**
 * 农用三轮车（侧面，车头朝右）：前面一个轮子、车把和红车头，后面一个蓝车斗。
 * 大人开车时站位在车座正上方、pose: "sit"，三轮车写 front: true 挡住小凳子和腿；rider 是坐在大人前面扶车把的宝宝
 */
function Trike({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const wr = w * 0.09;
  const wy = bottom - wr;
  const bedTop = bottom - w * 0.36;
  const seatY = bottom - w * 0.27;
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={wy} r={wr} fill="#3b3b3b" {...line} strokeWidth={5} />
      <circle cx={cx} cy={wy} r={wr * 0.42} fill="#d9d9d9" {...line} strokeWidth={4} />
    </g>
  );
  const neck: Pt = [x + w * 0.32, bottom - w * 0.42];
  const grip: Pt = [x + w * 0.25, bottom - w * 0.47];
  return (
    <g>
      {thing.load === "grass" && (
        <g>
          <path d={`M ${x - w * 0.5},${bedTop + 4} Q ${x - w * 0.47},${bedTop - w * 0.2} ${x - w * 0.27},${bedTop - w * 0.22} Q ${x - w * 0.05},${bedTop - w * 0.2} ${x - w * 0.03},${bedTop + 4} Z`} fill="#a8c95a" {...line} strokeWidth={5} />
          {[-0.44, -0.36, -0.27, -0.18, -0.1].map((f) => (
            <path key={f} d={`M ${x + f * w},${bedTop - w * 0.02} q ${w * 0.02},${-w * 0.08} ${f < -0.27 ? -w * 0.03 : w * 0.03},${-w * 0.15}`} fill="none" stroke="#7a9a3a" strokeWidth={Math.max(3, w * 0.006)} strokeLinecap="round" />
          ))}
        </g>
      )}
      <rect x={x - w * 0.5} y={bedTop} width={w * 0.48} height={w * 0.19} rx={w * 0.01} fill="#4f86c6" {...line} strokeWidth={5} />
      <path d={`M ${x - w * 0.47},${bedTop + w * 0.07} H ${x - w * 0.05} M ${x - w * 0.47},${bedTop + w * 0.13} H ${x - w * 0.05}`} stroke="#ffffff" strokeWidth={Math.max(3, w * 0.008)} opacity={0.5} />
      <path d={`M ${x - w * 0.37},${wy} A ${wr * 1.3} ${wr * 1.3} 0 0 1 ${x - w * 0.15},${wy}`} fill="#4f86c6" {...line} strokeWidth={5} />
      {wheel(x - w * 0.26)}
      <rect x={x} y={bottom - w * 0.17} width={w * 0.17} height={w * 0.08} rx={w * 0.015} fill="#5a5a5a" {...line} strokeWidth={4} />
      <path d={`M ${x - w * 0.02},${bottom - w * 0.19} L ${x + w * 0.3},${bottom - w * 0.19}`} stroke={INK} strokeWidth={Math.max(8, w * 0.02)} strokeLinecap="round" />
      <path d={`M ${neck[0]},${neck[1]} L ${x + w * 0.4},${wy}`} stroke="#9a9a9a" strokeWidth={Math.max(8, w * 0.022)} strokeLinecap="round" />
      <path d={`M ${neck[0]},${neck[1]} L ${x + w * 0.4},${wy}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.6} />
      {wheel(x + w * 0.4)}
      <path d={`M ${x + w * 0.34},${wy - wr * 1.1} A ${wr * 1.2} ${wr * 1.2} 0 0 1 ${x + w * 0.47},${wy - wr * 0.2}`} fill="none" stroke="#e04f3f" strokeWidth={Math.max(8, w * 0.02)} strokeLinecap="round" />
      <path d={`M ${x + w * 0.2},${bottom - w * 0.19} L ${neck[0] - w * 0.02},${neck[1] + w * 0.01} L ${neck[0] + w * 0.05},${neck[1] + w * 0.03} L ${x + w * 0.33},${bottom - w * 0.19} Z`} fill="#e04f3f" {...line} strokeWidth={5} />
      <circle cx={neck[0] + w * 0.045} cy={neck[1] + w * 0.06} r={w * 0.025} fill="#ffe08a" {...line} strokeWidth={4} />
      <rect x={x - w * 0.01} y={seatY - w * 0.015} width={w * 0.2} height={w * 0.045} rx={w * 0.02} fill="#3b3b3b" {...line} strokeWidth={4} />
      <path d={`M ${x + w * 0.01},${seatY + w * 0.03} L ${x + w * 0.04},${bottom - w * 0.19} M ${x + w * 0.16},${seatY + w * 0.03} L ${x + w * 0.13},${bottom - w * 0.19}`} stroke={INK} strokeWidth={Math.max(6, w * 0.014)} strokeLinecap="round" />
      {thing.rider && <ThingView x={x + w * 0.14} bottom={seatY - w * 0.012} w={w * 0.42} thing={thing.rider} />}
      <path d={`M ${neck[0]},${neck[1]} L ${grip[0]},${grip[1]}`} stroke={INK} strokeWidth={Math.max(8, w * 0.018)} strokeLinecap="round" />
      <rect x={grip[0] - w * 0.03} y={grip[1] - w * 0.014} width={w * 0.05} height={w * 0.028} rx={w * 0.012} fill="#3b3b3b" {...line} strokeWidth={3} />
    </g>
  );
}

/** 一行代码：缩进几格，几段不同颜色的词 */
const CODE: readonly (readonly [number, readonly (readonly [number, string])[]])[] = [
  [0, [[0.16, "#c792ea"], [0.22, "#82aaff"], [0.08, "#ffcb6b"]]],
  [1, [[0.12, "#c792ea"], [0.18, "#f07178"], [0.26, "#c3e88d"]]],
  [2, [[0.2, "#82aaff"], [0.1, "#89ddff"], [0.16, "#ffcb6b"]]],
  [2, [[0.14, "#f07178"], [0.3, "#c3e88d"]]],
  [1, [[0.06, "#89ddff"]]],
  [1, [[0.18, "#c792ea"], [0.14, "#82aaff"], [0.1, "#f78c6c"]]],
  [2, [[0.24, "#c3e88d"], [0.12, "#ffcb6b"]]],
  [0, [[0.06, "#89ddff"]]],
];

const CUSHION = "#8fd3ff";

/** 餐椅垫子：好好的有小圆点；torn 扯开一道口子、露出白棉花；patched 口子上是姥爷缝的针脚 */
function CushionPad({ x0, x1, top, h, state, needle }: { x0: number; x1: number; top: number; h: number; state?: Thing["cushion"]; needle?: boolean }) {
  const w = x1 - x0;
  const mid = x0 + w * 0.55;
  const rip = `M ${mid - w * 0.14},${top + h * 0.15} l ${w * 0.07},${h * 0.3} l ${w * 0.05},${-h * 0.2} l ${w * 0.06},${h * 0.4}`;
  return (
    <g>
      <rect x={x0} y={top} width={w} height={h} rx={h * 0.45} fill={CUSHION} {...line} strokeWidth={5} />
      {[0.18, 0.38, 0.8].map((k) => <circle key={k} cx={x0 + w * k} cy={top + h * 0.5} r={h * 0.1} fill="#ffffff" opacity={0.8} />)}
      {state === "torn" && (
        <g>
          <path d={rip} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {[[-0.1, -0.1], [0.02, -0.25], [0.12, -0.05]].map(([dx, dy]) => (
            <circle key={dx} cx={mid + w * dx} cy={top + h * dy} r={h * 0.22} fill="#ffffff" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
      {state === "patched" && (
        <g stroke={INK} strokeWidth={3} strokeLinecap="round">
          <path d={rip} fill="none" opacity={0.6} />
          {[0, 1, 2, 3].map((i) => {
            const cx = mid - w * 0.1 + i * w * 0.055;
            return <path key={i} d={`M ${cx - w * 0.015},${top + h * 0.2} L ${cx + w * 0.015},${top + h * 0.8}`} />;
          })}
        </g>
      )}
      {state === "patched" && needle && (
        <g strokeLinecap="round">
          <path d={`M ${mid + w * 0.12},${top + h * 0.3} q ${w * 0.12},${-h * 1.6} ${w * 0.3},${-h * 0.9}`} fill="none" stroke="#e85d4a" strokeWidth={3} />
          <path d={`M ${mid + w * 0.12},${top + h * 0.3} l ${w * 0.08},${-h * 0.9}`} stroke={INK} strokeWidth={9} />
          <path d={`M ${mid + w * 0.12},${top + h * 0.3} l ${w * 0.08},${-h * 0.9}`} stroke="#dfe5ec" strokeWidth={4} />
        </g>
      )}
    </g>
  );
}

/**
 * 宝宝的木头高脚餐椅（侧面，朝右）：靠背、座板、前面一块小餐盘、脚踏横杆。
 * strap 保护带（torn 扯断了两头耷拉着）；cushion 垫子（torn / patched / gone）；nails 钉子震出来、椅子直晃；rope 爸爸用绳子绑的；rider 坐在上面的宝宝
 */
function HighChairThing({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const wood = "#f4b26a";
  const t = w * 0.06;
  const seatY = bottom - w * 0.62;
  const xb = x - w * 0.3;
  const xf = x + w * 0.22;
  const backTop: Pt = [xb - w * 0.06, seatY - w * 0.6];
  const bar = (d: string, width: number, key: string, shade = false) => (
    <g key={key}>
      <path d={d} fill="none" stroke={INK} strokeWidth={width + 10} strokeLinecap="round" />
      <path d={d} fill="none" stroke={wood} strokeWidth={width} strokeLinecap="round" />
      {shade && <path d={d} fill="none" stroke="#000" strokeOpacity={0.18} strokeWidth={width} strokeLinecap="round" />}
    </g>
  );
  const pad = thing.cushion !== "gone";
  const padH = w * 0.07;
  const seatTop = seatY - t * 0.5 - (pad ? padH : 0);
  const hip = xb + w * 0.13;
  const joints: Pt[] = [[xb + w * 0.02, seatY], [xf, seatY], [xb - w * 0.02, seatY - w * 0.28]];
  const rope = "#c8955a";
  return (
    <g strokeLinejoin="round">
      {bar(`M ${xb + w * 0.08},${seatY} L ${xb - w * 0.1},${bottom - 8} M ${xf - w * 0.04},${seatY} L ${xf + w * 0.14},${bottom - 8}`, t, "far", true)}
      {bar(`M ${xb - w * 0.13},${bottom - w * 0.22} L ${xf + w * 0.14},${bottom - w * 0.22}`, t * 0.8, "foot")}
      {bar(`M ${xb + w * 0.03},${seatY} L ${xb - w * 0.17},${bottom} M ${xf},${seatY} L ${xf + w * 0.2},${bottom}`, t, "near")}
      {bar(`M ${xb},${seatY} L ${backTop[0]},${backTop[1]}`, t * 1.6, "back")}
      <rect x={xb - t * 0.5} y={seatY - t * 0.5} width={xf - xb + t} height={t} rx={t * 0.4} fill={wood} {...line} strokeWidth={5} />
      {pad && (
        <g>
          <path d={`M ${xb + t},${seatY - padH} L ${backTop[0] + t * 1.1},${backTop[1] + w * 0.06}`} fill="none" stroke={INK} strokeWidth={padH + 10} strokeLinecap="round" />
          <path d={`M ${xb + t},${seatY - padH} L ${backTop[0] + t * 1.1},${backTop[1] + w * 0.06}`} fill="none" stroke={CUSHION} strokeWidth={padH} strokeLinecap="round" />
          <CushionPad x0={xb + t * 0.4} x1={xf} top={seatY - t * 0.5 - padH} h={padH} state={thing.cushion} />
        </g>
      )}
      {thing.strap === "torn" && (
        <g stroke="#e85d4a" strokeWidth={w * 0.03} strokeLinecap="round" fill="none">
          <path d={`M ${xb + w * 0.02},${seatY - w * 0.12} q ${w * 0.04},${w * 0.08} ${w * 0.01},${w * 0.17}`} />
          <path d={`M ${xf - w * 0.03},${seatY - t} q ${w * 0.04},${w * 0.08} ${w * 0.01},${w * 0.16}`} />
        </g>
      )}
      {thing.rider && <ThingView x={hip} bottom={seatTop} w={w * 0.85} thing={thing.rider} />}
      {thing.strap !== "torn" && (
        <g>
          <path d={`M ${xb + w * 0.01},${seatY - w * 0.13} Q ${hip + w * 0.04},${seatY - w * 0.04} ${xf - w * 0.04},${seatY - t}`} fill="none" stroke={INK} strokeWidth={w * 0.04 + 8} strokeLinecap="round" />
          <path d={`M ${xb + w * 0.01},${seatY - w * 0.13} Q ${hip + w * 0.04},${seatY - w * 0.04} ${xf - w * 0.04},${seatY - t}`} fill="none" stroke="#e85d4a" strokeWidth={w * 0.04} strokeLinecap="round" />
          <rect x={hip + w * 0.02} y={seatY - w * 0.09} width={w * 0.06} height={w * 0.045} rx={w * 0.01} fill="#dfe5ec" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {bar(`M ${x + w * 0.28},${seatY - w * 0.16} L ${xf + w * 0.02},${seatY}`, t * 0.8, "strut")}
      <rect x={x + w * 0.02} y={seatY - w * 0.2} width={w * 0.36} height={w * 0.05} rx={w * 0.02} fill="#fff3d6" {...line} strokeWidth={5} />
      {thing.nails && (
        <g>
          {joints.map(([jx, jy], i) => (
            <g key={i} transform={`rotate(${i === 1 ? 30 : -30} ${jx} ${jy})`}>
              <path d={`M ${jx},${jy} l 0,${-w * 0.07}`} stroke={INK} strokeWidth={w * 0.014 + 5} strokeLinecap="round" />
              <path d={`M ${jx},${jy} l 0,${-w * 0.07}`} stroke="#b8c0cc" strokeWidth={w * 0.014} strokeLinecap="round" />
              <rect x={jx - w * 0.022} y={jy - w * 0.08} width={w * 0.044} height={w * 0.016} rx={w * 0.006} fill="#b8c0cc" stroke={INK} strokeWidth={3} />
            </g>
          ))}
          {[xb - w * 0.24, xf + w * 0.27].map((lx, i) => (
            <path key={lx} d={`M ${lx},${bottom - w * 0.16} q ${(i ? 1 : -1) * w * 0.04},${w * 0.06} 0,${w * 0.12} M ${lx + (i ? 1 : -1) * w * 0.05},${bottom - w * 0.2} q ${(i ? 1 : -1) * w * 0.05},${w * 0.08} 0,${w * 0.16}`}
              fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
          ))}
        </g>
      )}
      {thing.rope && (
        <g>
          {joints.map(([jx, jy], i) => {
            const r = w * 0.045;
            const d = `M ${jx - r},${jy - r} L ${jx + r},${jy + r} M ${jx - r},${jy + r} L ${jx + r},${jy - r} M ${jx - r * 1.1},${jy} L ${jx + r * 1.1},${jy}`;
            return (
              <g key={i}>
                <path d={d} stroke={INK} strokeWidth={w * 0.022 + 6} strokeLinecap="round" />
                <path d={d} stroke={rope} strokeWidth={w * 0.022} strokeLinecap="round" />
              </g>
            );
          })}
          <path d={`M ${xf + w * 0.03},${seatY + w * 0.02} q ${w * 0.05},${w * 0.06} ${w * 0.02},${w * 0.14}`} fill="none" stroke={INK} strokeWidth={w * 0.02 + 6} strokeLinecap="round" />
          <path d={`M ${xf + w * 0.03},${seatY + w * 0.02} q ${w * 0.05},${w * 0.06} ${w * 0.02},${w * 0.14}`} fill="none" stroke={rope} strokeWidth={w * 0.02} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

/** 小孩玩的圆蹦床（侧面稍微俯看）：蓝色软包边，黑色弹力网，几条弯腿。站上去的人 lift 写 size 的 0.2 */
function Trampoline({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const cy = bottom - w * 0.2;
  const legs = [-0.4, -0.14, 0.14, 0.4];
  return (
    <g>
      {legs.map((u) => (
        <path key={u} d={`M ${x + u * w},${cy + w * 0.05} q ${u * w * 0.12},${w * 0.08} ${u * w * 0.06},${bottom - cy - w * 0.05}`}
          fill="none" stroke={INK} strokeWidth={Math.max(12, w * 0.035)} strokeLinecap="round" />
      ))}
      {legs.map((u) => (
        <path key={`in${u}`} d={`M ${x + u * w},${cy + w * 0.05} q ${u * w * 0.12},${w * 0.08} ${u * w * 0.06},${bottom - cy - w * 0.05}`}
          fill="none" stroke="#9aa6b5" strokeWidth={Math.max(5, w * 0.02)} strokeLinecap="round" />
      ))}
      <ellipse cx={x} cy={cy + w * 0.04} rx={w / 2} ry={w * 0.1} fill="#3a86c8" {...line} strokeWidth={5} />
      <ellipse cx={x} cy={cy} rx={w / 2} ry={w * 0.1} fill="#5fb2ef" {...line} strokeWidth={5} />
      <ellipse cx={x} cy={cy} rx={w * 0.4} ry={w * 0.07} fill="#2f3542" {...line} strokeWidth={4} />
      <ellipse cx={x - w * 0.12} cy={cy - w * 0.02} rx={w * 0.12} ry={w * 0.015} fill="#ffffff" opacity={0.18} />
    </g>
  );
}

/** 学习机列表里每首歌后面的小图片 */
function SongIcon({ n, cx, cy, s }: { n: number; cx: number; cy: number; s: number }) {
  const st = { stroke: INK, strokeWidth: Math.max(2, s * 0.06), strokeLinejoin: "round" as const };
  switch (n % 6) {
    case 0: {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? s * 0.2 : s * 0.42;
        return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
      }).join(" ");
      return <polygon points={pts} fill="#ffd84d" {...st} />;
    }
    case 1:
      return (
        <g>
          <path d={`M ${cx + s * 0.1},${cy} l ${s * 0.3},${-s * 0.22} v ${s * 0.44} Z`} fill="#5fb2ef" {...st} />
          <ellipse cx={cx - s * 0.08} cy={cy} rx={s * 0.3} ry={s * 0.2} fill="#5fb2ef" {...st} />
          <circle cx={cx - s * 0.2} cy={cy - s * 0.04} r={s * 0.04} fill={INK} />
        </g>
      );
    case 2:
      return (
        <g>
          <circle cx={cx} cy={cy + s * 0.05} r={s * 0.32} fill="#ff6b5b" {...st} />
          <path d={`M ${cx},${cy - s * 0.25} q ${s * 0.18},${-s * 0.18} ${s * 0.3},${-s * 0.1} q ${-s * 0.1},${s * 0.14} ${-s * 0.3},${s * 0.1} Z`} fill="#5cc27a" {...st} />
        </g>
      );
    case 3:
      return (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <path key={i} d={`M ${cx + Math.cos(a) * s * 0.3},${cy + Math.sin(a) * s * 0.3} L ${cx + Math.cos(a) * s * 0.44},${cy + Math.sin(a) * s * 0.44}`} stroke="#ff9f43" strokeWidth={s * 0.08} strokeLinecap="round" />;
          })}
          <circle cx={cx} cy={cy} r={s * 0.22} fill="#ffb84d" {...st} />
        </g>
      );
    case 4:
      return <path d={`M ${cx + s * 0.1},${cy - s * 0.38} A ${s * 0.38} ${s * 0.38} 0 1 0 ${cx + s * 0.3},${cy + s * 0.22} A ${s * 0.3} ${s * 0.3} 0 0 1 ${cx + s * 0.1},${cy - s * 0.38} Z`} fill="#ffe08a" {...st} />;
    default:
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
            return <circle key={i} cx={cx + Math.cos(a) * s * 0.2} cy={cy + Math.sin(a) * s * 0.2} r={s * 0.16} fill="#ff8fb1" {...st} />;
          })}
          <circle cx={cx} cy={cy} r={s * 0.12} fill="#ffd84d" {...st} />
        </g>
      );
  }
}

const PAD_ROWS = [0.62, 0.48, 0.7, 0.4, 0.56, 0.66];

/** 小天才学习机（正面）：儿歌列表，每首歌是一行看不懂的字，后面一个小图片；pick 是小念指着的那一行 */
function LearningPad({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const h = w * 0.66;
  const L = x - w / 2;
  const T = bottom - h;
  const b = w * 0.07;
  const sx = L + b;
  const sy = T + b;
  const sw = w - b * 2;
  const sh = h - b * 2;
  const head = sh * 0.14;
  const rowH = (sh - head) / PAD_ROWS.length;
  const stroke = Math.max(3, w * 0.008);
  const pick = thing.pick;
  const iconX = sx + sw * 0.84;
  return (
    <g>
      <rect x={L} y={T} width={w} height={h} rx={w * 0.06} fill="#4fb3ff" {...line} strokeWidth={5} />
      <text x={x} y={T + b * 0.55} fontSize={b * 0.62} textAnchor="middle" dominantBaseline="central" fill="#ffffff" className="story-font">小天才</text>
      <circle cx={L + w - b * 0.5} cy={T + h / 2} r={b * 0.22} fill="#ffffff" stroke={INK} strokeWidth={stroke} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={w * 0.02} fill="#ffffff" stroke={INK} strokeWidth={stroke} />
      <rect x={sx} y={sy} width={sw} height={head} rx={w * 0.02} fill="#ff9f43" />
      <text x={sx + sw * 0.06} y={sy + head / 2} fontSize={head * 0.62} dominantBaseline="central" fill="#ffffff" className="story-font">{thing.paint ? "涂一涂" : thing.game ? "认一认" : "儿歌"}</text>
      {thing.paint && <PadPaint sx={sx} sy={sy + head} sw={sw} sh={sh - head} paint={thing.paint} stroke={stroke} />}
      {thing.game && !thing.paint && <PadGame sx={sx} sy={sy + head} sw={sw} sh={sh - head} game={thing.game} stroke={stroke} />}
      {!thing.game && !thing.paint && PAD_ROWS.map((len, i) => {
        const cy = sy + head + rowH * (i + 0.5);
        return (
          <g key={i}>
            {i === pick && <rect x={sx + sw * 0.02} y={cy - rowH * 0.46} width={sw * 0.9} height={rowH * 0.92} rx={rowH * 0.2} fill="#fff1b8" stroke="#ffb84d" strokeWidth={stroke} />}
            <rect x={sx + sw * 0.06} y={cy - rowH * 0.2} width={sw * 0.62 * len} height={rowH * 0.16} rx={rowH * 0.08} fill="#c9d2dc" />
            <rect x={sx + sw * 0.06} y={cy + rowH * 0.08} width={sw * 0.3 * len} height={rowH * 0.12} rx={rowH * 0.06} fill="#e3e8ee" />
            <rect x={iconX - rowH * 0.4} y={cy - rowH * 0.4} width={rowH * 0.8} height={rowH * 0.8} rx={rowH * 0.16} fill="#f2f6fa" />
            <SongIcon n={i} cx={iconX} cy={cy} s={rowH * 0.72} />
          </g>
        );
      })}
      {!thing.game && !thing.paint && <rect x={sx + sw * 0.955} y={sy + head + rowH * 0.3} width={sw * 0.016} height={sh * 0.25} rx={sw * 0.008} fill="#c9d2dc" />}
      {pick !== undefined && !thing.game && !thing.paint && (() => {
        const tip: Pt = [iconX + rowH * 0.4, sy + head + rowH * (pick + 0.8)];
        const fist: Pt = [tip[0] + rowH * 0.55, tip[1] + rowH * 1.1];
        const finger = `M ${tip[0]},${tip[1]} L ${fist[0]},${fist[1]}`;
        return (
          <g>
            <path d={finger} stroke={INK} strokeWidth={rowH * 0.32 + 10} strokeLinecap="round" />
            <path d={finger} stroke={BABY_SKIN} strokeWidth={rowH * 0.32} strokeLinecap="round" />
            <ellipse cx={fist[0] + rowH * 0.12} cy={fist[1] + rowH * 0.25} rx={rowH * 0.5} ry={rowH * 0.42} fill={BABY_SKIN} {...line} strokeWidth={5} />
            <path d={`M ${fist[0] - rowH * 0.25},${fist[1] + rowH * 0.12} q ${rowH * 0.2},${rowH * 0.08} ${rowH * 0.4},0`} fill="none" stroke={INK} strokeWidth={Math.max(3, rowH * 0.06)} strokeLinecap="round" />
          </g>
        );
      })()}
    </g>
  );
}

/** 一簇火苗：底在 (cx, base)，往上蹿 h 高 */
function flame(cx: number, base: number, w: number, h: number): string {
  return `M ${cx},${base} C ${cx - w * 0.62},${base} ${cx - w * 0.5},${base - h * 0.45} ${cx - w * 0.12},${base - h * 0.62} C ${cx - w * 0.16},${base - h * 0.8} ${cx},${base - h * 0.9} ${cx + w * 0.06},${base - h} C ${cx + w * 0.12},${base - h * 0.72} ${cx + w * 0.56},${base - h * 0.5} ${cx + w * 0.5},${base - h * 0.2} C ${cx + w * 0.48},${base} ${cx + w * 0.2},${base} ${cx},${base} Z`;
}

/** 学习机里涂色小游戏：左边色板，右边图形。bike 简单自行车；bike-done 涂对了；volley 颜色多、形状碎的排球 */
function PadPaint({ sx, sy, sw, sh, paint, stroke }: { sx: number; sy: number; sw: number; sh: number; paint: "bike" | "bike-done" | "volley"; stroke: number }) {
  const st = { stroke: INK, strokeWidth: stroke, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const palette = paint === "volley"
    ? ["#ff5a5a", "#ff9f43", "#ffd84d", "#9ed67b", "#4fb3ff", "#8b7ad8", "#f48fb1", "#3d3d4d"]
    : ["#ff5a5a", "#4fb3ff", "#ffd84d", "#3d3d4d"];
  const barW = sw * 0.16;
  const chip = (sh - stroke) / palette.length;
  const done = paint === "bike-done";
  const cx = sx + sw * 0.58;
  const cy = sy + sh * 0.52;
  const u = Math.min(sw, sh) / 10;
  return (
    <g>
      <rect x={sx + stroke / 2} y={sy} width={sw - stroke} height={sh - stroke / 2} fill="#fff8ef" />
      {palette.map((c, i) => (
        <rect key={c} x={sx + stroke} y={sy + chip * i + stroke * 0.4} width={barW - stroke} height={chip * 0.82} rx={chip * 0.12} fill={c} {...st} />
      ))}
      {paint === "volley" ? (() => {
        const r = u * 3.2;
        const pt = (deg: number, t = 1): Pt => [cx + Math.cos((deg - 90) * Math.PI / 180) * r * t, cy + Math.sin((deg - 90) * Math.PI / 180) * r * t];
        const wedges: { a0: number; a1: number; c: string }[] = [
          { a0: -20, a1: 40, c: "#ff5a5a" },
          { a0: 40, a1: 95, c: "#4fb3ff" },
          { a0: 95, a1: 150, c: "#ffd84d" },
          { a0: 150, a1: 210, c: "#9ed67b" },
          { a0: 210, a1: 270, c: "#8b7ad8" },
          { a0: 270, a1: 340, c: "#f48fb1" },
        ];
        return (
          <g>
            <circle cx={cx} cy={cy} r={r} fill="#ffffff" {...st} />
            {wedges.map(({ a0, a1, c }, i) => {
              const [x0, y0] = pt(a0);
              const [x1, y1] = pt(a1);
              const large = a1 - a0 > 180 ? 1 : 0;
              return <path key={i} d={`M ${cx},${cy} L ${x0},${y0} A ${r},${r} 0 ${large} 1 ${x1},${y1} Z`} fill={c} opacity={0.85} stroke={INK} strokeWidth={stroke * 0.7} />;
            })}
            <path d={`M ${pt(0)[0]},${pt(0)[1]} Q ${cx},${cy} ${pt(120)[0]},${pt(120)[1]}`} fill="none" stroke={INK} strokeWidth={stroke} />
            <path d={`M ${pt(120)[0]},${pt(120)[1]} Q ${cx},${cy} ${pt(240)[0]},${pt(240)[1]}`} fill="none" stroke={INK} strokeWidth={stroke} />
            <path d={`M ${pt(240)[0]},${pt(240)[1]} Q ${cx},${cy} ${pt(360)[0]},${pt(360)[1]}`} fill="none" stroke={INK} strokeWidth={stroke} />
            <circle cx={cx} cy={cy} r={r} fill="none" {...st} />
          </g>
        );
      })() : (
        <g>
          {([-1.7, 1.55] as const).map((k) => (
            <g key={k}>
              <circle cx={cx + u * k} cy={cy + u * 1.35} r={u * 1.15} fill={done ? "#3d3d4d" : "#ffffff"} {...st} />
              <circle cx={cx + u * k} cy={cy + u * 1.35} r={u * 0.35} fill={done ? "#c9d2dc" : "#ffffff"} stroke={INK} strokeWidth={stroke * 0.7} />
            </g>
          ))}
          <path
            d={`M ${cx - u * 1.7},${cy + u * 1.35} L ${cx - u * 0.55},${cy - u * 0.55} L ${cx + u * 1.1},${cy - u * 0.55} L ${cx + u * 1.55},${cy + u * 1.35} M ${cx - u * 0.55},${cy - u * 0.55} L ${cx - u * 0.15},${cy - u * 1.55} M ${cx + u * 1.1},${cy - u * 0.55} L ${cx + u * 1.85},${cy - u * 1.35}`}
            fill="none"
            stroke={done ? "#ff5a5a" : INK}
            strokeWidth={stroke * (done ? 1.35 : 1)}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <rect x={cx - u * 0.45} y={cy - u * 1.85} width={u * 0.9} height={u * 0.35} rx={u * 0.1} fill={done ? "#ffd84d" : "#ffffff"} {...st} />
          <path d={`M ${cx + u * 1.85},${cy - u * 1.35} L ${cx + u * 2.25},${cy - u * 1.85}`} fill="none" stroke={done ? "#4fb3ff" : INK} strokeWidth={stroke} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

/** 学习机里拼音认物的小游戏：草地上一辆小红车（右上角写着拼音 qì chē）；play 只有小车，boom 冒火的炮弹正飞过来，fire 小车着火冒烟了 */
function PadGame({ sx, sy, sw, sh, game, stroke }: { sx: number; sy: number; sw: number; sh: number; game: "play" | "boom" | "fire"; stroke: number }) {
  const u = sh / 9;
  const gy = sy + sh * 0.8;
  const cx = sx + sw * 0.62;
  const st = { stroke: INK, strokeWidth: stroke, strokeLinejoin: "round" as const };
  const fire = game === "fire";
  const ball: Pt = [sx + sw * 0.24, sy + sh * 0.34];
  return (
    <g>
      <rect x={sx + stroke / 2} y={sy} width={sw - stroke} height={gy - sy} fill="#dff3ff" />
      <rect x={sx + stroke / 2} y={gy} width={sw - stroke} height={sy + sh - gy - stroke / 2} fill="#9ed67b" />
      <text x={sx + sw * 0.86} y={sy + u * 1.1} fontSize={u * 1.05} textAnchor="middle" dominantBaseline="central" fill="#3b6fb6" className="story-font">qì chē</text>
      <rect x={cx - u * 2.3} y={gy - u * 2.1} width={u * 4.6} height={u * 1.4} rx={u * 0.35} fill="#ff5a5a" {...st} />
      <path d={`M ${cx - u * 1.5},${gy - u * 2.1} L ${cx - u * 0.9},${gy - u * 3.1} L ${cx + u * 0.9},${gy - u * 3.1} L ${cx + u * 1.5},${gy - u * 2.1} Z`} fill="#ff5a5a" {...st} />
      <path d={`M ${cx - u * 1.1},${gy - u * 2.2} L ${cx - u * 0.75},${gy - u * 2.85} L ${cx - u * 0.1},${gy - u * 2.85} L ${cx - u * 0.1},${gy - u * 2.2} Z M ${cx + u * 0.1},${gy - u * 2.2} L ${cx + u * 0.1},${gy - u * 2.85} L ${cx + u * 0.75},${gy - u * 2.85} L ${cx + u * 1.1},${gy - u * 2.2} Z`} fill="#bfe6ff" />
      {[-1.35, 1.35].map((k) => (
        <g key={k}>
          <circle cx={cx + u * k} cy={gy - u * 0.6} r={u * 0.6} fill="#3d3d4d" {...st} />
          <circle cx={cx + u * k} cy={gy - u * 0.6} r={u * 0.22} fill="#d9dde3" />
        </g>
      ))}
      {fire ? (
        <g>
          {[[-1.6, 0.9], [-0.5, 1.15], [0.6, 1], [1.7, 0.8]].map(([k, r], i) => (
            <circle key={i} cx={cx + u * k} cy={sy + u * (2.6 - i * 0.15)} r={u * r} fill="#b8bec7" opacity={0.85} />
          ))}
          {[[-1.2, 1.4, 2.4], [0, 1.8, 3.4], [1.2, 1.4, 2.6]].map(([k, w, h], i) => (
            <g key={i}>
              <path d={flame(cx + u * k, gy - u * 2.6, u * w, u * h)} fill="#ff7a1a" {...st} />
              <path d={flame(cx + u * k, gy - u * 2.6, u * w * 0.5, u * h * 0.55)} fill="#ffd84d" />
            </g>
          ))}
        </g>
      ) : game === "boom" && (
        <g>
          <g transform={`rotate(-62 ${ball[0]} ${ball[1]})`}>
            <path d={flame(ball[0], ball[1] + u * 0.2, u * 1.6, u * 2.6)} fill="#ff7a1a" {...st} />
            <path d={flame(ball[0], ball[1] + u * 0.2, u * 0.9, u * 1.6)} fill="#ffd84d" />
          </g>
          <circle cx={ball[0]} cy={ball[1]} r={u * 0.75} fill="#3d3d4d" {...st} />
          <circle cx={ball[0] - u * 0.25} cy={ball[1] - u * 0.25} r={u * 0.2} fill="#ffffff" opacity={0.6} />
        </g>
      )}
    </g>
  );
}

/** 摘下来放着的一副眼镜（正面），镜腿折在后面露出两截 */
function Specs({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const lw = w * 0.4;
  const lh = w * 0.3;
  const top = bottom - w * 0.34;
  const stroke = Math.max(4, w * 0.04);
  return (
    <g stroke={INK} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {[-1, 1].map((s) => (
        <path key={`arm${s}`} d={`M ${x + s * (lw + w * 0.04)},${top + lh * 0.25} L ${x + s * w * 0.3},${bottom} L ${x + s * w * 0.12},${bottom}`} fill="none" opacity={0.7} />
      ))}
      {[-1, 1].map((s) => (
        <g key={s}>
          <rect x={x + s * (w * 0.06 + lw / 2) - lw / 2} y={top} width={lw} height={lh} rx={lh * 0.4} fill="#dff1ff" fillOpacity={0.75} />
          <path d={`M ${x + s * (w * 0.06 + lw / 2) - lw * 0.28},${top + lh * 0.3} l ${lw * 0.18},${-lh * 0.12}`} fill="none" stroke="#ffffff" strokeWidth={stroke * 0.8} />
        </g>
      ))}
      <path d={`M ${x - w * 0.06},${top + lh * 0.3} Q ${x},${top + lh * 0.05} ${x + w * 0.06},${top + lh * 0.3}`} fill="none" />
    </g>
  );
}

/** 电脑显示器（正面），屏幕上一行行彩色代码，最后一行有个光标 */
function Screen({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.62;
  const top = bottom - w * 0.76;
  const bezel = w * 0.035;
  const sx = x - w / 2 + bezel;
  const sy = top + bezel;
  const sw = w - bezel * 2;
  const sh = h - bezel * 2;
  const rowH = sh / (CODE.length + 1.5);
  const bar = Math.max(4, rowH * 0.42);
  return (
    <g>
      <path d={`M ${x - w * 0.05},${top + h} L ${x - w * 0.07},${bottom - w * 0.03} L ${x + w * 0.07},${bottom - w * 0.03} L ${x + w * 0.05},${top + h} Z`} fill="#b8c0cc" {...line} strokeWidth={5} />
      <rect x={x - w * 0.2} y={bottom - w * 0.035} width={w * 0.4} height={w * 0.035} rx={w * 0.017} fill="#b8c0cc" {...line} strokeWidth={5} />
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.03} fill="#3b4252" {...line} strokeWidth={6} />
      <rect x={sx} y={sy} width={sw} height={sh} rx={w * 0.012} fill="#1e2a44" />
      {CODE.map(([indent, words], row) => {
        let cx = sx + sw * 0.06 + indent * sw * 0.07;
        const cy = sy + rowH * (row + 1);
        return (
          <g key={row}>
            {words.map(([len, color], k) => {
              const bx = cx;
              cx += sw * len + sw * 0.025;
              return <rect key={k} x={bx} y={cy - bar / 2} width={sw * len} height={bar} rx={bar / 2} fill={color} />;
            })}
          </g>
        );
      })}
      <rect x={sx + sw * 0.06} y={sy + rowH * (CODE.length + 1) - bar * 0.7} width={bar * 0.6} height={bar * 1.4} fill="#ffffff" opacity={0.85} />
      <circle cx={x} cy={top + h - bezel / 2} r={bezel * 0.22} fill="#8fd18f" />
    </g>
  );
}

const RIDE_CAR = "#ff6b5b";

/** 空的小汽车（扭扭车）：车头朝右，两个轮子和一个方向盘；tilt 正数就前轮着地、车头往下栽 */
function RideCar({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const wheel = w * 0.075;
  const column: Pt = [x + w * 0.17, bottom - w * 0.38];
  const tilt = thing.dive ?? 0;
  return (
    <g transform={tilt ? `rotate(${tilt} ${x - w * 0.24},${bottom - wheel})` : undefined}>
      <path d={`M ${x + w * 0.21},${bottom - w * 0.2} L ${column[0]},${column[1]}`} fill="none" stroke={INK} strokeWidth={Math.max(8, w * 0.03)} strokeLinecap="round" />
      <ellipse cx={column[0]} cy={column[1]} rx={w * 0.065} ry={w * 0.022} fill="#4a4a4a" {...line} strokeWidth={5} transform={`rotate(-20 ${column[0]} ${column[1]})`} />
      <path d={`M ${x - w * 0.36},${bottom - w * 0.09} L ${x - w * 0.37},${bottom - w * 0.22} L ${x + w * 0.03},${bottom - w * 0.22} Q ${x + w * 0.3},${bottom - w * 0.25} ${x + w * 0.39},${bottom - w * 0.18} L ${x + w * 0.41},${bottom - w * 0.09} Z`}
        fill={RIDE_CAR} {...line} strokeWidth={5} />
      <path d={`M ${x - w * 0.3},${bottom - w * 0.155} H ${x + w * 0.3}`} stroke="#ffffff" strokeWidth={Math.max(5, w * 0.02)} strokeLinecap="round" opacity={0.75} />
      <circle cx={x + w * 0.37} cy={bottom - w * 0.165} r={w * 0.025} fill="#ffe08a" {...line} strokeWidth={4} />
      {[x - w * 0.24, x + w * 0.26].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={bottom - wheel} r={wheel} fill="#3b3b3b" {...line} strokeWidth={5} />
          <circle cx={cx} cy={bottom - wheel} r={wheel * 0.4} fill="#d9d9d9" />
        </g>
      ))}
    </g>
  );
}

/** 地上的井盖：一块圆铁盖，带网格纹 */
function Manhole({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const ry = w * 0.1;
  return (
    <g>
      <ellipse cx={x} cy={bottom - ry * 0.5} rx={w * 0.48} ry={ry} fill="#8d8d8d" {...line} strokeWidth={4} />
      <ellipse cx={x} cy={bottom - ry * 0.5} rx={w * 0.36} ry={ry * 0.72} fill="none" stroke="#5f5f5f" strokeWidth={Math.max(3, w * 0.015)} />
      <path d={`M ${x - w * 0.32},${bottom - ry * 0.5} H ${x + w * 0.32}`} stroke="#5f5f5f" strokeWidth={Math.max(3, w * 0.015)} />
      <path d={`M ${x},${bottom - ry * 1.2} V ${bottom + ry * 0.2}`} stroke="#5f5f5f" strokeWidth={Math.max(3, w * 0.015)} />
    </g>
  );
}

/** 骑在大汽车（扭扭车）上的宝宝：车头朝右，小手扶方向盘，近处那只脚踩在地上蹬 */
function RideBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const limb = w * 0.05;
  const r = w * 0.12;
  const wheel = w * 0.075;
  const seatY = bottom - w * 0.22;
  const bx = x - w * 0.1;
  const romper = thing.color ?? ROMPER;
  const column: Pt = [x + w * 0.17, bottom - w * 0.38];
  const hand: Pt = [column[0] - w * 0.01, column[1] + w * 0.01];
  const hip: Pt = [bx, seatY - limb * 0.6];
  const knee: Pt = [bx + w * 0.12, seatY - limb * 0.2];
  const foot: Pt = [bx + w * 0.15, bottom - limb * 0.7];
  return (
    <g>
      <path d={`M ${x + w * 0.21},${bottom - w * 0.2} L ${column[0]},${column[1]}`} fill="none" stroke={INK} strokeWidth={Math.max(8, w * 0.03)} strokeLinecap="round" />
      <ellipse cx={column[0]} cy={column[1]} rx={w * 0.065} ry={w * 0.022} fill="#4a4a4a" {...line} strokeWidth={5} transform={`rotate(-20 ${column[0]} ${column[1]})`} />
      <path d={`M ${x - w * 0.36},${bottom - w * 0.09} L ${x - w * 0.37},${bottom - w * 0.22} L ${x + w * 0.03},${bottom - w * 0.22} Q ${x + w * 0.3},${bottom - w * 0.25} ${x + w * 0.39},${bottom - w * 0.18} L ${x + w * 0.41},${bottom - w * 0.09} Z`}
        fill={RIDE_CAR} {...line} strokeWidth={5} />
      <path d={`M ${x - w * 0.3},${bottom - w * 0.155} H ${x + w * 0.3}`} stroke="#ffffff" strokeWidth={Math.max(5, w * 0.02)} strokeLinecap="round" opacity={0.75} />
      <circle cx={x + w * 0.37} cy={bottom - w * 0.165} r={w * 0.025} fill="#ffe08a" {...line} strokeWidth={4} />
      {[x - w * 0.24, x + w * 0.26].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={bottom - wheel} r={wheel} fill="#3b3b3b" {...line} strokeWidth={5} />
          <circle cx={cx} cy={bottom - wheel} r={wheel * 0.4} fill="#d9d9d9" />
        </g>
      ))}
      <ellipse cx={bx - w * 0.01} cy={seatY - w * 0.15} rx={w * 0.1} ry={w * 0.14} fill={romper} {...line} strokeWidth={5} />
      {babyLimb(`M ${hip[0]},${hip[1]} L ${knee[0]},${knee[1]} L ${foot[0]},${foot[1]}`, limb, romper)}
      <ellipse cx={foot[0] + limb * 0.4} cy={bottom - limb * 0.6} rx={limb * 0.9} ry={limb * 0.6} fill={BABY_SKIN} {...line} strokeWidth={5} />
      {babyLimb(`M ${bx + w * 0.01},${seatY - w * 0.25} L ${hand[0]},${hand[1]}`, limb, romper)}
      <circle cx={hand[0]} cy={hand[1]} r={limb * 0.7} fill={BABY_SKIN} {...line} strokeWidth={5} />
      <BabyHead cx={bx + w * 0.01} cy={seatY - w * 0.42} r={r} w={w} thing={thing} />
    </g>
  );
}

const SEPIA = { paper: "#ecd6a8", ground: "#c9a56e", ink: "#6b4a2b", mid: "#b08654", dark: "#7d5a36", light: "#f6e7c4" };

/** 妈妈小时候的老照片：白边、发黄，一个扎小辫的小女孩威风地骑在摩托车上（车头朝右） */
function OldPhoto({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 0.78;
  const top = bottom - h;
  const pad = w * 0.05;
  const ix = x - w / 2 + pad;
  const iy = top + pad;
  const iw = w - pad * 2;
  const ih = h - pad * 2.6;
  const u = (f: number) => f * iw;
  const ground = iy + ih * 0.86;
  const wr = u(0.1);
  const wy = ground - wr;
  const mx = ix + iw * 0.52;
  const seatY = wy - u(0.12);
  const s = { stroke: SEPIA.ink, strokeWidth: Math.max(3, w * 0.008), strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const grip: Pt = [mx + u(0.1), wy - u(0.22)];
  const head: Pt = [mx - u(0.1), seatY - u(0.2)];
  const hr = u(0.08);
  return (
    <g transform={`rotate(-3 ${x} ${bottom - h / 2})`}>
      <rect x={x - w / 2} y={top} width={w} height={h} rx={w * 0.01} fill="#fffaf0" {...line} strokeWidth={5} />
      <rect x={ix} y={iy} width={iw} height={ih} fill={SEPIA.paper} stroke={SEPIA.ink} strokeWidth={s.strokeWidth} />
      <rect x={ix} y={ground} width={iw} height={iy + ih - ground} fill={SEPIA.ground} />
      <circle cx={ix + iw * 0.84} cy={iy + ih * 0.2} r={u(0.06)} fill={SEPIA.light} />
      {[mx - u(0.22), mx + u(0.22)].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={wy} r={wr} fill={SEPIA.dark} {...s} />
          <circle cx={cx} cy={wy} r={wr * 0.45} fill={SEPIA.light} {...s} />
        </g>
      ))}
      <path d={`M ${mx + u(0.13)},${wy - u(0.2)} L ${mx + u(0.22)},${wy}`} fill="none" {...s} strokeWidth={s.strokeWidth * 2} />
      <path d={`M ${mx - u(0.2)},${wy - u(0.08)} L ${mx - u(0.06)},${wy - u(0.17)} L ${mx + u(0.12)},${wy - u(0.17)} L ${mx + u(0.16)},${wy - u(0.04)} L ${mx - u(0.04)},${wy + u(0.02)} Z`} fill={SEPIA.mid} {...s} />
      <rect x={mx - u(0.25)} y={seatY - u(0.025)} width={u(0.24)} height={u(0.045)} rx={u(0.02)} fill={SEPIA.dark} {...s} />
      <circle cx={mx + u(0.18)} cy={wy - u(0.14)} r={u(0.03)} fill={SEPIA.light} {...s} />
      <path d={`M ${mx + u(0.13)},${wy - u(0.2)} L ${grip[0]},${grip[1]}`} fill="none" {...s} strokeWidth={s.strokeWidth * 1.6} />
      <path d={`M ${mx - u(0.14)},${seatY - u(0.11)} L ${mx - u(0.06)},${seatY - u(0.11)} L ${mx - u(0.03)},${seatY + u(0.005)} L ${mx - u(0.17)},${seatY + u(0.005)} Z`} fill={SEPIA.light} {...s} />
      <path d={`M ${mx - u(0.08)},${seatY - u(0.005)} L ${mx + u(0.0)},${seatY + u(0.01)} L ${mx + u(0.005)},${wy - u(0.03)}`} fill="none" stroke={SEPIA.ink} strokeWidth={u(0.034)} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M ${mx - u(0.09)},${seatY - u(0.09)} L ${grip[0]},${grip[1]}`} fill="none" stroke={SEPIA.ink} strokeWidth={u(0.028)} strokeLinecap="round" />
      <circle cx={grip[0]} cy={grip[1]} r={u(0.02)} fill={SEPIA.light} {...s} />
      {[-0.5, 0.35].map((dy) => (
        <path key={dy} d={`M ${head[0] - hr * 0.85},${head[1] + hr * dy * 0.6} q ${-hr * 0.5},${hr * dy * 0.4} ${-hr * 0.7},${hr * (dy + 0.4)}`} fill="none" stroke={SEPIA.ink} strokeWidth={hr * 0.32} strokeLinecap="round" />
      ))}
      <circle cx={head[0]} cy={head[1]} r={hr} fill={SEPIA.light} {...s} />
      <path d={`M ${head[0] - hr},${head[1] + hr * 0.1} A ${hr} ${hr} 0 0 1 ${head[0] + hr * 0.7},${head[1] - hr * 0.7} Q ${head[0]},${head[1] - hr * 0.2} ${head[0] - hr},${head[1] + hr * 0.1} Z`} fill={SEPIA.ink} />
      <path d={`M ${head[0] + hr * 0.2},${head[1] - hr * 0.3} l ${hr * 0.35},${hr * 0.12}`} fill="none" {...s} />
      <circle cx={head[0] + hr * 0.42} cy={head[1] - hr * 0.02} r={hr * 0.1} fill={SEPIA.ink} />
      <path d={`M ${head[0] + hr * 0.35},${head[1] + hr * 0.42} q ${hr * 0.25},${hr * 0.15} ${hr * 0.5},${-hr * 0.05}`} fill="none" {...s} />
      <rect x={ix} y={iy} width={iw} height={ih} fill="none" stroke={SEPIA.dark} strokeWidth={u(0.03)} opacity={0.35} />
    </g>
  );
}

/** 往上冒的三缕热气 */
function Steam({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const h = w * 1.2;
  return (
    <g fill="none" stroke="#a9bccb" strokeWidth={Math.max(8, w * 0.09)} strokeLinecap="round" opacity={0.85}>
      {[-0.3, 0, 0.3].map((f, i) => {
        const sx = x + f * w;
        const top = bottom - h * (i === 1 ? 1 : 0.85);
        return <path key={f} d={`M ${sx},${bottom} c ${w * 0.18},${-(bottom - top) * 0.25} ${-w * 0.18},${-(bottom - top) * 0.5} 0,${-(bottom - top) * 0.75} s ${-w * 0.1},${-(bottom - top) * 0.2} 0,${-(bottom - top) * 0.25}`} />;
      })}
    </g>
  );
}

const TUB = "#ff9fb8";
const WATER = "#bfe6ff";

/** 大澡盆（大号洗脸盆）的几块：W 是盆口宽，back 是盆里面，front 是挡在前面的盆壁 */
function tubShape(x: number, bottom: number, W: number) {
  const rx = W / 2;
  const ry = W * 0.1;
  const rimY = bottom - W * 0.36;
  const back = <ellipse cx={x} cy={rimY} rx={rx} ry={ry} fill="#e5839c" {...line} strokeWidth={5} />;
  const front = (
    <g>
      <path d={`M ${x - rx},${rimY} A ${rx} ${ry} 0 0 0 ${x + rx},${rimY} L ${x + rx * 0.78},${bottom - ry * 0.5} Q ${x},${bottom + ry * 0.5} ${x - rx * 0.78},${bottom - ry * 0.5} Z`}
        fill={TUB} {...line} strokeWidth={5} />
      <path d={`M ${x - rx * 0.62},${rimY + ry * 1.6} Q ${x - rx * 0.7},${bottom - W * 0.12} ${x - rx * 0.56},${bottom - W * 0.06}`} fill="none" stroke="#ffffff" strokeWidth={Math.max(5, W * 0.02)} strokeLinecap="round" opacity={0.6} />
    </g>
  );
  return { rx, ry, rimY, back, front };
}

/** 空的大澡盆 */
function Tub({ x, bottom, w }: { x: number; bottom: number; w: number }) {
  const t = tubShape(x, bottom, w);
  return <g>{t.back}{t.front}</g>;
}

/** 光着身子坐在澡盆里的宝宝：水面挡住肚子以下；splash 时举手拍水、水花四溅 */
function TubBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const t = tubShape(x, bottom, w * 0.82);
  const wy = t.rimY + t.ry * 0.35;
  const wrx = t.rx * 0.88;
  const wry = t.ry * 0.72;
  const drops: Pt[] = [[x + w * 0.32, wy - w * 0.16], [x + w * 0.4, wy - w * 0.04], [x - w * 0.34, wy - w * 0.1], [x + w * 0.24, wy - w * 0.3], [x - w * 0.26, wy - w * 0.22]];
  return (
    <g>
      {t.back}
      <ellipse cx={x} cy={wy} rx={wrx} ry={wry} fill={WATER} stroke={INK} strokeWidth={3} />
      <SittingBaby x={x - w * 0.03} bottom={wy + w * 0.05} w={w} thing={{ ...thing, tub: false, color: thing.color ?? BABY_SKIN }} />
      <path d={`M ${x - wrx},${wy} A ${wrx} ${wry} 0 0 0 ${x + wrx},${wy} Z`} fill={WATER} opacity={0.92} />
      {t.front}
      {thing.splash && drops.map(([dx, dy], i) => (
        <path key={i} d={`M ${dx},${dy - w * 0.035} q ${w * 0.028},${w * 0.04} 0,${w * 0.055} q ${-w * 0.028},${-w * 0.015} 0,${-w * 0.055} Z`}
          fill="#9fd8ff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      ))}
      {thing.splash && [-1, 1].map((s) => (
        <path key={s} d={`M ${x + s * t.rx * 0.55},${wy - w * 0.01} q ${s * w * 0.06},${-w * 0.1} ${s * w * 0.14},${-w * 0.06}`} fill="none" stroke="#7cc4ff" strokeWidth={Math.max(4, w * 0.012)} strokeLinecap="round" />
      ))}
    </g>
  );
}

/** 四肢着地往左爬的宝宝（侧面） */
function CrawlingBaby({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const limb = w * 0.05;
  const r = w * 0.12;
  const cy = bottom - w * 0.2;
  const romper = thing.color ?? ROMPER;
  const leg = (dx: number) => babyLimb(`M ${x + w * 0.12 + dx},${cy} L ${x + w * 0.1 + dx},${bottom - limb * 0.6} L ${x + w * 0.26 + dx},${bottom - limb * 0.8}`, limb, romper);
  const arm = (dx: number) => (
    <g>
      {babyLimb(`M ${x - w * 0.12 + dx},${cy - w * 0.02} L ${x - w * 0.15 + dx},${bottom - limb * 0.7}`, limb, romper)}
      <ellipse cx={x - w * 0.16 + dx} cy={bottom - limb * 0.6} rx={limb * 0.8} ry={limb * 0.55} fill={BABY_SKIN} {...line} strokeWidth={5} />
    </g>
  );
  return (
    <g>
      {leg(w * 0.04)}
      {arm(w * 0.05)}
      <ellipse cx={x} cy={cy} rx={w * 0.18} ry={w * 0.085} fill={romper} {...line} strokeWidth={5} />
      {leg(0)}
      {arm(0)}
      <g transform={`translate(${2 * (x - w * 0.25)},0) scale(-1,1)`}>
        <BabyHead cx={x - w * 0.25} cy={bottom - w * 0.3} r={r} w={w} thing={thing} />
      </g>
    </g>
  );
}

/** 红黄蓝三色小球；spin 是转了多少度 */
function Ball({ cx, cy, r, spin }: { cx: number; cy: number; r: number; spin: number }) {
  const id = `ball-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}`;
  return (
    <g>
      <clipPath id={id}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <g clipPath={`url(#${id})`} transform={`rotate(${spin} ${cx} ${cy})`}>
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="#ffd84d" />
        <rect x={cx - r} y={cy - r} width={r * 0.75} height={r * 2} fill="#ff6b6b" />
        <rect x={cx + r * 0.25} y={cy - r} width={r * 0.75} height={r * 2} fill="#5b8def" />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={Math.max(4, r * 0.08)} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.4} rx={r * 0.22} ry={r * 0.12} fill="#ffffff" opacity={0.7} />
    </g>
  );
}

/** 肚脐：脐带根、发炎的一圈红、长好的小窝 */
function Navel({ x, y, r, kind }: { x: number; y: number; r: number; kind: "stump" | "sore" | "healed" }) {
  if (kind === "healed") return <path d={`M ${x - r * 0.6},${y - r * 0.4} q ${r * 0.9},${r * 0.4} 0,${r * 0.8}`} fill="none" stroke={INK} strokeWidth={Math.max(3, r * 0.3)} strokeLinecap="round" opacity={0.6} />;
  return (
    <g>
      {kind === "sore" && <circle cx={x} cy={y} r={r * 2.6} fill="#ff8a8a" opacity={0.45} />}
      {kind === "sore" && <circle cx={x} cy={y} r={r * 1.7} fill="#ff6b6b" opacity={0.35} />}
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.8} fill="#c9a46a" stroke={INK} strokeWidth={Math.max(3, r * 0.25)} />
    </g>
  );
}

/** 腕带特写：胖乎乎的小手腕上套一条腕带，上面写着字 */
function Band({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const h = w * 0.42;
  const cy = bottom - h / 2;
  const arm = h * 0.62;
  const bw = w * 0.62;
  const bh = h * 0.78;
  return (
    <g>
      <rect x={x - w * 0.5} y={cy - arm / 2} width={w * 0.86} height={arm} rx={arm / 2} fill="#ffd9b8" {...line} strokeWidth={5} />
      <circle cx={x + w * 0.38} cy={cy} r={arm * 0.72} fill="#ffd9b8" {...line} strokeWidth={5} />
      <path d={`M ${x + w * 0.38},${cy - arm * 0.3} q ${arm * 0.3},${arm * 0.3} 0,${arm * 0.6}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} />
      <rect x={x - bw / 2 - w * 0.06} y={cy - bh / 2} width={bw} height={bh} rx={18} fill="#ffffff" {...line} strokeWidth={5} />
      <rect x={x - bw / 2 - w * 0.06} y={cy - bh / 2} width={bw * 0.16} height={bh} rx={14} fill="#9fd3ff" {...line} strokeWidth={4} />
      {thing.label && (
        <text x={x - w * 0.06 + bw * 0.08} y={cy} fontSize={bh * 0.42} textAnchor="middle" dominantBaseline="central" fill={INK} className="story-font">{thing.label}</text>
      )}
    </g>
  );
}

/** 乳胶枕：一高一低两道弧，上面一排排透气小孔。密封着的时候套一层透明袋子 */
function Pillow({ x, bottom, w, thing }: { x: number; bottom: number; w: number; thing: Thing }) {
  const bag = thing.sealed ? 30 : 0;
  const h = thingHeight(thing, w) - bag;
  const y = bottom - bag / 2;
  const L = x - w / 2;
  const R = x + w / 2;
  const T = y - h;
  const r = Math.min(h * 0.35, 22);
  const d = `M ${L},${y - r} Q ${L},${y} ${L + r},${y} L ${R - r},${y} Q ${R},${y} ${R},${y - r}
    C ${R},${T + h * 0.05} ${R - w * 0.2},${T - h * 0.06} ${x + w * 0.16},${T + h * 0.08}
    Q ${x},${T + h * 0.24} ${x - w * 0.18},${T + h * 0.16}
    C ${L + w * 0.18},${T + h * 0.08} ${L},${T + h * 0.18} ${L},${y - r} Z`;
  const holes: [number, number][] = [];
  const rows = Math.max(1, Math.floor((h * 0.55) / 22));
  for (let i = 0; i < rows; i += 1) {
    const hy = y - h * 0.22 - i * 22;
    for (let hx = L + 34 + (i % 2) * 14; hx < R - 30; hx += 30) holes.push([hx, hy]);
  }
  return (
    <g>
      <path d={d} fill="#fff4d6" {...line} strokeWidth={5} />
      <path d={`M ${L + 20},${y - h * 0.12} Q ${x},${y - h * 0.02} ${R - 20},${y - h * 0.12}`} stroke="#e9d6a6" strokeWidth={6} fill="none" strokeLinecap="round" />
      {holes.map(([hx, hy], i) => <circle key={i} cx={hx} cy={hy} r={3.5} fill="#e2cc96" />)}
      {thing.sealed && (
        <g>
          <rect x={L - 18} y={T - bag / 2 - 8} width={w + 36} height={h + bag + 8} rx={14} fill="#cfe8ff" fillOpacity={0.45} stroke="#6fa8d6" strokeWidth={4} />
          {[L - 18, R + 18].map((sx) => (
            <path key={sx} d={`M ${sx},${T - bag / 2 - 8} ${Array.from({ length: 6 }, (_, k) => `l ${k % 2 ? 8 : -8},${(h + bag + 8) / 6}`).join(" ")}`}
              fill="none" stroke="#6fa8d6" strokeWidth={3} />
          ))}
          <path d={`M ${L + 10},${T - 4} l 40,${h * 0.5} M ${L + 34},${T - 8} l 24,${h * 0.35}`} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          {thing.label && (
            <g>
              <rect x={R - 96} y={T - bag / 2 - 2} width={84} height={34} rx={6} fill="#ffd166" {...line} strokeWidth={3} />
              <text x={R - 54} y={T - bag / 2 + 16} fontSize={24} textAnchor="middle" dominantBaseline="central" fill={INK} className="story-font">{thing.label}</text>
            </g>
          )}
        </g>
      )}
    </g>
  );
}
