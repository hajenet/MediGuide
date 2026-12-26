const AD_STORAGE_KEY = "mediguide.mvp.ad.dismissed.v1";

export function renderBottomAd(container, placement = "bottom-banner") {
  if (!container || localStorage.getItem(AD_STORAGE_KEY) === placement) return;
  container.textContent = "";

  const ad = document.createElement("aside");
  ad.className = "ad-card";
  ad.setAttribute("aria-label", "Sample advertisement");

  const label = document.createElement("span");
  label.className = "ad-label";
  label.textContent = "Sample Ad";

  const copy = document.createElement("p");
  copy.textContent = "Medical English flashcards - ad placement preview";

  const close = document.createElement("button");
  close.type = "button";
  close.className = "ad-close";
  close.textContent = "Hide";
  close.addEventListener("click", () => {
    localStorage.setItem(AD_STORAGE_KEY, placement);
    ad.remove();
  });

  ad.append(label, copy, close);
  container.appendChild(ad);
}

export function showInterstitialAd() {
  if (document.querySelector(".ad-modal")) return;

  const modal = document.createElement("div");
  modal.className = "ad-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");

  const panel = document.createElement("div");
  panel.className = "ad-modal-panel";

  const label = document.createElement("span");
  label.className = "ad-label";
  label.textContent = "Sample Interstitial";

  const title = document.createElement("h2");
  title.textContent = "Study break";

  const body = document.createElement("p");
  body.textContent = "This previews where a future full-screen ad may appear between quiz steps.";

  const close = document.createElement("button");
  close.type = "button";
  close.className = "button";
  close.textContent = "Continue";
  close.addEventListener("click", () => modal.remove());

  panel.append(label, title, body, close);
  modal.appendChild(panel);
  document.body.appendChild(modal);
}
