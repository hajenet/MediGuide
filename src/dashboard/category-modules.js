import { localize } from "../i18n/content-text.js";

const MODULES = [
  {
    id: "quiz",
    title: "Quiz",
    description: {
      en: "Short English medical term questions",
      ko: "짧은 영어 의학용어 문제"
    },
    href: "./quiz.html"
  },
  {
    id: "2d",
    title: "2D SVG",
    description: {
      en: "Label anatomy parts on a simple diagram",
      ko: "단순 도식에서 anatomy part 라벨 연결"
    },
    href: "./anatomy-2d.html"
  },
  {
    id: "3d",
    title: "3D Structure",
    description: {
      en: "Review spatial terms with a rotating structure",
      ko: "회전 구조로 위치와 영어 용어 복습"
    },
    href: "./anatomy-3d.html"
  }
];

export function getCategoryModules(category) {
  return MODULES.filter((module) => category.features.includes(module.id)).map((module) => ({
    ...module,
    href: `${module.href}?id=${encodeURIComponent(category.id)}`
  }));
}

export function createModuleLink(module) {
  const link = document.createElement("a");
  link.className = "card module-card";
  link.href = module.href;

  const title = document.createElement("h3");
  title.textContent = module.title;

  const description = document.createElement("p");
  description.textContent = localize(module.description);

  link.append(title, description);
  return link;
}
