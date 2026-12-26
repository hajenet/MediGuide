import { getLocale } from "./locale.js";

export function localize(value) {
  if (!value || typeof value !== "object") return value || "";
  const locale = getLocale();
  return value[locale] || value.en || "";
}
