import { getLocale } from "../i18n/locale.js";
import { localize } from "../i18n/content-text.js";

export function getCategoryTitle(category) {
  return getLocale() === "ko" ? category.titleKo : category.title;
}

export function getCategorySubtitle(category) {
  return localize(category.subtitle);
}
