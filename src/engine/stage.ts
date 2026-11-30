import { chairCorners, chairPoint, seating } from "../cast/chair.ts";
import { CAST, dressed } from "../cast/characters.ts";
import { POSE_ANGLES } from "../cast/poses.ts";
import { solve, type Pt, type Skeleton } from "../cast/rig.ts";
import type { CharacterSpec } from "../cast/types.ts";
import type { Actor, Panel, Prop, Thing } from "../story/types.ts";
import { SLOTS } from "../story/vocab.ts";

/** 每一格的舞台：1600×1000，地面在 880 */
export const STAGE = { w: 1600, h: 1000, ground: 880 } as const;

/** 背景往舞台四周多画的宽度。窄格子的镜头会比舞台高，靠这一圈补上，不露白 */
export const BLEED = { x: 500, y: 400 } as const;

/** 站位 0～1 换成舞台横坐标，两边各留 100 */
export const stageX = (f: number) => 100 + f * (STAGE.w - 200);

export type Box = { minX: number; maxX: number; minY: number; maxY: number };

export type PlacedActor = {
  readonly actor: Actor;
  readonly spec: CharacterSpec;
  readonly x: number;
  readonly facing: "left" | "right";
  readonly skeleton: Skeleton;
  /** 舞台坐标下的头（用于对焦、躲开脸、气泡尾巴） */
  readonly head: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number; readonly top: number };
  readonly box: Box;
  /** 身子（肩到胯），道具挡没挡住看这个 */
  readonly torso: Box;
};

export function actorX(a: Actor): number {
  return stageX(typeof a.at === "number" ? a.at : SLOTS[a.at]);
}

/** 不写朝向时，朝着别的角色站；只有一个人就朝舞台中间 */
export function defaultFacing(a: Actor, all: readonly Actor[]): "left" | "right" {
  if (a.facing) return a.facing;
  const x = actorX(a);
  const others = all.filter((o) => o !== a).map(actorX);
  const target = others.length ? others.reduce((s, v) => s + v, 0) / others.length : STAGE.w / 2;
  return target < x - 1 ? "left" : "right";
}

/** squeeze < 1：窄格子里装不下时，按比例往大家的中间收拢，左右次序不变 */
export function placeActors(panel: Pick<Panel, "actors">, squeeze = 1): PlacedActor[] {
  const xs = panel.actors.map(actorX);
  const mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : STAGE.w / 2;
  return panel.actors.map((actor, i) => {
    const spec = dressed(CAST[actor.who], actor.outfit, actor.hat, actor.top);
    const x = mid + (xs[i] - mid) * squeeze;
    const facing = defaultFacing(actor, panel.actors);
    const skeleton = solve(spec.body, POSE_ANGLES[actor.pose ?? "stand"]);
    const flip = facing === "left" ? -1 : 1;
    const g = STAGE.ground - (actor.lift ?? 0);
    const chair = actor.seat ? seating(spec.body, skeleton, actor.seat, actor.tip) : null;
    const move = chair ? chair.map : (p: Pt) => p;
    const onStage = (p: Pt): Pt => {
      const q = move(p);
      return [x + q[0] * flip, g + q[1]];
    };
    const b = skeleton.bounds;
    const corners: Pt[] = [[b.minX, b.minY], [b.maxX, b.minY], [b.minX, b.maxY], [b.maxX, b.maxY]];
    const box = boxOf([
      ...corners.map(onStage),
      ...(chair ? chairCorners(chair).map((p) => chairPoint(chair, p)).map((q): Pt => [x + q[0] * flip, g + q[1]]) : []),
    ]);
    const h = skeleton.head;
    const [cx, cy] = onStage(h.c);
    const half = spec.body.shoulder * 1.1;
    const torso = boxOf([skeleton.shoulderC, skeleton.pelvis].flatMap((p): Pt[] => [[p[0] - half, p[1]], [p[0] + half, p[1]]]).map(onStage));
    return {
      actor, spec, x, facing, skeleton, box, torso,
      head: { cx, cy, rx: h.rx, ry: h.ry, top: cy - (h.c[1] - skeleton.top) },
    };
  });
}

