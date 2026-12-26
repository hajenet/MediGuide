import { recordQuizSession } from "../app/storage.js";
import { showInterstitialAd } from "../ads/ad-controller.js";
import { localize } from "../i18n/content-text.js";
import { t } from "../i18n/locale.js";
import { buildQuestionInsight, buildSessionInsights } from "./insights.js";
import { answerQuestion, createSession, getSessionScore } from "./scoring.js";

let session;
let questions = [];
let stats = null;

function currentQuestion() {
  return questions[session.currentIndex];
}

function currentAnswer() {
  return session.answers[currentQuestion().id] || null;
}

function renderProgress() {
  document.querySelector("[data-quiz-progress]").textContent =
    `${t("questionProgress")} ${session.currentIndex + 1} / ${session.total}`;
}

function renderResult() {
  const saved = recordQuizSession(session);
  const score = getSessionScore(session);
  const result = document.querySelector("[data-quiz-result]");
  const quiz = document.querySelector("[data-quiz-body]");

  quiz.classList.add("hidden");
  result.classList.remove("hidden");
  result.querySelector("[data-score]").textContent = `${score}%`;
  result.querySelector("[data-summary]").textContent =
    `${session.correct} ${t("correct")} - ${session.wrongAnswers.length} ${t("wrong")} - ${t("streak")} ${saved.streak}`;
  renderInsights(result.querySelector("[data-insights]"));
}

function renderQuestion() {
  if (session.currentIndex >= session.total) {
    renderResult();
    return;
  }

  const question = currentQuestion();
  const savedAnswer = currentAnswer();
  renderProgress();
  document.querySelector("[data-question]").textContent = localize(question.prompt);
  document.querySelector("[data-rationale]").textContent = savedAnswer ? localize(question.rationale) : "";
  document.querySelector("[data-question-insight]").textContent = savedAnswer
    ? buildQuestionInsight(question, stats, savedAnswer.isCorrect)
    : "";
  document.querySelector("[data-prev-question]").disabled = session.currentIndex === 0;
  document.querySelector("[data-next-question]").classList.toggle("hidden", !savedAnswer);

  const options = document.querySelector("[data-options]");
  options.textContent = "";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "option-button";
    button.type = "button";
    button.textContent = option;
    if (savedAnswer) {
      button.disabled = true;
      if (index === question.answerIndex) button.classList.add("correct");
      if (index === savedAnswer.selectedIndex && !savedAnswer.isCorrect) button.classList.add("wrong");
    }
    button.addEventListener("click", () => selectAnswer(index));
    options.appendChild(button);
  });
}

function selectAnswer(selectedIndex) {
  const question = currentQuestion();
  const buttons = [...document.querySelectorAll(".option-button")];
  const result = answerQuestion(session, question, selectedIndex);
  session = result.nextSession;

  buttons.forEach((button, index) => {
    button.disabled = true;
    if (index === question.answerIndex) button.classList.add("correct");
    if (index === selectedIndex && !result.isCorrect) button.classList.add("wrong");
  });

  document.querySelector("[data-rationale]").textContent = localize(question.rationale);
  document.querySelector("[data-question-insight]").textContent =
    buildQuestionInsight(question, stats, result.isCorrect);
  document.querySelector("[data-next-question]").classList.remove("hidden");

  if (session.currentIndex === 1) {
    showInterstitialAd();
  }
}

function moveQuestion(direction) {
  session = {
    ...session,
    currentIndex: session.currentIndex + direction
  };
  renderQuestion();
}

function renderInsights(container) {
  container.textContent = "";
  buildSessionInsights(session, stats).forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    container.appendChild(item);
  });
}

export function startQuiz(categoryId, pack, questionStats) {
  stats = questionStats;
  questions = pack.questions
    .filter((question) => question.categoryId === categoryId)
    .slice(0, 5);

  if (questions.length === 0) questions = pack.questions.slice(0, 5);

  session = createSession(categoryId, questions);
  document.querySelector("[data-next-question]").addEventListener("click", () => {
    if (session.currentIndex >= session.total - 1) {
      session = { ...session, currentIndex: session.total };
      renderResult();
      return;
    }
    moveQuestion(1);
  });
  document.querySelector("[data-prev-question]").addEventListener("click", () => {
    if (session.currentIndex > 0) moveQuestion(-1);
  });
  renderQuestion();
}
