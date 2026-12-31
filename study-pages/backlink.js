// Back-link pill for standalone study pages (2026-12-31, Robb: study pages
// open full-page instead of inside the app's iframe box). One fixed anchor,
// bottom-right so it never collides with a page's sticky top nav. The page
// itself stays static, network-free and storage-free; this script only adds
// the anchor. Subject + category come from the script tag's data attributes.
// ?from= on the page URL records where the visitor came from (study tile =
// "study", progress/tools = "progress"); the back-link returns there
// (2026-12-31, Robb: "take me back to where I came from"). Default: progress.
(function () {
  var s = document.currentScript;
  if (!s) return;
  var subject = s.getAttribute("data-subject");
  var category = s.getAttribute("data-category");
  if (!subject || !category) return;
  var from = new URLSearchParams(location.search).get("from") === "study" ? "study" : "progress";
  var a = document.createElement("a");
  a.href = "../index.html?subject=" + encodeURIComponent(subject) +
    "&study=" + encodeURIComponent(category) + "&from=" + from;
  a.textContent = "\u2190 SO Prep";
  a.setAttribute("aria-label", "Back to SO Prep");
  a.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:999;" +
    "padding:9px 16px;border-radius:999px;background:rgba(15,23,42,.82);" +
    "color:#fff;text-decoration:none;font:600 14px/1 system-ui,sans-serif;" +
    "backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25);" +
    "box-shadow:0 2px 10px rgba(0,0,0,.35)";
  document.body.appendChild(a);
})();