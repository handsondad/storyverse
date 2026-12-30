import type { Story } from "../../story/types.ts";

/**
 * 2026-12-30 的真事：小念之前一直不会骑小孩子的三轮车，
 * 今天在幼儿园突然就学会了，姥爷告诉妈妈他轻松地学会了骑车。
 */
const classroom = { place: "plain" as const, tint: "#fff2d9" };
const home = { place: "living-room" as const, time: "day" as const };

const story: Story = {
  id: "first-tricycle",
  title: "学会骑三轮车",
  blurb: "小念之前一直不会骑三轮车，今天在幼儿园突然就学会了。",
  when: { date: "2026-12-30", label: "学会骑车" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: classroom,
    actors: [
      { who: "nian", at: 0.42, pose: "cheer", face: "happy" },
    ],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: classroom,
          shot: "wide",
          actors: [{ who: "nian", at: 0.38, pose: "stand", face: "thinking" }],
          beats: [
            { caption: "12月30日，在幼儿园里，小念学会了新本领。" },
            { caption: "之前，他一直还不会骑小孩子的三轮车。" },
          ],
        },
        {
          scene: classroom,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "think", face: "thinking" }],
          beats: [
            { caption: "三轮车要怎么骑呢？" },
          ],
        },
        {
          scene: classroom,
          shot: "wide",
          actors: [{ who: "nian", at: 0.4, pose: "stand", face: "happy" }],
          beats: [
            { caption: "今天，小念突然就学会骑车了！" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: classroom,
          shot: "wide",
          actors: [{ who: "nian", at: 0.38, pose: "cheer", face: "happy" }],
          beats: [
            { caption: "小念轻轻松松地学会了骑三轮车。" },
            { sfx: "学会啦！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "laoye", at: 0.3, pose: "sit", seat: "sofa", face: "happy", facing: "right" },
            { who: "mom", at: 0.68, pose: "stand", face: "surprised", facing: "left" },
          ],
          beats: [
            { caption: "姥爷把这个好消息告诉了妈妈。" },
            { say: "laoye", text: "小念今天学会骑三轮车啦！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "mom",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "happy" }],
          beats: [
            { say: "mom", text: "这么快就学会啦？" },
          ],
        },
      ],
    },
    {
      layout: "1-1",
      panels: [
        {
          scene: classroom,
          shot: "wide",
          actors: [{ who: "nian", at: 0.4, pose: "cheer", face: "laugh" }],
          beats: [
            { caption: "以前还不会，今天一下子就学会了。" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "laoye", at: 0.28, pose: "sit", seat: "sofa", face: "laugh", facing: "right" },
            { who: "mom", at: 0.52, pose: "stand", face: "laugh" },
            { who: "nian", at: 0.76, pose: "cheer", face: "happy", facing: "left" },
          ],
          beats: [
            { caption: "姥爷和妈妈都为小念的新本领高兴。" },
          ],
        },
      ],
    },
  ],
};

export default story;
