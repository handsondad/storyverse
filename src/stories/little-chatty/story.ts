import type { Story } from "../../story/types.ts";

/**
 * 2026-12-21 的真事：姥爷说小念特别能说话、嘴里不闲着，
 * 还结结巴巴的，觉得特别有意思，给他起了个外号“小话痨”。
 */
const home = { place: "living-room" as const, time: "day" as const };

const story: Story = {
  id: "little-chatty",
  title: "姥爷的小话痨",
  blurb: "姥爷说小念嘴里总是不闲着，还结结巴巴的，特别有意思。",
  when: { date: "2026-12-21", label: "小话痨" },
  credits: { by: ["nian", "dad", "mom"] },
  cover: {
    scene: home,
    actors: [
      { who: "laoye", at: 0.36, pose: "sit", seat: "sofa", face: "laugh", facing: "right" },
      { who: "nian", at: 0.64, pose: "cheer", face: "laugh", facing: "left" },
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
            { who: "laoye", at: 0.28, pose: "sit", seat: "sofa", face: "laugh", facing: "right" },
            { who: "nian", at: 0.68, pose: "walk", face: "happy", facing: "left" },
          ],
          beats: [
            { caption: "2026年12月21日，姥爷看着小念到处跑。" },
            { say: "laoye", text: "这孩子最近可活跃了。" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "nian",
          actors: [{ who: "nian", at: 0.5, pose: "stand", face: "happy" }],
          beats: [
            { say: "nian", text: "姥、姥爷！我在这、在这儿！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "laoye", at: 0.34, pose: "crouch", face: "laugh", facing: "right" },
            { who: "nian", at: 0.68, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { say: "laoye", text: "嘴里头可是一点也不闲着。" },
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
          actors: [
            { who: "nian", at: 0.38, pose: "point", face: "happy", facing: "right" },
            { who: "laoye", at: 0.72, pose: "stand", face: "happy", facing: "left" },
          ],
          beats: [
            { say: "nian", text: "那个……那个……我也不知、知道！" },
          ],
        },
        {
          scene: home,
          shot: "close",
          focus: "laoye",
          actors: [{ who: "laoye", at: 0.5, pose: "stand", face: "laugh" }],
          beats: [
            { say: "laoye", text: "说话结结巴巴的，真有意思。" },
          ],
        },
        {
          scene: { place: "plain", tint: "#fff4dc" },
          shot: "wide",
          actors: [
            { who: "laoye", at: 0.32, pose: "cheer", face: "laugh", facing: "right" },
            { who: "nian", at: 0.68, pose: "cheer", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "姥爷笑着给他起了个外号。" },
            { say: "laoye", text: "叫你“小话痨”吧！" },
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
            { who: "dad", at: 0.32, pose: "stand", face: "laugh", facing: "right" },
            { who: "mom", at: 0.68, pose: "stand", face: "laugh", facing: "left" },
          ],
          beats: [
            { caption: "爸爸妈妈听姥爷这么一说，也笑了。" },
            { say: "dad", text: "小话痨可真形象！" },
          ],
        },
        {
          scene: home,
          shot: "medium",
          actors: [
            { who: "nian", at: 0.5, pose: "cheer", face: "laugh" },
          ],
          beats: [
            { say: "nian", text: "我、我是小话、话痨！" },
            { caption: "在幼儿园，姥爷的小话痨也特别活跃。" },
          ],
        },
      ],
    },
  ],
};

export default story;
