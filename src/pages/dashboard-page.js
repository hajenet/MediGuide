import { renderShell, mountWarning } from "../app/shell.js";
import { renderDashboard } from "../dashboard/dashboard-renderer.js";

document.querySelector("[data-shell]").outerHTML = renderShell("dashboard");
mountWarning();
renderDashboard().catch((error) => {
  document.querySelector("[data-page-error]").textContent = error.message;
});
