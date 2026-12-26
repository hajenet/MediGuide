import { mountWarning, renderShell } from "../app/shell.js";

const active = document.body.dataset.activePage || "pricing";

document.querySelector("[data-shell]").outerHTML = renderShell(active);
mountWarning();
