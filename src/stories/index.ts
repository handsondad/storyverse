import type { Story } from "../story/types.ts";
import firstTricycle from "./first-tricycle/story.ts";
import littleSinger from "./little-singer/story.ts";
import dadIsHome from "./dad-is-home/story.ts";
import littleChatty from "./little-chatty/story.ts";
import tooHard from "./too-hard/story.ts";
import videoCall from "./video-call/story.ts";
import smallCar from "./small-car/story.ts";
import byeByeLaoye from "./bye-bye-laoye/story.ts";
import iTeachDad from "./i-teach-dad/story.ts";
import momSquash from "./mom-squash/story.ts";
import imAngry from "./im-angry/story.ts";
import echoTeacher from "./echo-teacher/story.ts";
import saveMe from "./save-me/story.ts";
import stye from "./stye/story.ts";
import hideAndSeek from "./hide-and-seek/story.ts";
import fireTruck from "./fire-truck/story.ts";
import puzzleTime from "./puzzle-time/story.ts";
import storyTime from "./story-time/story.ts";
import smellFirst from "./smell-first/story.ts";
import strongHands from "./strong-hands/story.ts";
import ning from "./ning/story.ts";
import watchAds from "./watch-ads/story.ts";
import bigName from "./big-name/story.ts";
import littleHelper from "./little-helper/story.ts";
import tidyGuard from "./tidy-guard/story.ts";
import doItMyself from "./do-it-myself/story.ts";
import brokenChair from "./broken-chair/story.ts";
import littleSofa from "./little-sofa/story.ts";
import littleGenius from "./little-genius/story.ts";
import bigGlasses from "./big-glasses/story.ts";
import littleCoder from "./little-coder/story.ts";
import littleDriver from "./little-driver/story.ts";
import balanceBoard from "./balance-board/story.ts";
import littleGuitar from "./little-guitar/story.ts";
import firstBirthday from "./first-birthday/story.ts";
import littleRider from "./little-rider/story.ts";
import hotWater from "./hot-water/story.ts";
import bathBasin from "./bath-basin/story.ts";
import crawlCourt from "./crawl-court/story.ts";
import vaccine from "./vaccine/story.ts";
import firstCold from "./first-cold/story.ts";
import laoyeBirthday from "./laoye-birthday/story.ts";
import bedEdge from "./bed-edge/story.ts";
import yummyToes from "./yummy-toes/story.ts";
import kickBall from "./kick-ball/story.ts";
import bellyButton from "./belly-button/story.ts";
import born from "./born/story.ts";
import latexPillow from "./latex-pillow/story.ts";
import glowingBoots from "./glowing-boots/story.ts";
import highChair from "./high-chair/story.ts";
import wrongMuseum from "./wrong-museum/story.ts";

/** 书架上的故事，按发布先后排 */
export const STORIES: readonly Story[] = [wrongMuseum, glowingBoots, highChair, latexPillow, born, bellyButton, kickBall, yummyToes, bedEdge, laoyeBirthday, firstCold, vaccine, crawlCourt, bathBasin, hotWater, littleRider, firstBirthday, littleGuitar, balanceBoard, littleDriver, littleCoder, bigGlasses, littleGenius, littleSofa, brokenChair, doItMyself, tidyGuard, littleHelper, bigName, watchAds, ning, strongHands, smellFirst, storyTime, puzzleTime, fireTruck, hideAndSeek, stye, saveMe, echoTeacher, imAngry, momSquash, iTeachDad, byeByeLaoye, smallCar, videoCall, tooHard, littleChatty, dadIsHome, littleSinger, firstTricycle];

export function storyById(id: string): Story | undefined {
  return STORIES.find((s) => s.id === id);
}
