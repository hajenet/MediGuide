import { existsSync, readFileSync } from "node:fs";

const REQUIRED_CATEGORY_IDS = ["cardiovascular", "respiratory", "urinary", "reproductive"];

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function validateQuestion(question, packId) {
  assert(question.id, `${packId} question missing id`);
  assert(question.categoryId, `${question.id} missing categoryId`);
  assert(question.prompt, `${question.id} missing prompt`);
  assert(Array.isArray(question.options) && question.options.length >= 2, `${question.id} options invalid`);
  assert(question.answerIndex >= 0 && question.answerIndex < question.options.length, `${question.id} answer invalid`);
  assert(question.rationale, `${question.id} missing rationale`);
}

function validateAnatomy(path, categoryId, mode) {
  assert(existsSync(path), `${categoryId} missing ${mode} anatomy file`);
  const anatomy = readJson(path);
  assert(anatomy.categoryId === categoryId, `${path} categoryId mismatch`);
  assert(anatomy.title, `${path} missing title`);
  assert(anatomy.shape, `${path} missing shape`);
  assert(Array.isArray(anatomy.labels) && anatomy.labels.length >= 1, `${path} labels invalid`);

  anatomy.labels.forEach((label) => {
    assert(label.id, `${path} label missing id`);
    assert(label.term, `${path} label missing term`);
    assert(label.hint, `${path} label missing hint`);
    if (mode === "2d") {
      assert(Number.isFinite(label.x) && Number.isFinite(label.y), `${path} label coordinate invalid`);
    }
  });
}

const categories = readJson("content/categories.json");
const catalog = readJson("content/catalog.json");
const stats = readJson("content/stats/question-stats.json");
const categoryIds = categories.map((category) => category.id);

REQUIRED_CATEGORY_IDS.forEach((id) => {
  assert(categoryIds.includes(id), `Missing category ${id}`);
  assert(stats.category[id], `Missing stats category ${id}`);
});

categories.forEach((category) => {
  assert(category.questionPack, `${category.id} missing questionPack`);
  assert(catalog.packs.some((pack) => pack.id === category.questionPack), `${category.questionPack} missing from catalog`);

  const packPath = `content/packs/${category.questionPack}.json`;
  assert(existsSync(packPath), `${category.id} missing pack file`);
  const pack = readJson(packPath);
  assert(pack.categoryId === category.id, `${pack.id} categoryId mismatch`);
  assert(Array.isArray(pack.questions) && pack.questions.length >= 1, `${pack.id} needs questions`);

  pack.questions.forEach((question) => {
    validateQuestion(question, pack.id);
    assert(stats.questions[question.id], `${question.id} missing stats`);
  });

  validateAnatomy(`content/anatomy/${category.id}/2d.json`, category.id, "2d");
  validateAnatomy(`content/anatomy/${category.id}/3d.json`, category.id, "3d");
});

console.log("Content validation passed.");
