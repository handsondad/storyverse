import type { Actor, Prop, SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-11-29 的真事：出去遛弯，小念骑自己的小扭扭车，骑得太快前轮卡在井盖上栽了跟头；
 * 妈妈扶起、爸爸检查，笑着说车太小了、小念长高了——该升级小车了。
 */
const park: SceneSpec = { place: "park", time: "day" };
const home: SceneSpec = { place: "living-room", time: "day" };
/** 空的小车；tilt 正数就是前轮卡住、车头往下栽 */
const car = (x: number, more: Record<string, unknown> = {}): Prop => ({ thing: { kind: "ridecar", ...more }, x, size: 300 });
/** 小念骑在车上：sit + perch 不画小凳子 */
const riding = (x: number, face: Actor["face"] = "laugh"): Actor =>
  ({ who: "nian", at: x, pose: "sit", perch: true, face, facing: "right" });

const story: Story = {
  id: "small-car",
  title: "车太小了",
  blurb: "小念骑小车卡在井盖上栽了跟头，爸爸妈妈笑着说他长高了，该换车了。",
  when: { date: "2026-11-29", label: "小车" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: park,
    actors: [riding(0.5)],
    props: [car(0.5)],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "nian", at: 0.32, pose: "point", face: "happy", facing: "right" },
            { who: "mom", at: 0.72, pose: "hold", face: "happy", facing: "left", hold: "🧸" },
          ],
          beats: [
            { caption: "2026年11月29日，爸爸妈妈带小念出去遛弯。" },
            { say: "nian", text: "我要骑小车！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "hold", face: "happy", hold: "🧸" }],
          beats: [
            { say: "mom", text: "好，咱们带着小车下楼。" },
          ],
        },
        {
          scene: park,
          shot: "wide",
          actors: [
            riding(0.38),
            { who: "dad", at: 0.72, pose: "walk", face: "happy", facing: "left" },
          ],
          props: [car(0.38)],
          beats: [
            { caption: "下了楼，小念就骑上小车走了。" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: park,
          shot: "wide",
          actors: [
            riding(0.34),
            { who: "mom", at: 0.6, pose: "walk", face: "happy", facing: "left" },
            { who: "dad", at: 0.82, pose: "walk", face: "happy", facing: "left" },
          ],
          props: [car(0.34)],
          beats: [
            { caption: "爸爸妈妈在后面看着小念骑车，这车好像小了点。" },
          ],
        },
        {
          scene: park,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "thinking" }],
          beats: [
            { say: "dad", text: "小念都长大了！" },
          ],
        },
        {
          scene: park,
          shot: "medium",
          actors: [riding(0.5, "proud")],
          props: [car(0.5)],
          beats: [
            { say: "nian", text: "我骑得最快！", kind: "shout" },
          ],
        },
      ],
    },
    {
      layout: "1-2-1",
      panels: [
        {
          scene: park,
          shot: "wide",
          actors: [riding(0.42, "laugh")],
          props: [car(0.42), { thing: { kind: "manhole" }, x: 0.62, size: 200 }],
          beats: [
            { caption: "走到一个井盖，小念骑得太快——" },
            { sfx: "蹬蹬蹬！" },
          ],
        },
        {
          scene: park,
          shot: "medium",
          actors: [{ who: "nian", at: 0.44, pose: "wipe", face: "scared", facing: "right" }],
          props: [car(0.42, { dive: 42 }), { thing: { kind: "manhole" }, x: 0.56, size: 200 }],
          beats: [
            { caption: "前轱辘卡住了，小念一头栽了下去。" },
          ],
        },
        {
          scene: park,
          shot: "medium",
          actors: [
            { who: "mom", at: 0.34, pose: "crouch", face: "surprised", facing: "right" },
            { who: "nian", at: 0.68, pose: "crouch", face: "cry", facing: "left" },
          ],
          beats: [
            { say: "mom", text: "摔着没有？" },
          ],
        },
        {
          scene: park,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.34, pose: "crouch", face: "serious", facing: "right" },
            { who: "nian", at: 0.6, pose: "crouch", face: "sad", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "没磕破，真棒！" },
          ],
        },
      ],
    },
    {
      layout: "1-2",
      panels: [
        {
          scene: park,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.26, pose: "stand", face: "laugh", facing: "right" },
            { who: "mom", at: 0.52, pose: "stand", face: "laugh" },
            { who: "nian", at: 0.76, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "车太小了，小念长高啦！" },
          ],
        },
        {
          scene: park,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "mom", text: "看来该换小车了。" },
          ],
        },
        {
          scene: park,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "cheer", face: "laugh" }],
          beats: [
            { caption: "小念听了也笑起来了：哈哈哈！" },
          ],
        },
      ],
    },
  ],
};

export default story;
