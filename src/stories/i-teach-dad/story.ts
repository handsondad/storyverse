import type { Prop, SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-11-26 的真事：小念和爸爸玩变形汪汪队小狗，爸爸不会变形，
 * 刚会说话的小念说「我教你」，还像模像样地教起来。妈妈说这估计是学她的，
 * 一家人笑成一片。
 */
const home: SceneSpec = { place: "living-room", time: "day" };
/** 地上的玩具小狗 */
const toy: Prop = { emoji: "🐶", x: 0.5, size: 120 };

const story: Story = {
  id: "i-teach-dad",
  title: "我教你",
  blurb: "爸爸不会变形小狗，刚会说话的小念说「我教你」，笑翻了全家。",
  when: { date: "2026-11-26", label: "我教你" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.42, pose: "point", face: "proud", facing: "right" },
      { who: "dad", at: 0.66, pose: "crouch", face: "confused", facing: "left" },
    ],
    props: [{ emoji: "🐶", x: 0.54, size: 130 }],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.3, pose: "crouch", face: "thinking", facing: "right" },
            { who: "nian", at: 0.7, pose: "crouch", face: "laugh", facing: "left" },
          ],
          props: [toy],
          beats: [
            { caption: "2026年11月26日，小念和爸爸在玩变形小狗。" },
            { say: "dad", text: "这个小狗，怎么变形呀？" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "hold", hold: "🐶", face: "laugh" }],
          beats: [
            { say: "nian", text: "爸爸，给你！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "hold", hold: "🐶", face: "thinking" }],
          beats: [
            { say: "dad", text: "咦，按哪儿呀？" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "nian", at: 0.36, pose: "stand", face: "proud", facing: "right" },
            { who: "dad", at: 0.7, pose: "crouch", face: "confused", facing: "left" },
          ],
          beats: [
            { say: "nian", text: "我教你！", kind: "shout" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "dad", text: "他知道「教」是啥意思吗？", kind: "thought" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "dad", text: "来，小念教爸爸一下。" },
          ],
        },
      ],
    },
    {
      layout: "1-2-1",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "nian", at: 0.34, pose: "hold", hold: "🐶", face: "serious", facing: "right" },
            { who: "dad", at: 0.7, pose: "crouch", face: "surprised", facing: "left" },
          ],
          beats: [
            { caption: "小念像模像样地教了起来。" },
            { say: "nian", text: "先这样，再这样！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "nian", at: 0.5, pose: "point", face: "proud" }],
          beats: [
            { say: "nian", text: "看，变形啦！" },
            { sfx: "咔哒！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { say: "dad", text: "咦，真变啦？" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { caption: "妈妈在旁边听着，也笑了起来。" },
            { say: "mom", text: "这估计是学我的。" },
          ],
        },
      ],
    },
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "mom", at: 0.28, pose: "stand", face: "laugh", facing: "right" },
            { who: "nian", at: 0.68, pose: "stand", face: "proud", facing: "left" },
          ],
          beats: [
            { say: "mom", text: "我老跟他说「要教他」。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "mom", text: "他都学会了，看来要教你了！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "cheer", face: "laugh" }],
          beats: [
            { caption: "全家人都开心地大笑：「哈哈哈！」" },
          ],
        },
      ],
    },
  ],
};

export default story;
