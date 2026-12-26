import { loadAnatomy3d } from "../app/content-loader.js";
import { localize } from "../i18n/content-text.js";
import { t } from "../i18n/locale.js";

export async function renderAnatomy3d(root, categoryId) {
  const data = await loadAnatomy3d(categoryId);
  const stage = root.querySelector("[data-structure-stage]");
  const labels = root.querySelector("[data-structure-labels]");
  const hint = root.querySelector("[data-structure-hint]");

  stage.textContent = "";
  labels.textContent = "";
  stage.appendChild(createStructure(data.shape));
  stage.appendChild(createPreviewLabels(data.labels));

  data.labels.forEach((label) => {
    const button = document.createElement("button");
    button.className = "label-button";
    button.type = "button";
    button.textContent = label.term;
    button.addEventListener("click", () => {
      stage.querySelector("[data-active-term]").textContent = label.term;
      hint.textContent = localize(label.hint);
    });
    labels.appendChild(button);
  });
}

function createPreviewLabels(labels) {
  const list = document.createElement("div");
  list.className = "structure-preview-labels";
  list.setAttribute("aria-label", "Visible 3D labels");

  labels.slice(0, 4).forEach((label) => {
    const item = document.createElement("span");
    item.textContent = label.term;
    list.appendChild(item);
  });

  return list;
}

function createStructure(shape) {
  const shell = document.createElement("div");
  shell.className = `structure-3d ${shape}`;

  const core = document.createElement("div");
  core.className = "structure-core";

  const label = document.createElement("strong");
  label.dataset.activeTerm = "";
  label.textContent = t("rotateSelect");

  createDetails(shape).forEach((detail) => core.appendChild(detail));
  core.appendChild(label);
  shell.appendChild(core);
  return shell;
}

function createDetails(shape) {
  if (shape === "reproductive") {
    return [
      ["aorta", "Uterus"],
      ["vessel-left", "Ovary"],
      ["vessel-right", "Testis"],
      ["valve-plane", "Prostate"]
    ].map(([className, text]) => createDetail(className, text));
  }

  if (shape !== "heart") return [];

  const details = [
    ["aorta", "Aorta"],
    ["vessel-left", "Vena cava"],
    ["vessel-right", "Pulmonary"],
    ["valve-plane", "Valves"]
  ];

  return details.map(([className, text]) => createDetail(className, text));
}

function createDetail(className, text) {
  const detail = document.createElement("span");
  detail.className = `structure-detail ${className}`;
  detail.textContent = text;
  return detail;
}
