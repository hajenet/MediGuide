import { findCategory, loadCategories, loadPack } from "../app/content-loader.js";
import { loadQuestionStats } from "../app/stats-loader.js";
import { getQueryParam, mountWarning, renderShell } from "../app/shell.js";
import { startQuiz } from "../quiz/quiz-renderer.js";

document.querySelector("[data-shell]").outerHTML = renderShell("quiz");
mountWarning();

Promise.all([loadCategories(), loadQuestionStats()])
  .then(async ([categories, stats]) => {
    const category = findCategory(categories, getQueryParam("id", "cardiovascular"));
    const pack = await loadPack(category.questionPack);
    document.querySelector("[data-page-title]").textContent = `${category.title} Quiz`;
    document.querySelector("[data-page-subtitle]").textContent = category.subtitle;
    startQuiz(category.id, pack, stats);
  })
  .catch((error) => {
    document.querySelector("[data-page-error]").textContent = error.message;
  });
