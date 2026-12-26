const STATS_PATH = "../content/stats/question-stats.json";

export async function loadQuestionStats() {
  const response = await fetch(STATS_PATH, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${STATS_PATH}`);
  }
  return response.json();
}

export function getQuestionStat(stats, questionId) {
  return stats.questions[questionId] || null;
}

export function getCategoryStat(stats, categoryId) {
  return stats.category[categoryId] || null;
}
