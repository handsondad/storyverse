import type { SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-11-28 的真事：周末爸妈都来陪小念，姥爷过来玩，小念却说「拜拜」让姥爷走；
 * 姥爷一出门，他又说「姥爷走了，要睡觉」，笑翻了爸爸妈妈。
 */
const home: SceneSpec = { place: "living-room", time: "day" };

const story: Story = {
  id: "bye-bye-laoye",
  title: "姥爷拜拜",
  blurb: "小念让姥爷走，说「拜拜」；姥爷一出门他又说「姥爷走了，要睡觉」。",
  when: { date: "2026-11-28", label: "姥爷拜拜" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.42, pose: "wave", face: "laugh", facing: "right" },
      { who: "laoye", at: 0.68, pose: "stand", face: "laugh", facing: "left" },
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
            { who: "laoye", at: 0.24, pose: "sit", seat: "sofa", face: "happy", facing: "right" },
            { who: "nian", at: 0.56, pose: "stand", face: "happy", facing: "left" },
            { who: "mom", at: 0.82, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "2026年11月28日，周末，姥爷过来陪小念玩。" },
            { say: "mom", text: "今天爸爸妈妈都陪你！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "stand", face: "proud" }],
          beats: [
            { caption: "小念最近语言和理解能力都特别强。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "nian", at: 0.36, pose: "stand", face: "happy", facing: "right" },
            { who: "dad", at: 0.68, pose: "crouch", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "dad", text: "来，爸爸陪你玩！" },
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
            { who: "nian", at: 0.36, pose: "point", face: "serious", facing: "right" },
            { who: "laoye", at: 0.74, pose: "sit", seat: "sofa", face: "surprised", facing: "left" },
          ],
          beats: [
            { caption: "小念似乎更想和爸爸妈妈玩。" },
            { say: "nian", text: "拜拜！", kind: "shout" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "laoye", at: 0.5, pose: "wave", face: "laugh" }],
          beats: [
            { say: "laoye", text: "好，那姥爷走啦！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "nian", at: 0.5, pose: "wave", face: "laugh" }],
          beats: [
            { say: "nian", text: "拜拜，拜拜！" },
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
            { who: "laoye", at: 0.24, pose: "wave", face: "laugh", facing: "right" },
            { who: "nian", at: 0.56, pose: "stand", face: "happy", facing: "left" },
            { who: "mom", at: 0.82, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "姥爷真的出去了。" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "stand", face: "serious" }],
          beats: [
            { say: "nian", text: "姥爷走了，要睡觉。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "dad", text: "哈哈哈，要睡觉啦？" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "dad", at: 0.24, pose: "stand", face: "laugh", facing: "right" },
            { who: "nian", at: 0.5, pose: "stand", face: "laugh" },
            { who: "mom", at: 0.78, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "爸爸妈妈都大笑起来。" },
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
            { who: "dad", at: 0.26, pose: "cheer", face: "laugh", facing: "right" },
            { who: "nian", at: 0.5, pose: "cheer", face: "laugh" },
            { who: "mom", at: 0.74, pose: "cheer", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "小念也跟着笑起来。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "mom", text: "这孩子，真有意思！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "cheer", face: "laugh" }],
          beats: [
            { say: "nian", text: "哈哈哈！" },
          ],
        },
      ],
    },
  ],
};

export default story;
