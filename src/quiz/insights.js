import { getQuestionStat, getCategoryStat } from "../app/stats-loader.js";

export function buildQuestionInsight(question, stats, wasCorrect) {
  const stat = getQuestionStat(stats, question.id);
  if (!stat) return "";

  const rate = Math.round(stat.globalWrongRate * 100);
  const result = wasCorrect ? "You got it right." : "You missed it.";
  return `${result} This is ${stat.difficulty}. ${rate}% of learners miss it. ${stat.insight}`;
}

export function buildSessionInsights(session, stats) {
  const category = getCategoryStat(stats, session.categoryId);
  if (!category) return [];

  const globalAccuracy = Math.round(category.globalAccuracy * 100);
  const peerAccuracy = Math.round(category.peerAccuracy * 100);
  const missedIds = new Set(session.wrongAnswers.map((item) => item.id));
  const overlap = category.mostMissed.filter((id) => missedIds.has(id)).length;

  return [
    `Global average for this category is ${globalAccuracy}%. Similar-language learners average ${peerAccuracy}%.`,
    `${overlap} of your missed questions overlap with commonly missed questions.`,
    category.message
  ];
}
