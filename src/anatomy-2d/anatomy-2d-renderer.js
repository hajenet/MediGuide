import { loadAnatomy2d } from "../app/content-loader.js";
import { localize } from "../i18n/content-text.js";
import { t } from "../i18n/locale.js";

const NS = "http://www.w3.org/2000/svg";

export async function renderAnatomy2d(root, categoryId) {
  const data = await loadAnatomy2d(categoryId);
  const canvas = root.querySelector("[data-anatomy-canvas]");
  const labels = root.querySelector("[data-anatomy-labels]");
  const selected = root.querySelector("[data-selected-label]");
  const hint = root.querySelector("[data-anatomy-hint]");
  const tip = root.querySelector("[data-term-tip]");
  const tipButton = root.querySelector("[data-term-tip-button]");

  canvas.textContent = "";
  labels.textContent = "";
  canvas.appendChild(createDiagram(data));

  data.labels.forEach((label) => {
    const button = document.createElement("button");
    button.className = "label-button";
    button.type = "button";
    button.textContent = label.term;
    button.addEventListener("click", () => selectLabel(root, label));
    labels.appendChild(button);
  });

  selected.textContent = t("chooseLabel");
  hint.textContent = "";
  if (tip) tip.textContent = "";
  if (tipButton) tipButton.classList.add("hidden");
}

function createDiagram(data) {
  const svg = svgNode("svg", {
    width: "220",
    height: "180",
    viewBox: "0 0 220 180",
    role: "img",
    "aria-label": data.title
  });

  drawShape(svg, data.shape);
  data.labels.forEach((label) => {
    const marker = svgNode("circle", {
      class: "anatomy-marker",
      "data-label-id": label.id,
      cx: label.x,
      cy: label.y,
      r: 8
    });
    marker.addEventListener("click", () => {
      const event = new CustomEvent("anatomy-label", { bubbles: true, detail: label });
      marker.dispatchEvent(event);
    });
    svg.appendChild(marker);
  });

  svg.addEventListener("anatomy-label", (event) => {
    selectLabel(document, event.detail);
  });
  return svg;
}

function drawShape(svg, shape) {
  if (shape === "heart") drawHeart(svg);
  else if (shape === "lungs") drawLungs(svg);
  else if (shape === "kidneys") drawKidneys(svg);
  else if (shape === "reproductive") drawReproductive(svg);
  else drawLocked(svg);
}

function drawHeart(svg) {
  svg.append(
    svgNode("path", { d: "M110 18 C124 20 132 30 130 44 C122 38 116 36 110 36 C104 36 98 38 90 44 C88 30 96 20 110 18 Z", fill: "#c83f3c" }),
    svgNode("path", { d: "M65 24 C48 30 44 46 54 58 C62 50 70 46 82 44 C80 34 74 28 65 24 Z", fill: "#8db6dc" }),
    svgNode("path", { d: "M155 24 C172 30 176 46 166 58 C158 50 150 46 138 44 C140 34 146 28 155 24 Z", fill: "#8db6dc" }),
    svgNode("path", {
      d: "M110 160 C40 112 20 70 48 36 C72 8 102 26 110 48 C118 26 148 8 172 36 C200 70 180 112 110 160 Z",
      fill: "#e85d5a"
    }),
    svgNode("path", { d: "M110 48 L110 150", stroke: "#fff", "stroke-width": 5, opacity: 0.75 }),
    svgNode("path", { d: "M62 92 C80 92 96 104 106 122", stroke: "#fff", "stroke-width": 4, opacity: 0.55, fill: "none" }),
    svgNode("path", { d: "M158 92 C140 92 124 104 114 122", stroke: "#fff", "stroke-width": 4, opacity: 0.55, fill: "none" }),
    svgNode("circle", { cx: 78, cy: 64, r: 18, fill: "#f79a8b" }),
    svgNode("circle", { cx: 142, cy: 64, r: 18, fill: "#c83f3c" })
  );
}

function drawLungs(svg) {
  svg.append(
    svgNode("rect", { x: 103, y: 20, width: 14, height: 64, rx: 7, fill: "#6ca6b7" }),
    svgNode("path", { d: "M103 78 C76 52 46 64 42 102 C38 142 70 160 99 132 Z", fill: "#79c6d6" }),
    svgNode("path", { d: "M117 78 C144 52 174 64 178 102 C182 142 150 160 121 132 Z", fill: "#5fb5c8" }),
    svgNode("path", { d: "M110 76 L80 110 M110 76 L140 110", stroke: "#fff", "stroke-width": 5, opacity: 0.8 })
  );
}

function drawKidneys(svg) {
  svg.append(
    svgNode("path", { d: "M72 28 C40 40 42 112 70 126 C92 138 104 112 88 94 C76 80 100 48 72 28 Z", fill: "#8e72d6" }),
    svgNode("path", { d: "M148 28 C180 40 178 112 150 126 C128 138 116 112 132 94 C144 80 120 48 148 28 Z", fill: "#7569c7" }),
    svgNode("path", { d: "M84 116 C92 132 98 144 110 144 C122 144 128 132 136 116", fill: "none", stroke: "#6d7aa8", "stroke-width": 5 }),
    svgNode("ellipse", { cx: 110, cy: 142, rx: 24, ry: 18, fill: "#9aa8df" })
  );
}

function drawReproductive(svg) {
  svg.append(
    svgNode("path", { d: "M84 62 C94 80 126 80 136 62", fill: "none", stroke: "#8a5a83", "stroke-width": 8, "stroke-linecap": "round" }),
    svgNode("circle", { cx: 58, cy: 72, r: 18, fill: "#c995d0" }),
    svgNode("circle", { cx: 162, cy: 72, r: 18, fill: "#c995d0" }),
    svgNode("path", { d: "M92 76 C88 104 94 128 110 138 C126 128 132 104 128 76 Z", fill: "#d88eb6" }),
    svgNode("path", { d: "M110 136 L110 162", stroke: "#8a5a83", "stroke-width": 8, "stroke-linecap": "round" }),
    svgNode("ellipse", { cx: 154, cy: 122, rx: 18, ry: 22, fill: "#8fb7df" }),
    svgNode("ellipse", { cx: 130, cy: 118, rx: 16, ry: 12, fill: "#6f9ccc" })
  );
}

function drawLocked(svg) {
  svg.append(
    svgNode("rect", { x: 60, y: 74, width: 100, height: 70, rx: 10, fill: "#d8c9df" }),
    svgNode("path", { d: "M82 74 C82 34 138 34 138 74", fill: "none", stroke: "#8a5a83", "stroke-width": 10 }),
    svgNode("circle", { cx: 110, cy: 108, r: 9, fill: "#8a5a83" })
  );
}

function selectLabel(root, label) {
  root.querySelectorAll(".anatomy-marker").forEach((marker) => {
    marker.classList.toggle("active", marker.dataset.labelId === label.id);
  });
  root.querySelector("[data-selected-label]").textContent = label.term;
  root.querySelector("[data-anatomy-hint]").textContent = localize(label.hint);

  const tip = root.querySelector("[data-term-tip]");
  const tipButton = root.querySelector("[data-term-tip-button]");
  if (!tip || !tipButton) return;

  tip.textContent = "";
  tipButton.classList.toggle("hidden", !label.tip);
  tipButton.onclick = () => {
    tip.textContent = localize(label.tip);
  };
}

function svgNode(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}
