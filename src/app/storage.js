const STORAGE_KEY = "mediguide.mvp.progress.v1";

const DEFAULT_PROGRESS = {
  answered: 0,
  correct: 0,
  wrongAnswers: [],
  streak: 0,
  lastCategoryId: "cardiovascular",
  completedSessions: []
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

export function recordQuizSession(session) {
  const progress = loadProgress();
  const answered = session.total || 0;
  const correct = session.correct || 0;
  const wrong = Math.max(answered - correct, 0);

  progress.answered += answered;
  progress.correct += correct;
  progress.streak = wrong === 0 && answered > 0 ? progress.streak + 1 : 0;
  progress.lastCategoryId = session.categoryId || progress.lastCategoryId;
  progress.wrongAnswers = [...session.wrongAnswers, ...progress.wrongAnswers].slice(0, 20);
  progress.completedSessions = [
    {
      categoryId: session.categoryId,
      total: answered,
      correct,
      completedAt: new Date().toISOString()
    },
    ...progress.completedSessions
  ].slice(0, 10);

  saveProgress(progress);
  return progress;
}

export function getAccuracy(progress) {
  if (!progress.answered) return 0;
  return Math.round((progress.correct / progress.answered) * 100);
}
