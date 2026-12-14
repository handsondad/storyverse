import type { Prop, SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-12-12 的真事：小念和爸爸玩小天才里的涂色游戏。
 * 骑车很简单，涂对了；换到排球，颜色多、形状碎，小念冒出一句「复杂，太难了」。
 * 爸爸震惊于他的语言能力，赶快告诉妈妈，妈妈也感叹。
 */
const home: SceneSpec = { place: "living-room", time: "day" };
const screen: SceneSpec = { place: "plain", tint: "#fff8ef" };
const pad = (x: number, lift: number, size: number, paint?: "bike" | "bike-done" | "volley"): Prop => ({
  thing: { kind: "pad", paint },
  x,
  lift,
  size,
  front: true,
});

const story: Story = {
  id: "too-hard",
  title: "复杂，太难了",
  blurb: "涂色游戏里，小念突然冒出一句「复杂，太难了」——爸爸听了都愣住了。",
  when: { date: "2026-12-12", label: "太难了" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "dad", at: 0.34, pose: "stand", face: "surprised", facing: "right" },
      { who: "nian", at: 0.55, pose: "think", face: "serious", facing: "right" },
    ],
    props: [pad(0.68, 0, 170, "volley")],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: { ...home, table: { from: 0.42, to: 0.92 } },
          shot: "wide",
          actors: [
            { who: "dad", at: 0.14, pose: "sit", seat: "chair", face: "happy", facing: "right" },
            { who: "nian", at: 0.34, pose: "sit", seat: "chair", face: "happy", facing: "right" },
          ],
          props: [pad(0.68, 205, 280, "bike")],
          beats: [
            { caption: "2026年12月12日，小念和爸爸玩小天才。" },
            { caption: "里面有涂色游戏，图形可多了。" },
          ],
        },
        {
          scene: screen,
          shot: "wide",
          actors: [],
          props: [pad(0.5, 160, 620, "bike")],
          beats: [
            { caption: "小念选了一辆自行车——简单！" },
          ],
        },
        {
          scene: { ...home, table: { from: 0.52, to: 0.92 } },
          shot: "wide",
          actors: [{ who: "nian", at: 0.36, pose: "point", face: "proud", facing: "right" }],
          props: [pad(0.72, 205, 260, "bike-done")],
          beats: [
            { caption: "颜色不多，小念一下就涂对了。" },
            { say: "nian", text: "涂好啦！" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: { ...home, table: { from: 0.42, to: 0.9 } },
          shot: "wide",
          actors: [
            { who: "dad", at: 0.14, pose: "sit", seat: "chair", face: "happy", facing: "right" },
            { who: "nian", at: 0.34, pose: "point", face: "happy", facing: "right" },
          ],
          props: [pad(0.66, 205, 280, "volley")],
          beats: [
            { caption: "他又换了一张图——排球。" },
            { say: "nian", text: "要这个！" },
          ],
        },
        {
          scene: screen,
          shot: "wide",
          actors: [],
          props: [pad(0.5, 160, 620, "volley")],
          beats: [
            { caption: "颜色一大堆，形状也碎碎的。" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "think", face: "serious" }],
          beats: [
            { say: "nian", text: "复杂，太难了。" },
          ],
        },
      ],
    },
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { caption: "爸爸听了一愣——" },
            { say: "dad", text: "你说什么？", kind: "shout" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "dad", at: 0.3, pose: "think", face: "thinking", facing: "right" },
            { who: "nian", at: 0.7, pose: "stand", face: "proud", facing: "left" },
          ],
          beats: [
            { caption: "「复杂」这两个字，用得太准了。" },
            { say: "dad", text: "他什么时候学会的？", kind: "thought" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "run", face: "surprised", facing: "right" }],
          beats: [
            { caption: "爸爸赶紧跑去告诉妈妈。" },
            { say: "dad", text: "妈妈！你听——", kind: "shout" },
          ],
        },
      ],
    },
    {
      layout: "1-1",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.28, pose: "point", face: "laugh", facing: "right" },
            { who: "mom", at: 0.55, pose: "stand", face: "surprised", facing: "left" },
            { who: "nian", at: 0.78, pose: "stand", face: "proud", facing: "left" },
          ],
          beats: [
            { caption: "他把小念那句话学给妈妈听。" },
            { say: "dad", text: "他说：复杂，太难了！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "mom", at: 0.34, pose: "cheer", face: "laugh", facing: "right" },
            { who: "nian", at: 0.62, pose: "cheer", face: "happy", facing: "left" },
          ],
          beats: [
            { caption: "妈妈听了，直夸小念的语言能力。" },
            { say: "mom", text: "哎呀，说得太好了！" },
          ],
        },
      ],
    },
  ],
};

export default story;
