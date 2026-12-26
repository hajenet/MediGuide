import { mountWarning, renderLanguageField } from "../app/shell.js";
import { getLocale, t } from "../i18n/locale.js";

const textTargets = {
  "[data-nav-sources]": "sources",
  "[data-nav-plans]": "plans",
  "[data-open-app]": "openApp",
  "[data-landing-tag]": "landingTag",
  "[data-landing-intro]": "landingIntro",
  "[data-start-today]": "startToday",
  "[data-try-quiz]": "tryQuiz",
  "[data-preview-today-title]": "today",
  "[data-preview-today-body]": "previewToday",
  "[data-progress-title]": "progressPreview",
  "[data-structure-body]": "structurePreview",
  "[data-install-title]": "installLanding",
  "[data-install-body]": "installLandingBody",
  "[data-reels-title]": "reelsPlan",
  "[data-reels-body]": "reelsPlanBody",
  "[data-shorts-title]": "shortsPlan",
  "[data-shorts-body]": "shortsPlanBody"
};

document.documentElement.lang = getLocale();

const languageSlot = document.querySelector("[data-language-slot]");
if (languageSlot) {
  languageSlot.innerHTML = renderLanguageField();
}

Object.entries(textTargets).forEach(([selector, key]) => {
  const node = document.querySelector(selector);
  if (node) node.textContent = t(key);
});

mountWarning("./pages/sources.html");
