import { getAccuracy } from "../app/storage.js";

export function buildProgressSummary(progress) {
  const wrongCount = progress.wrongAnswers.length;
  return [
    { label: "Accuracy", value: `${getAccuracy(progress)}%` },
    { label: "Wrong answers", value: String(wrongCount) },
    { label: "Streak", value: String(progress.streak) }
  ];
}
