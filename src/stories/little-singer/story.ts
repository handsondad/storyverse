import type { Story } from "../../story/types.ts";

/**
 * 2026-12-27 的真事：小念拿手机支架当话筒唱“小兔子乖乖”，
 * 爸爸拍照片，讲给妈妈听，全家都笑了。
 */
const home = { place: "living-room" as const, time: "day" as const };

const story: Story = {
  id: "little-singer",
  title: "小兔子歌手",
  blurb: "小念拿手机支架当话筒唱歌，爸爸拍下照片，一家人都笑了。",
  when: { date: "2026-12-27", label: "手机支架" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.46, pose: "hold", face: "laugh", facing: "right", hold: "🎤" },
      { who: "dad", at: 0.7, pose: "hold", face: "laugh", facing: "left", hold: "📷" },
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
            { who: "nian", at: 0.42, pose: "hold", face: "happy", facing: "right", hold: "🎤" },
            { who: "dad", at: 0.68, pose: "stand", face: "surprised", facing: "left" },
          ],
          beats: [
            { caption: "2026年12月27日，小念在客厅里发现了一个手机支架。" },
            { say: "nian", text: "这是我的话筒！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "hold", face: "proud", hold: "🎤" }],
          beats: [
            { say: "nian", text: "小兔子乖乖，把门儿开开。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "nian", at: 0.36, pose: "hold", face: "laugh", facing: "right", hold: "🎤" },
            { who: "dad", at: 0.68, pose: "hold", face: "laugh", facing: "left", hold: "📷" },
          ],
          beats: [
            { say: "nian", text: "快点开门，我要进来！" },
            { say: "dad", text: "这歌手太可爱了！" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "hold", face: "happy", hold: "📷" }],
          beats: [
            { caption: "爸爸赶紧拿出相机。" },
            { sfx: "咔嚓！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "hold", face: "shy", hold: "🎤" }],
          beats: [
            { say: "nian", text: "爸爸拍到了吗？" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.28, pose: "hold", face: "laugh", facing: "right", hold: "📷" },
            { who: "nian", at: 0.56, pose: "hold", face: "laugh", facing: "right", hold: "🎤" },
            { who: "mom", at: 0.78, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "拍到了！快来，妈妈看！" },
          ],
        },
      ],
    },
    {
      layout: "1-1",
      panels: [
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "dad", at: 0.32, pose: "point", face: "laugh", facing: "right" },
            { who: "mom", at: 0.68, pose: "stand", face: "surprised", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "他把手机支架当话筒唱歌！" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "nian", at: 0.28, pose: "hold", face: "laugh", facing: "right", hold: "🎤" },
            { who: "dad", at: 0.52, pose: "cheer", face: "laugh", facing: "right" },
            { who: "mom", at: 0.76, pose: "cheer", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "mom", text: "哈哈哈，小兔子歌手！" },
            { caption: "一家人都笑了，小歌手也笑得更开心。" },
          ],
        },
      ],
    },
  ],
};

export default story;
