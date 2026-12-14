import type { SceneSpec, Story } from "../../story/types.ts";

/**
 * 2026-12-14 的真事：爸爸出差，晚上和妈妈小念视频。爸爸说要去开会，
 * 小念说「爸爸再见，一会儿再聊」——爸爸惊讶这孩子有逻辑了，妈妈也夸他进步大。
 */
const home: SceneSpec = { place: "living-room", time: "evening" };
const away: SceneSpec = { place: "bedroom", time: "night" };
/** 手机屏幕上是视频通话中的爸爸 */
const phone = (x: number, size = 300) => ({ thing: { kind: "phone" as const, show: "call" as const }, x, lift: 150, size });

const story: Story = {
  id: "video-call",
  title: "一会儿再聊",
  blurb: "爸爸出差视频说要去开会，小念说「爸爸再见，一会儿再聊」，全家都惊了。",
  when: { date: "2026-12-14", label: "视频电话" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "nian", at: 0.38, pose: "wave", face: "laugh", facing: "right" },
      { who: "mom", at: 0.64, pose: "stand", face: "happy", facing: "right" },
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
            { who: "mom", at: 0.28, pose: "crouch", face: "happy", facing: "right" },
            { who: "nian", at: 0.6, pose: "stand", face: "laugh", facing: "left" },
          ],
          props: [phone(0.42, 150)],
          beats: [
            { caption: "2026年12月14日晚上，爸爸在出差，和家人视频。" },
            { say: "mom", text: "爸爸来电话啦！" },
          ],
        },
        {
          scene: away,
          shot: "wide",
          actors: [],
          props: [phone(0.5, 330)],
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
          actors: [{ who: "dad", at: 0.62, pose: "stand", face: "happy", facing: "left" }],
          props: [],
          beats: [
            { caption: "聊了一会儿，爸爸要起身了。" },
            { say: "dad", text: "我要去开会啦！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "stand", face: "happy" }],
          beats: [
            { caption: "小念一听，接话可快了——" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { say: "mom", text: "咦，小念会说这个？" },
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
            { who: "mom", at: 0.26, pose: "stand", face: "laugh", facing: "right" },
            { who: "nian", at: 0.52, pose: "wave", face: "laugh", facing: "right" },
          ],
          props: [phone(0.64, 150)],
          beats: [
            { say: "nian", text: "爸爸再见，一会儿再聊！" },
          ],
        },
        {
          scene: away,
          shot: "wide",
          actors: [],
          props: [phone(0.5, 330)],
          beats: [
            { caption: "爸爸听了，吃了一惊。" },
          ],
        },
        {
          scene: away,
          shot: "wide",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "surprised" }],
          beats: [
            { say: "dad", text: "这孩子，有逻辑了！", kind: "thought" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [{ who: "mom", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "mom", text: "小念进步太大啦！" },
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
            { who: "nian", at: 0.44, pose: "cheer", face: "laugh" },
            { who: "mom", at: 0.7, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "小念听了妈妈的话，笑得更开心了。" },
          ],
        },
        {
          scene: away,
          shot: "wide",
          actors: [{ who: "dad", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "dad", text: "最近语言能力真强！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "cheer", face: "laugh" }],
          beats: [
            { caption: "一会儿再聊，拜拜！" },
          ],
        },
      ],
    },
  ],
};

export default story;
