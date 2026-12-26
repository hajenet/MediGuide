import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const SOURCE_EXTENSIONS = new Set([".html", ".css", ".js", ".json"]);
const SKIP_DIRS = new Set([".git", "node_modules"]);
const SKIP_FILES = new Set(["package-lock.json"]);
const MAX_SOURCE_LINES = 500;

function getExtension(filePath) {
  const match = filePath.match(/\.[^.]+$/);
  return match ? match[0] : "";
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (!SKIP_DIRS.has(entry)) walk(path, files);
    } else {
      files.push(path);
    }
  }
  return files;
}

function relative(path) {
  return path.replace(`${ROOT}\\`, "").replaceAll("\\", "/");
}

function checkBom(filePath, errors) {
  const buffer = readFileSync(filePath);
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    errors.push(`${relative(filePath)} has UTF-8 BOM`);
  }
}

function checkLineCount(filePath, errors) {
  if (SKIP_FILES.has(relative(filePath))) return;
  if (!SOURCE_EXTENSIONS.has(getExtension(filePath))) return;
  const text = readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/).length;
  if (lines > MAX_SOURCE_LINES) {
    errors.push(`${relative(filePath)} has ${lines} lines`);
  }
}

const errors = [];
for (const file of walk(ROOT)) {
  checkBom(file, errors);
  checkLineCount(file, errors);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Project check passed: no UTF-8 BOM and source files are under 500 lines.");
