import type { Story } from "../../story/types.ts";

/**
 * 2026-12-26 的真事：爸爸出差回来，小念有两个星期没见到爸爸，
 * 兴奋得一直喊陪他玩，爸爸又好笑又心疼。
 */
const home = { place: "living-room" as const, time: "day" as const };

const story: Story = {
  id: "dad-is-home",
  title: "爸爸回来了",
  blurb: "两星期没见爸爸，小念兴奋地喊爸爸陪他玩，爸爸又好笑又心疼。",
  when: { date: "2026-12-26", label: "爸爸回家" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.38, pose: "run", face: "laugh", facing: "right" },
      { who: "dad", at: 0.66, pose: "crouch", face: "happy", facing: "left" },
    ],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "mom", at: 0.28, pose: "stand", face: "happy", facing: "right" },
            { who: "nian", at: 0.68, pose: "walk", face: "thinking", facing: "right" },
          ],
          beats: [
            { caption: "2026年12月26日，小念已经两个星期没见爸爸了。" },
            { say: "nian", text: "爸爸怎么还没回来？" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "think", face: "thinking" }],
          beats: [
            { say: "nian", text: "爸爸，我想你了。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "mom", at: 0.3, pose: "hug", face: "happy", facing: "right" },
            { who: "nian", at: 0.68, pose: "stand", face: "shy", facing: "left" },
          ],
          beats: [
            { say: "mom", text: "今天爸爸就回家！" },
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
            { who: "nian", at: 0.32, pose: "run", face: "surprised", facing: "right" },
            { who: "dad", at: 0.7, pose: "crouch", face: "happy", facing: "left" },
          ],
          beats: [
            { say: "nian", text: "爸爸回来了！", kind: "shout" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "cheer", face: "laugh" }],
          beats: [
            { say: "nian", text: "陪念念玩！陪念念玩！", kind: "shout" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "dad", at: 0.32, pose: "crouch", face: "laugh", facing: "right" },
            { who: "nian", at: 0.68, pose: "hug", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "好，好，我陪你！" },
          ],
        },
      ],
    },
    {
      layout: "1-1",
      panels: [
        {
          scene: home,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "sad" }],
          beats: [
            { caption: "爸爸听了又好笑，又有些心疼。" },
            { say: "dad", text: "两个星期没陪念念玩了。" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "nian", at: 0.38, pose: "cheer", face: "laugh", facing: "right" },
            { who: "dad", at: 0.62, pose: "cheer", face: "happy", facing: "left" },
          ],
          beats: [
            { say: "nian", text: "爸爸陪我玩！" },
            { caption: "爸爸赶紧抱紧小念，开始补上这两星期。" },
          ],
        },
      ],
    },
  ],
};

export default story;