function boxOf(ps: readonly Pt[]): Box {
  const xs = ps.map((p) => p[0]);
  const ys = ps.map((p) => p[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

export function propBox(p: Prop): Box {
  const size = p.size ?? 90;
  const x = stageX(p.x);
  const y = STAGE.ground - (p.lift ?? 0);
  const h = p.thing ? thingHeight(p.thing, size) : size;
  return { minX: x - size / 2, maxX: x + size / 2, minY: y - h, maxY: y };
}

/** 画出来的东西有多高；size 是它的宽 */
export function thingHeight(t: Thing, size: number): number {
  switch (t.kind) {
    case "pillow": {
      const puff = Math.min(1, Math.max(0, t.puff ?? 1));
      return size * (0.12 + 0.3 * puff) + (t.sealed ? 30 : 0);
    }
    case "baby":
      if (t.move) return size * ((t.tub ? 0.76 : t.ride ? 0.77 : t.move === "stand" ? (t.reach ? 0.72 : 0.64) : t.move === "sit" ? 0.54 : 0.44) + (t.hat === "big" ? 0.26 : t.hat === "grad" ? 0.12 : t.hat ? 0.16 : 0));
      return t.kick ? size * (t.ball ? 0.62 : 0.46) : size * (t.diaper ? 0.5 : 0.62);
    case "band": return size * 0.42;
    case "ball": return size;
    case "clipper": return size * 0.4;
    case "box": return size * 0.8;
    case "tub": return size * 0.46;
    case "steam": return size * 1.2;
    case "photo": return size * 0.78;
    case "board": {
      const base = t.shape === "slide" ? 0.62 : t.shape === "arch" ? 0.36 : 0.22;
      return size * base + (t.rider ? thingHeight(t.rider, size * BOARD_RIDER) : 0);
    }
    case "trike": return size * (t.load || t.rider ? 0.6 : 0.5);
    case "screen": return size * 0.76;
    case "glasses": return size * 0.36;
    case "trampoline": return size * 0.3;
    case "pad": return size * 0.66;
    case "sofa": return size * 1.1;
    case "highchair": return size * 1.25;
    case "cushion": return size * 0.3;
    case "sock": return size * (t.worn ? 0.7 : 0.9);
    case "shoes": return size * 0.42;
    case "puddle": return size * 0.16;
    case "tissue": return size * 0.8;
    case "phone": return size * 1.8;
    case "jug": return size * (t.cap === "spill" ? 1 : 1.2);
    case "puzzle": return size * 0.81;
    case "ridecar": return size * 0.46;
    case "manhole": return size * 0.2;
  }
}

/** 木板上的宝宝有木板多宽的几成 */
export const BOARD_RIDER = 0.55;

function babyHeadAt(x: number, bottom: number, w: number, t: Thing): { cx: number; cy: number; r: number } {
  const s = t.flip ? -1 : 1;
  if (!t.move && !t.kick && !t.diaper) return { cx: x - s * w * 0.28, cy: bottom - w * 0.33, r: w * 0.24 };
  if (t.diaper) return { cx: x - s * w * 0.3, cy: bottom - w * 0.25, r: w * 0.2 };
  if (t.kick) return { cx: x - s * w * 0.3, cy: bottom - w * 0.16, r: w * 0.12 };
  if (t.move === "crawl") return { cx: x - s * w * 0.25, cy: bottom - w * 0.3, r: w * 0.12 };
  if (t.move === "stand") return { cx: x + s * w * 0.01, cy: bottom - w * 0.52, r: w * 0.12 };
  if (t.tub) return { cx: x - s * w * 0.02, cy: bottom - w * 0.56, r: w * 0.12 };
  if (t.ride) return { cx: x - s * w * 0.09, cy: bottom - w * 0.64, r: w * 0.12 };
  return { cx: x + s * w * 0.01, cy: bottom - w * 0.42, r: w * 0.12 };
}

/** 2024～2025 故事里小念是 baby 道具（或坐在木板/三轮车/餐椅上），给出舞台坐标下的头，免得气泡和拟声字压脸 */
export function propFace(p: Prop): { cx: number; cy: number; r: number } | null {
  const t = p.thing;
  if (!t) return null;
  const w = p.size ?? 90;
  const x = stageX(p.x);
  const bottom = STAGE.ground - (p.lift ?? 0);
  if (t.kind === "baby") return babyHeadAt(x, bottom, w, t);
  if (t.kind === "highchair" && t.rider) {
    const seatTop = bottom - w * 0.65 - (t.cushion !== "gone" ? w * 0.07 : 0);
    return babyHeadAt(x - w * 0.17, seatTop, w * 0.85, t.rider);
  }
  if (t.kind === "trike" && t.rider) return babyHeadAt(x + w * 0.14, bottom - w * 0.282, w * 0.42, t.rider);
  if (t.kind === "board" && t.rider) {
    const u = Math.max(-1, Math.min(1, t.spot ?? 0));
    const wr = w * BOARD_RIDER;
    if (t.shape === "slide") return babyHeadAt(x + (u - 0.1) * w * 0.42, bottom - w * (0.28 - u * 0.2), wr, t.rider);
    const under = t.shape === "arch" ? w * 0.32 * (1 - u * u) : w * 0.16 * u * u;
    return babyHeadAt(x + u * w * 0.5, bottom - under - w * 0.08, wr, t.rider);
  }
  return null;
}

const THING_NAMES: Record<Thing["kind"], string> = { pillow: "枕头", baby: "宝宝", band: "腕带", ball: "小球", clipper: "推子", box: "药盒", tub: "澡盆", steam: "热气", photo: "照片", board: "木板", trike: "三轮车", screen: "电脑", glasses: "眼镜", trampoline: "蹦床", pad: "学习机", sofa: "小沙发", highchair: "餐椅", cushion: "垫子", sock: "袜子", shoes: "鞋", puddle: "水", tissue: "纸巾", phone: "手机", jug: "洗衣液", puzzle: "拼图", ridecar: "小车", manhole: "井盖" };

/** 检查器报问题时怎么称呼一个道具 */
export function propName(p: Prop): string {
  return p.emoji ?? (p.thing ? THING_NAMES[p.thing.kind] : "道具");
}
