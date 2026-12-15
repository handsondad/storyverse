import type { SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-12-14 的真事：爸爸出差，晚上和妈妈小念视频。爸爸说要去开会，
 * 小念说「爸爸再见，一会儿再聊」——爸爸惊讶这孩子有逻辑了，妈妈也夸他进步大。
 */
const home: SceneSpec = { place: "living-room", time: "evening" };
const away: SceneSpec = { place: "bedroom", time: "night" };
/** 手机屏幕上是视频通话中的爸爸 */
const phone = (x: number, size = 300, lift = 150) => ({
  thing: { kind: "phone" as const, show: "call" as const },
  x,
  lift,
  size,
});

const story: Story = {
  id: "video-call",
  title: "一会儿再聊",
  blurb: "爸爸出差视频说要去开会，小念说「爸爸再见，一会儿再聊」，全家都惊了。",
  when: { date: "2026-12-14", label: "视频电话" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.36, pose: "wave", face: "laugh", facing: "right" },
      { who: "mom", at: 0.66, pose: "stand", face: "happy", facing: "left" },
    ],
    props: [phone(0.52, 150)],
  },
  pages: [
    {
      layout: "1-2",
      panels: [
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "mom", at: 0.26, pose: "crouch", face: "happy", facing: "right" },
            { who: "nian", at: 0.62, pose: "stand", face: "laugh", facing: "left" },
          ],
          props: [phone(0.42, 150)],
          beats: [
            { caption: "2026年12月14日晚上，爸爸出差，家里视频。" },
            { say: "mom", text: "爸爸来电话啦！" },
          ],
        },
        {
          scene: away,
          shot: "wide",
          actors: [],
          props: [phone(0.5, 330, 120)],
          beats: [
            { caption: "手机那头，是出差的爸爸。" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "nian", at: 0.5, pose: "wave", face: "laugh" }],
          beats: [
            { say: "nian", text: "爸爸！" },
          ],
        },
      ],
    },
    {
      layout: "2-1",
      panels: [
        {
          scene: away,
          shot: "wide",
          actors: [{ who: "dad", at: 0.58, pose: "stand", face: "happy", facing: "left" }],
          beats: [
            { caption: "聊了一会儿，爸爸要去开会了。" },
            { say: "dad", text: "我要去开会啦！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "stand", face: "thinking" }],
          beats: [
            { caption: "小念一听，接得特别快——" },
          ],
        },
        {
          scene: home,
          shot: "wide",
          actors: [
            { who: "mom", at: 0.24, pose: "stand", face: "surprised", facing: "right" },
            { who: "nian", at: 0.5, pose: "wave", face: "laugh", facing: "right" },
          ],
          props: [phone(0.68, 160)],
          beats: [
            { say: "nian", text: "爸爸再见，一会儿再聊！" },
          ],
        },
      ],
    },
    {
      layout: "1-2",
      panels: [
        {
          scene: away,
          shot: "wide",
          actors: [],
          props: [phone(0.5, 330, 120)],
          beats: [
            { caption: "爸爸听了，吃了一惊。" },
          ],
        },
        {
          scene: away,
          shot: "close",
          focus: "dad",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { say: "dad", text: "这孩子，有逻辑了！", kind: "thought" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { say: "mom", text: "咦，他会说这个？" },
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
            { who: "nian", at: 0.36, pose: "cheer", face: "laugh", facing: "right" },
            { who: "mom", at: 0.66, pose: "cheer", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "妈妈直夸小念进步大。" },
            { say: "mom", text: "小念进步太大啦！" },
          ],
        },
        {
          scene: away,
          shot: "medium",
          actors: [{ who: "dad", at: 0.5, pose: "wave", face: "laugh", facing: "left" }],
          beats: [
            { say: "dad", text: "一会儿再聊！拜拜！" },
            { caption: "出差的爸爸，也笑着挥手了。" },
          ],
        },
      ],
    },
  ],
};

export default story;
