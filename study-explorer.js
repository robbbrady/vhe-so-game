/* study-explorer.js — vibrant, interactive category study pages.
 *
 * Registers per-category "explorers" that renderStudy() in app.js mounts at the
 * top of a study page when one exists for "<subjectId>:<category>". Each
 * explorer is a pure view: it reads the category's study facts + question bank
 * and renders clickable SVG scenes. It never touches progress/rewards/session
 * stores, so the Guest zero-writes invariant holds automatically.
 *
 * Registered here: starry-starry-night : Earth, Moon & Sun — the "Sky Lab".
 * The other 14 categories are configured in explorer-data.js (loaded right
 * after this file) through the VHSOExplorerKit.regSpots() spot-explorer
 * template below. This file is the rendering engine; that file is the content.
 */
(function () {
  "use strict";

  var REG = {};
  window.VHSOExplorers = REG;

  /* ---------- tiny DOM helper (same shape as app.js's el) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] == null) return;
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.indexOf("on") === 0) n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  /* ---------- content lookups (facts come from the study file, questions from the bank) ---------- */
  function factMatch(facts, re) {
    for (var i = 0; i < (facts || []).length; i++) if (re.test(facts[i].text)) return facts[i];
    return null;
  }
  function topicQs(questions, topic) {
    return (questions || []).filter(function (q) { return q.topic === topic; });
  }
  function qsById(questions, id) {
    for (var i = 0; i < (questions || []).length; i++) if (questions[i].id === id) return questions[i];
    return null;
  }

  /* ---------- shared UI bits ---------- */
  function gotoCard(qid) {
    var node = document.getElementById("fc-" + qid);
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    node.classList.add("flash");
    setTimeout(function () { node.classList.remove("flash"); }, 1800);
  }

  function qChip(q) {
    return el("button", { class: "chip qchip", "aria-label": "Jump to flip card: " + q.question,
      onclick: function () { gotoCard(q.id); } }, ["🎯 " + q.question]);
  }

  function srcLine(f) {
    if (!f || !f.url) return null;
    return el("p", { class: "src" }, ["Source: ",
      el("a", { href: f.url, target: "_blank", rel: "noopener noreferrer", text: f.source })]);
  }

  function factBlock(f) {
    if (!f) return null;
    return el("div", { class: "factline" }, [el("p", { text: f.text }), srcLine(f)]);
  }

  function qSrcLine(q) {
    if (!q || !q.url || !/^https?:\/\//.test(q.url)) return null;
    return el("p", { class: "src" }, ["Source: ",
      el("a", { href: q.url, target: "_blank", rel: "noopener noreferrer", text: q.source })]);
  }

  function stage(svgInner, label, viewBox) {
    var d = el("div", { class: "stage" });
    d.innerHTML = '<svg viewBox="' + (viewBox || "0 0 640 400") + '" role="img" aria-label="' + esc(label) + '">' + svgInner + "</svg>";
    return d;
  }

  function hotspots(root, onPick) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-part]"), function (g) {
      g.setAttribute("role", "button");
      g.setAttribute("tabindex", "0");
      if (!g.getAttribute("aria-label")) g.setAttribute("aria-label", g.getAttribute("data-part"));
      g.addEventListener("click", function () { onPick(g.getAttribute("data-part")); });
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPick(g.getAttribute("data-part")); }
      });
    });
  }

  function markSelected(root, part) {
    Array.prototype.forEach.call(root.querySelectorAll("[data-part]"), function (g) {
      g.classList.toggle("selected", g.getAttribute("data-part") === part);
    });
  }

  /* ---------- SVG art helpers ---------- */
  // Mostly-white starfield with occasional gold/blue/violet stars; ~18% twinkle.
  function stars(seed, n, h) {
    var s = seed >>> 0, out = "";
    var tints = ["#fff", "#fff", "#fff", "#fff", "#ffd97a", "#9fc4ff", "#c9a7ff"];
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = 0; i < n; i++) {
      var tint = tints[Math.floor(rnd() * tints.length)];
      var tw = rnd() < 0.18 ? ' class="tw" style="animation-delay:' + (rnd() * 3).toFixed(1) + 's"' : "";
      out += '<circle' + tw + ' cx="' + (rnd() * 640).toFixed(1) + '" cy="' + (rnd() * (h || 400)).toFixed(1) +
        '" r="' + (0.8 + rnd() * 1.5).toFixed(1) + '" fill="' + tint + '" opacity="' + (0.25 + rnd() * 0.55).toFixed(2) + '"/>';
    }
    return out;
  }

  function sunDefs(p) {
    return '<defs>' +
      '<radialGradient id="' + p + '-body"><stop offset="0%" stop-color="#fffbe0"/><stop offset="45%" stop-color="#ffdf6b"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient>' +
      '<radialGradient id="' + p + '-glow"><stop offset="0%" stop-color="#ffc83c" stop-opacity=".75"/><stop offset="60%" stop-color="#ff9d3b" stop-opacity=".25"/><stop offset="100%" stop-color="#ff9d3b" stop-opacity="0"/></radialGradient>' +
      '</defs>';
  }

  function sunG(x, y, r, p, glow) {
    return '<g>' +
      (glow === false ? "" :
        '<circle class="glow" cx="' + x + '" cy="' + y + '" r="' + (r * 1.7).toFixed(0) + '" fill="url(#' + p + '-glow)"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 1.22).toFixed(0) + '" fill="none" stroke="#ffd54a" stroke-opacity=".3" stroke-width="4"/>') +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + p + '-body)"/>' +
      '<circle cx="' + (x - r * 0.22).toFixed(0) + '" cy="' + (y - r * 0.28).toFixed(0) + '" r="' + (r * 0.45).toFixed(0) + '" fill="#fff" opacity=".3"/>' +
      '</g>';
  }

  function earthG(x, y, r) {
    return '<g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 3).toFixed(0) + '" fill="none" stroke="rgba(143,193,255,.35)" stroke-width="5"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#2e6bd8" stroke="#8fc1ff" stroke-width="1.5"/>' +
      '<ellipse cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.3) + '" rx="' + (r * 0.42) + '" ry="' + (r * 0.26) + '" fill="#46b455" transform="rotate(-18 ' + (x - r * 0.35) + ' ' + (y - r * 0.3) + ')"/>' +
      '<ellipse cx="' + (x + r * 0.3) + '" cy="' + (y + r * 0.35) + '" rx="' + (r * 0.36) + '" ry="' + (r * 0.22) + '" fill="#3fa34d" transform="rotate(14 ' + (x + r * 0.3) + ' ' + (y + r * 0.35) + ')"/>' +
      '<ellipse cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.42) + '" rx="' + (r * 0.5) + '" ry="' + (r * 0.2) + '" fill="#fff" opacity=".18" transform="rotate(-24 ' + (x - r * 0.3) + ' ' + (y - r * 0.42) + ')"/>' +
      '</g>';
  }

  function moonG(x, y, r) {
    return '<g>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#d7dbe4" stroke="#aab0be" stroke-width="1.5"/>' +
      '<circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.25) + '" r="' + (r * 0.22) + '" fill="#b0b5c2" stroke="#c8cdd8" stroke-width="1"/>' +
      '<circle cx="' + (x + r * 0.35) + '" cy="' + (y + r * 0.3) + '" r="' + (r * 0.16) + '" fill="#b0b5c2" stroke="#c8cdd8" stroke-width=".8"/>' +
      '</g>';
  }

  /* ---------- moon phase data + lit-path math ---------- */
  // frac = lit fraction; waxing = lit side faces right (seen from Earth, N hemisphere).
  // Orbit positions in the machine: screen angle 180°+45°·i (i=0 → left, toward the Sun = New).
  var PHASES = [
    { name: "New Moon", emoji: "🌑", frac: 0, waxing: true,
      desc: "The Moon is between Earth and the Sun. Its lit side faces away from us, so from the ground we see nothing at all." },
    { name: "Waxing Crescent", emoji: "🌒", frac: 0.146, waxing: true,
      desc: "A thin sliver appears on the right. Waxing means the lit part is growing night by night." },
    { name: "First Quarter", emoji: "🌓", frac: 0.5, waxing: true,
      desc: "Half lit on the right — the Moon is one quarter of the way through its cycle." },
    { name: "Waxing Gibbous", emoji: "🌔", frac: 0.854, waxing: true,
      desc: "More than half lit and still growing toward full." },
    { name: "Full Moon", emoji: "🌕", frac: 1, waxing: true,
      desc: "Earth is between the Sun and Moon, so the whole lit face points at us." },
    { name: "Waning Gibbous", emoji: "🌖", frac: 0.854, waxing: false,
      desc: "The lit part starts shrinking. Waning means shrinking." },
    { name: "Last Quarter", emoji: "🌗", frac: 0.5, waxing: false,
      desc: "Half lit on the left — three quarters of the way around." },
    { name: "Waning Crescent", emoji: "🌘", frac: 0.146, waxing: false,
      desc: "A thin sliver on the left before the cycle starts over at New Moon." }
  ];

  // SVG path for the LIT portion of a moon disc (terminator = elliptical arc).
  function phaseLitPath(cx, cy, r, frac, waxing) {
    if (frac <= 0.004) return "";
    var a = (r * Math.abs(1 - 2 * frac)).toFixed(2);
    if (waxing) {
      return "M " + cx + " " + (cy - r) + " A " + r + " " + r + " 0 0 1 " + cx + " " + (cy + r) +
        " A " + a + " " + r + " 0 0 " + (frac < 0.5 ? 0 : 1) + " " + cx + " " + (cy - r) + " Z";
    }
    return "M " + cx + " " + (cy - r) + " A " + r + " " + r + " 0 0 0 " + cx + " " + (cy + r) +
      " A " + a + " " + r + " 0 0 " + (frac < 0.5 ? 1 : 0) + " " + cx + " " + (cy - r) + " Z";
  }

  function bigMoonSvg(frac, waxing) {
    var lit = phaseLitPath(60, 60, 52, frac, waxing);
    return '<svg viewBox="0 0 120 120" width="104" height="104" role="img" aria-label="Moon as seen from Earth">' +
      '<circle cx="60" cy="60" r="52" fill="#23283a" stroke="#3a4158" stroke-width="2"/>' +
      (lit ? '<path d="' + lit + '" fill="#ffe9a0"/>' : "") +
      "</svg>";
  }

  /* ---------- station 1: orbit explorer (sun / earth / moon / orbit hotspots) ---------- */
  function orbitStation(facts, qs) {
    var card = el("div", { class: "card xpl-card" }, [
      el("h2", { text: "🌞 Orbit Explorer", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Tap the Sun, Earth, Moon or the dashed orbit to see what they're all about." })]);
    var inner = stars(7, 46) + sunDefs("ox") +
      '<polygon points="140,150 140,250 390,222 390,178" fill="#ffd54a" opacity=".06"/>' +
      '<ellipse data-part="orbit" aria-label="Earth orbit" cx="140" cy="200" rx="250" ry="140" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2" stroke-dasharray="3 9"/>' +
      '<ellipse data-part="orbit" aria-label="Earth orbit hit area" cx="140" cy="200" rx="250" ry="140" fill="none" stroke="rgba(0,0,0,0)" stroke-width="26"/>' +
      '<g data-part="sun" aria-label="The Sun">' +
      '<circle cx="140" cy="200" r="88" fill="rgba(0,0,0,0)"/>' + sunG(140, 200, 55, "ox") + "</g>" +
      '<circle cx="390" cy="200" r="52" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.5" stroke-dasharray="2 6"/>' +
      '<g data-part="earth" aria-label="Earth">' +
      '<circle cx="390" cy="200" r="34" fill="rgba(0,0,0,0)"/>' + earthG(390, 200, 27) + "</g>" +
      '<g data-part="moon" aria-label="The Moon">' +
      '<circle cx="424" cy="162" r="20" fill="rgba(0,0,0,0)"/>' + moonG(424, 162, 11) + "</g>" +
      '<text class="slabel" x="140" y="286" text-anchor="middle">Sun</text>' +
      '<text class="slabel" x="390" y="262" text-anchor="middle">Earth</text>' +
      '<text class="slabel" x="452" y="140" text-anchor="middle">Moon</text>' +
      '<text class="slabel" x="255" y="352" text-anchor="middle" fill="#ffd97a">orbit = one trip around the Sun</text>';
    var st = stage(inner, "Sun, Earth and Moon with the Moon orbiting Earth");
    var panel = el("div", { class: "panel", "aria-live": "polite" });
    var sunFact = factMatch(facts, /8\.3 minutes/);
    var lockFact = factMatch(facts, /tidally locked/);
    var qRot = qsById(qs, "r041"), qRev = qsById(qs, "r042"), qLeap = qsById(qs, "r043");
    var PART_COLORS = { sun: "#ffc83c", earth: "#5b9dff", moon: "#cfd6e4", orbit: "#b892ff" };

    function pick(part) {
      card.style.setProperty("--xpc", PART_COLORS[part] || "#ffc83c");
      markSelected(st, part);
      panel.textContent = "";
      if (part === "sun") {
        panel.appendChild(el("h3", { text: "☀️ The Sun" }));
        panel.appendChild(el("p", { text: "The Sun is a star — an ordinary middle-sized one that looks brilliant only because it's our closest. There are stars in the night sky that are much bigger; they just look tiny because they are unimaginably far away." }));
        panel.appendChild(factBlock(sunFact));
      } else if (part === "earth") {
        panel.appendChild(el("h3", { text: "🌍 Earth — spin and orbit" }));
        if (qRot) panel.appendChild(el("p", { text: "Day & night: " + qRot.explanation }));
        if (qRev) panel.appendChild(el("p", { text: qRev.explanation }));
        panel.appendChild(qSrcLine(qRot || qRev));
        [qRot, qRev].forEach(function (q) { if (q) panel.appendChild(qChip(q)); });
      } else if (part === "moon") {
        panel.appendChild(el("h3", { text: "🌙 The Moon" }));
        if (lockFact) panel.appendChild(el("p", { text: lockFact.text }));
        panel.appendChild(srcLine(lockFact));
        panel.appendChild(el("p", { text: "The Moon also puts on a light show — scroll down to the Moon Phase Machine and play with it!" }));
        var qFace = qsById(qs, "r051"); if (qFace) panel.appendChild(qChip(qFace));
      } else if (part === "orbit") {
        panel.appendChild(el("h3", { text: "🛰 Earth's orbit" }));
        if (qRev) panel.appendChild(el("p", { text: qRev.explanation }));
        if (qLeap) panel.appendChild(el("p", { text: qLeap.explanation }));
        panel.appendChild(qSrcLine(qRev || qLeap));
        [qRev, qLeap].forEach(function (q) { if (q) panel.appendChild(qChip(q)); });
      }
    }
    hotspots(st, pick);
    card.appendChild(st);
    card.appendChild(panel);
    pick("sun");
    return card;
  }

  /* ---------- station 2: moon phase machine ---------- */
  function phasesStation(facts, qs) {
    var card = el("div", { class: "card xpl-card" }, [
      el("h2", { text: "🌒 Moon Phase Machine", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "The Sun lights half of the Moon all the time. Tap a position around the orbit (or an emoji button) to see what that half looks like from Earth." })]);
    var CX = 320, CY = 200, R = 125;
    var inner = stars(11, 40) + sunDefs("ph") +
      '<polygon points="55,162 55,238 320,232 320,168" fill="#ffd54a" opacity=".05"/>' +
      sunG(55, 200, 42, "ph") +
      '<circle cx="' + CX + '" cy="' + CY + '" r="' + R + '" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5" stroke-dasharray="3 8"/>' +
      '<line id="ph-line" x1="' + (CX + 30) + '" y1="' + CY + '" x2="' + (CX + R - 16) + '" y2="' + CY + '" stroke="#f2b632" stroke-width="2" stroke-dasharray="4 6" opacity=".65" transform="rotate(180 ' + CX + ' ' + CY + ')"/>' +
      earthG(CX, CY, 24) + '<text class="slabel" x="' + CX + '" y="' + (CY + 44) + '" text-anchor="middle">Earth</text>';
    PHASES.forEach(function (p, i) {
      var th = (180 + 45 * i) * Math.PI / 180;
      var px = CX + R * Math.cos(th), py = CY + R * Math.sin(th);
      var litLeft = "M " + px.toFixed(1) + " " + (py - 13).toFixed(1) + " A 13 13 0 0 0 " + px.toFixed(1) + " " + (py + 13).toFixed(1) + " Z";
      inner += '<g data-part="ph' + i + '" aria-label="' + esc(p.name) + '">' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="27" fill="rgba(0,0,0,0)"/>' +
        '<circle class="sel-ring" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="22" fill="none" stroke-width="3"/>' +
        '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="13" fill="#3a4152" stroke="#565e75" stroke-width="1"/>' +
        '<path d="' + litLeft + '" fill="#ffe9a0"/>' +
        '<text class="semoji" x="' + px.toFixed(1) + '" y="' + (py + 40).toFixed(1) + '" text-anchor="middle">' + p.emoji + "</text>" +
        "</g>";
    });
    inner += '<text class="slabel" x="320" y="26" text-anchor="middle">☀️ Sun light always comes from this side</text>';
    var st = stage(inner, "Moon orbiting Earth with the Sun on the left — eight clickable positions");

    var big = el("div", { class: "bigmoon" });
    var panel = el("div", { class: "panel", "aria-live": "polite" });
    var phasesFact = factMatch(facts, /29\.5 days/);
    var timer = null;
    // color identity per phase: new = slate, waxing = warm gold, full = bright, waning = cool
    var PH_COLORS = ["#8b93a8", "#ffd66b", "#ffd66b", "#ffd66b", "#ffe9a0", "#a8c4ff", "#a8c4ff", "#a8c4ff"];

    function pick(i) {
      var p = PHASES[i];
      card.style.setProperty("--xpc", PH_COLORS[i]);
      markSelected(st, "ph" + i);
      var line = st.querySelector("#ph-line");
      if (line) line.setAttribute("transform", "rotate(" + (180 + 45 * i) + " " + CX + " " + CY + ")");
      Array.prototype.forEach.call(card.querySelectorAll(".pickrow .chip"), function (c, ci) { c.classList.toggle("on", ci === i); });
      big.innerHTML = bigMoonSvg(p.frac, p.waxing);
      panel.textContent = "";
      panel.appendChild(big);
      panel.appendChild(el("h3", { text: p.emoji + " " + p.name }));
      panel.appendChild(el("p", { text: p.desc }));
      panel.appendChild(factBlock(phasesFact));
      var line2 = el("p", { class: "small muted", text: "From one New Moon to the next: about 29.5 days — that's a month!" });
      panel.appendChild(line2);
      topicQs(qs, "Moon phases").forEach(function (q) { panel.appendChild(qChip(q)); });
    }

    hotspots(st, function (part) { pick(parseInt(part.slice(2), 10)); });

    var pickrow = el("div", { class: "chiprow pickrow" });
    PHASES.forEach(function (p, i) {
      pickrow.appendChild(el("button", { class: "chip", onclick: function () { pick(i); } }, [p.emoji + " " + p.name.replace(" Moon", "")]));
    });
    var playBtn = el("button", { class: "btn secondary", text: "▶ Play the cycle" });
    playBtn.addEventListener("click", function () {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "▶ Play the cycle"; return; }
      var cur = 0;
      var sel = st.querySelector(".selected");
      if (sel) cur = parseInt(sel.getAttribute("data-part").slice(2), 10);
      playBtn.textContent = "⏸ Pause";
      timer = setInterval(function () { cur = (cur + 1) % 8; pick(cur); }, 1100);
      if (card._xplTimer) clearInterval(card._xplTimer);
      card._xplTimer = timer;
    });

    card.appendChild(st);
    card.appendChild(pickrow);
    card.appendChild(el("div", { class: "row", style: "margin-top:10px" }, [playBtn]));
    card.appendChild(panel);
    pick(0);
    return card;
  }

  /* ---------- station 3: eclipse lab ---------- */
  var ECL = [
    { key: "solar", chip: "☀️ Solar eclipse", color: "#ffb020", title: "☀️ Solar eclipse — Sun · Moon · Earth",
      body: "The Moon slides right between Earth and the Sun and its shadow lands on Earth. That's why a solar eclipse can only happen at New Moon — and only in the narrow path where the dark shadow falls." },
    { key: "lunar", chip: "🌕 Lunar eclipse", color: "#ff7a5c", title: "🌕 Lunar eclipse — Sun · Earth · Moon",
      body: "Earth parks itself between the Sun and Moon and Earth's shadow falls on the Moon. This can only happen at Full Moon — and the Moon often turns coppery red while inside the shadow." },
    { key: "tilt", chip: "↗️ Why not monthly?", color: "#b892ff", title: "↗️ The 5° catch — why eclipses are rare",
      body: "The Moon's orbit is tilted about 5°, so at most New Moons the Moon's shadow sails above or below Earth. Eclipses only happen when the lineup is just right." }
  ];

  function eclipseScene(mode) {
    var s = stars(23, 36) + sunDefs("ec");
    if (mode === "solar") {
      s += '<polygon points="80,158 80,242 520,230 520,170" fill="#ffd54a" opacity=".07"/>' +
        '<line x1="80" y1="200" x2="520" y2="200" stroke="rgba(255,255,255,.18)" stroke-width="1.5" stroke-dasharray="4 7"/>' +
        sunG(80, 200, 46, "ec") +
        moonG(300, 200, 16) +
        '<polygon points="300,186 300,214 488,203 488,197" fill="#000" opacity=".55"/>' +
        '<ellipse cx="489" cy="200" rx="5" ry="9" fill="#05070c" opacity=".85"/>' +
        earthG(520, 200, 34) +
        '<text class="slabel" x="80" y="272" text-anchor="middle">Sun</text>' +
        '<text class="slabel" x="300" y="240" text-anchor="middle">Moon</text>' +
        '<text class="slabel" x="520" y="258" text-anchor="middle">Earth</text>' +
        '<text class="slabel" x="320" y="340" text-anchor="middle" fill="#ffd97a">The Moon\u2019s shadow lands on Earth — that\u2019s a solar eclipse!</text>';
    } else if (mode === "lunar") {
      s += '<polygon points="80,158 80,242 520,224 520,176" fill="#ffd54a" opacity=".07"/>' +
        '<line x1="80" y1="200" x2="560" y2="200" stroke="rgba(255,255,255,.18)" stroke-width="1.5" stroke-dasharray="4 7"/>' +
        sunG(80, 200, 46, "ec") +
        earthG(300, 200, 32) +
        '<polygon points="300,170 300,230 620,201 620,199" fill="#000" opacity=".5"/>' +
        '<circle cx="520" cy="200" r="16" fill="#a34a2e" stroke="#c96a3f" stroke-width="2"/>' +
        '<circle cx="515" cy="195" r="3.5" fill="#7d3620"/>' +
        '<text class="slabel" x="80" y="272" text-anchor="middle">Sun</text>' +
        '<text class="slabel" x="300" y="256" text-anchor="middle">Earth</text>' +
        '<text class="slabel" x="520" y="240" text-anchor="middle">Moon</text>' +
        '<text class="slabel" x="320" y="340" text-anchor="middle" fill="#ffd97a">Earth\u2019s shadow falls on the Moon — and it can turn red!</text>';
    } else {
      s += '<polygon points="80,158 80,242 520,230 520,170" fill="#ffd54a" opacity=".07"/>' +
        '<line x1="80" y1="200" x2="520" y2="200" stroke="rgba(255,255,255,.22)" stroke-width="1.5" stroke-dasharray="4 7"/>' +
        sunG(80, 200, 46, "ec") +
        '<line x1="150" y1="222" x2="470" y2="126" stroke="rgba(255,255,255,.3)" stroke-width="1.5" stroke-dasharray="3 7"/>' +
        moonG(300, 158, 16) +
        '<polygon points="300,146 300,170 492,124 492,116" fill="#000" opacity=".45"/>' +
        earthG(520, 200, 34) +
        '<text class="slabel" x="392" y="120" text-anchor="middle" fill="#ffd97a">~5° tilt</text>' +
        '<text class="slabel" x="80" y="272" text-anchor="middle">Sun</text>' +
        '<text class="slabel" x="300" y="122" text-anchor="middle">Moon</text>' +
        '<text class="slabel" x="520" y="258" text-anchor="middle">Earth</text>' +
        '<text class="slabel" x="320" y="340" text-anchor="middle" fill="#ffd97a">The shadow misses Earth — most months, no eclipse!</text>';
    }
    return s;
  }

  function eclipseStation(facts, qs) {
    var card = el("div", { class: "card xpl-card" }, [
      el("h2", { text: "🌑 Eclipse Lab", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Pick a setup and watch the shadows line up." })]);
    var eclFact = factMatch(facts, /solar eclipse happens/);
    var st = stage(eclipseScene("solar"), "Eclipse alignment diagram");
    var panel = el("div", { class: "panel", "aria-live": "polite" });
    var row = el("div", { class: "chiprow" });

    function pick(m) {
      card.style.setProperty("--xpc", m.color);
      st.querySelector("svg").innerHTML = eclipseScene(m.key);
      Array.prototype.forEach.call(row.children, function (c, ci) { c.classList.toggle("on", ci === m.i); });
      panel.textContent = "";
      panel.appendChild(el("h3", { text: m.title }));
      panel.appendChild(el("p", { text: m.body }));
      panel.appendChild(factBlock(eclFact));
      topicQs(qs, "Eclipses").forEach(function (q) { panel.appendChild(qChip(q)); });
    }

    ECL.forEach(function (m, i) {
      m.i = i;
      row.appendChild(el("button", { class: "chip", onclick: function () { pick(m); } }, [m.chip]));
    });
    card.appendChild(row);
    card.appendChild(st);
    card.appendChild(panel);
    pick(ECL[0]);
    return card;
  }

  /* ---------- station 4: seasons machine ---------- */
  var SEASONS = [
    { key: "jun", chip: "☀️ June", label: "June solstice", x: 95, y: 200, n: "☀️", s: "❄️", color: "#ff9d4d",
      title: "☀️ June solstice — summer up north!",
      body: "Earth's North Pole is tilted toward the Sun: the Northern Hemisphere gets its longest day of the year — summer! The Southern Hemisphere has winter at the very same time.",
      qs: ["r047", "r045"] },
    { key: "sep", chip: "🌗 Sept", label: "Sep equinox", x: 320, y: 325, n: "🌗", s: "🌗", color: "#7ed491",
      title: "🌗 September equinox — balanced days",
      body: "The tilt points sideways, so neither hemisphere leans toward the Sun. Day and night are nearly equal all over Earth.",
      qs: ["r047"] },
    { key: "dec", chip: "❄️ Dec", label: "Dec solstice", x: 545, y: 200, n: "❄️", s: "☀️", color: "#7fb4ff",
      title: "❄️ December solstice — winter up north",
      body: "The North Pole tilts away from the Sun: winter in the Northern Hemisphere, summer in the South. Tricky trap: Earth is actually closest to the Sun in January — tilt, not distance, makes the seasons!",
      qs: ["r044", "r046"] },
    { key: "mar", chip: "🌗 Mar", label: "Mar equinox", x: 320, y: 75, n: "🌗", s: "🌗", color: "#58c4dd",
      title: "🌗 March equinox — spring up north",
      body: "Equal day and night again — the tilt points sideways. Up north it's the first day of spring; down south, the first day of autumn.",
      qs: ["r044"] }
  ];

  function seasonsScene(sel) {
    var s = stars(31, 44) + sunDefs("sn") +
      '<ellipse cx="320" cy="200" rx="225" ry="125" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5" stroke-dasharray="3 8"/>' +
      sunG(320, 200, 42, "sn") +
      '<text class="slabel" x="320" y="205" text-anchor="middle" fill="#7a4d00">Sun</text>';
    SEASONS.forEach(function (se, i) {
      var nx = se.x + 8, ny = se.y - 19, sx = se.x - 8, sy = se.y + 19; // axis tilted: N pole leans right, always
      s += '<g data-part="se' + i + '" aria-label="' + esc(se.label) + '">' +
        '<circle cx="' + se.x + '" cy="' + se.y + '" r="36" fill="rgba(0,0,0,0)"/>' +
        '<circle class="sel-ring" cx="' + se.x + '" cy="' + se.y + '" r="31" fill="none" stroke-width="3"/>' +
        earthG(se.x, se.y, 24) +
        '<line x1="' + sx + '" y1="' + sy + '" x2="' + nx + '" y2="' + ny + '" stroke="#fff" stroke-width="2" opacity=".85"/>' +
        '<text class="semoji" x="' + (se.x + 26) + '" y="' + (se.y - 22) + '" text-anchor="middle">' + se.n + "</text>" +
        '<text class="semoji" x="' + (se.x - 26) + '" y="' + (se.y + 32) + '" text-anchor="middle">' + se.s + "</text>" +
        '<text class="slabel" x="' + se.x + '" y="' + (se.y + 52) + '" text-anchor="middle">' + esc(se.label) + "</text>" +
        "</g>";
    });
    s += '<text class="slabel" x="320" y="392" text-anchor="middle">Earth\u2019s axis always points the same way — that tilt makes the seasons</text>';
    return s;
  }

  function seasonsStation(facts, qs) {
    var card = el("div", { class: "card xpl-card" }, [
      el("h2", { text: "🍂 Seasons Machine", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Tap an Earth to see which way it leans toward the Sun — and what season each hemisphere gets." })]);
    var seasonFact = factMatch(facts, /23\.5/);
    var st = stage(seasonsScene(0), "Earth at four positions around the Sun with a tilted axis");
    var panel = el("div", { class: "panel", "aria-live": "polite" });
    var row = el("div", { class: "chiprow" });

    function pick(i) {
      var se = SEASONS[i];
      card.style.setProperty("--xpc", se.color);
      st.querySelector("svg").innerHTML = seasonsScene(i);
      hotspots(st, function (part) { pick(parseInt(part.slice(2), 10)); });
      Array.prototype.forEach.call(row.children, function (c, ci) { c.classList.toggle("on", ci === i); });
      panel.textContent = "";
      panel.appendChild(el("h3", { text: se.title }));
      panel.appendChild(el("p", { text: se.body }));
      panel.appendChild(factBlock(seasonFact));
      se.qs.forEach(function (id) { var q = qsById(qs, id); if (q) panel.appendChild(qChip(q)); });
    }

    SEASONS.forEach(function (se, i) {
      row.appendChild(el("button", { class: "chip", onclick: function () { pick(i); } }, [se.chip]));
    });
    card.appendChild(row);
    card.appendChild(st);
    card.appendChild(panel);
    pick(0);
    return card;
  }

  /* ---------- station 5: spin & orbit (day/night, year, leap day) ---------- */
  function spinStation(facts, qs) {
    var card = el("div", { class: "card xpl-card" }, [
      el("h2", { text: "🔄 Spin & Orbit", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Press the buttons — one spin is one day, one trip around the Sun is one year." })]);
    card.style.setProperty("--xpc", "#5b9dff");
    var inner = stars(41, 30, 300) + sunDefs("sp") +
      '<ellipse cx="320" cy="150" rx="210" ry="90" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.5" stroke-dasharray="3 8"/>' +
      sunG(320, 150, 40, "sp") +
      '<g transform="translate(530,150)"><g id="xplEarthSpin">' +
      '<circle r="26" fill="#2e6bd8" stroke="#8fc1ff" stroke-width="2"/>' +
      '<ellipse cx="-9" cy="-8" rx="11" ry="7" fill="#3fa34d" transform="rotate(-18 -9 -8)"/>' +
      '<ellipse cx="8" cy="9" rx="9" ry="6" fill="#3fa34d" transform="rotate(14 8 9)"/>' +
      '<path d="M 0 -26 A 26 26 0 0 1 0 26 Z" fill="#060a18" opacity=".6"/>' +
      '<line x1="-8" y1="19" x2="8" y2="-19" stroke="#fff" stroke-width="2" opacity=".85"/>' +
      "<animateMotion id=\"xplMotion\" dur=\"6s\" begin=\"indefinite\" fill=\"freeze\" " +
      "path=\"M 0 0 A 210 90 0 0 1 -420 0 A 210 90 0 0 1 0 0\"/>" +
      "</g></g>" +
      '<text class="slabel" x="320" y="155" text-anchor="middle" fill="#7a4d00">Sun</text>' +
      '<text class="slabel" x="320" y="285" text-anchor="middle">The dark half is night — a spin brings your part of Earth back into the light</text>';
    var st = stage(inner, "Earth spinning next to the Sun", "0 0 640 300");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var spinBtn = el("button", { class: "btn secondary", text: "🔄 Spin once — that's 1 day!" });
    var orbitBtn = el("button", { class: "btn secondary", text: "🚀 Orbit once — that's 1 year!" });
    var note = el("p", { class: "small muted", text: "" });

    spinBtn.addEventListener("click", function () {
      if (reduced) { note.textContent = "One spin = one day (24 hours). (Animation skipped — reduced motion.)"; return; }
      var g = st.querySelector("#xplEarthSpin");
      g.classList.remove("spinning");
      void g.getBoundingClientRect(); // restart the animation
      g.classList.add("spinning");
      note.textContent = "Whew — one full spin, and that's exactly one day. Day turns to night and back!";
      g.addEventListener("animationend", function h() { g.classList.remove("spinning"); g.removeEventListener("animationend", h); });
    });
    orbitBtn.addEventListener("click", function () {
      var m = st.querySelector("#xplMotion");
      if (reduced || !m || !m.beginElement) { note.textContent = "One trip around the Sun = one year (about 365¼ days)."; return; }
      m.beginElement();
      note.textContent = "One whole trip around the Sun — one year! It takes 365¼ days, which is why we add a leap day every four years.";
    });

    var panel = el("div", { class: "panel" }, [
      el("h3", { text: "🌗 Why day becomes night" }),
      el("p", { text: "Earth spins (rotates) on its axis once about every 24 hours, so each place turns toward the Sun and then away from it. Going around the Sun is a revolution — one trip takes about one year." }),
      el("p", { text: "A year is 365¼ days, so every four years we add one extra day — a leap day — to make up for the leftover quarters." }),
      el("div", { class: "chiprow" }, topicQs(qs, "Orbital mechanics").map(qChip))]);

    card.appendChild(st);
    card.appendChild(el("div", { class: "row", style: "margin-top:10px" }, [spinBtn, orbitBtn]));
    card.appendChild(note);
    card.appendChild(panel);
    return card;
  }

  /* ---------- generic spot explorer (rollout template for all categories) ----------
   * cfg = { title, blurb, bg: "sky"|"day", seed, stageLabel, first?,
   *   links: [[idA, idB], ...],        // dashed line between two spots (e.g. dipper → Polaris)
   *   spots: [{ id, label, emoji, x, y, color, poly?, ly?, labelY?, title?, body,
   *             factRe?, topics?: [...], qids?: [...] }] }
   * poly: "x1,y1 x2,y2 …" turns the spot into a filled region (Georgia map).
   */
  function dayBg() {
    return '<text class="bitemoji" x="56" y="72" text-anchor="middle">🌞</text>' +
      '<text class="bitemoji" x="250" y="44" text-anchor="middle">☁️</text>' +
      '<text class="bitemoji" x="470" y="60" text-anchor="middle">⛅</text>' +
      '<text class="bitemoji" x="598" y="98" text-anchor="middle">☁️</text>';
  }

  function jumpBtn() {
    return el("div", { class: "row", style: "margin-top:4px" }, [
      el("button", { class: "btn secondary block", text: "🃏 Jump to flip cards, key facts & mini quiz ↓",
        onclick: function () {
          var t = document.getElementById("study-cards");
          if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
        } })]);
  }

  // Spot kinds: emoji (default), orb (solid planet disc — sp.r/sp.fill, optional
  // sp.ring + sp.glow gradient id), poly (filled region — sp.poly points,
  // optional sp.clip clipPath id). sp.ly/labelY override emoji/label position.
  function spotSvg(sp) {
    var g = '<g data-part="' + sp.id + '" aria-label="' + esc(sp.label) + '">';
    if (sp.poly) {
      var clip = sp.clip ? ' clip-path="url(#' + sp.clip + ')"' : "";
      g += '<polygon points="' + sp.poly + '" fill="' + sp.color + '" opacity=".3" stroke="rgba(255,255,255,.4)" stroke-width="1.5"' + clip + '/>' +
        '<polygon class="sel-poly" points="' + sp.poly + '" fill="none" stroke-width="3"' + clip + '/>';
    } else if (sp.orb) {
      var r = sp.r || 20;
      if (sp.glow) g += '<circle class="glow" cx="' + sp.x + '" cy="' + sp.y + '" r="' + (r * 1.6).toFixed(0) + '" fill="url(#' + sp.glow + ')"/>';
      g += '<circle cx="' + sp.x + '" cy="' + sp.y + '" r="' + r + '" fill="' + (sp.fill || sp.color) + '"/>';
      if (sp.ring) g += '<ellipse cx="' + sp.x + '" cy="' + sp.y + '" rx="' + (r * 1.9).toFixed(0) + '" ry="' + (r * 0.55).toFixed(0) +
        '" fill="none" stroke="' + sp.ring + '" stroke-width="3" opacity=".85"/>';
      g += '<circle class="sel-ring" cx="' + sp.x + '" cy="' + sp.y + '" r="' + Math.max(r + 12, 30) + '" fill="none" stroke-width="3"/>' +
        '<circle cx="' + sp.x + '" cy="' + sp.y + '" r="' + Math.max(r + 12, 30) + '" fill="rgba(0,0,0,0)"/>';
    } else {
      g += '<circle cx="' + sp.x + '" cy="' + sp.y + '" r="34" fill="' + sp.color + '" opacity=".16"/>' +
        '<circle class="sel-ring" cx="' + sp.x + '" cy="' + sp.y + '" r="30" fill="none" stroke-width="3"/>' +
        '<circle cx="' + sp.x + '" cy="' + sp.y + '" r="34" fill="rgba(0,0,0,0)"/>';
      g += '<text class="spotemoji" x="' + sp.x + '" y="' + (sp.ly || sp.y + 11) + '" text-anchor="middle">' + sp.emoji + "</text>";
    }
    g += '<text class="slabel" x="' + sp.x + '" y="' + (sp.labelY || sp.y + ((sp.orb ? (sp.r || 20) + 20 : 52))) + '" text-anchor="middle">' + esc(sp.label) + "</text></g>";
    return g;
  }

  function spotPanel(panel, card, sp, facts, qs) {
    panel.textContent = "";
    panel.appendChild(el("h3", { text: (sp.emoji ? sp.emoji + " " : "") + (sp.title || sp.label) }));
    if (sp.body) panel.appendChild(el("p", { text: sp.body }));
    if (sp.factRe) { var f = factMatch(facts, sp.factRe); if (f) panel.appendChild(factBlock(f)); }
    var seen = {};
    (sp.topics || []).forEach(function (t) {
      topicQs(qs, t).forEach(function (q) { if (!seen[q.id]) { seen[q.id] = 1; panel.appendChild(qChip(q)); } });
    });
    (sp.qids || []).forEach(function (id) {
      var q = qsById(qs, id); if (q && !seen[q.id]) { seen[q.id] = 1; panel.appendChild(qChip(q)); }
    });
  }

  function spotStation(cfg, facts, qs) {
    var card = el("div", { class: "card xpl-card" });
    card.appendChild(el("h2", { text: cfg.title, style: "margin-top:0" }));
    card.appendChild(el("p", { class: "small muted", text: cfg.blurb }));
    var inner = cfg.bg === "day" ? dayBg() : stars(cfg.seed || 5, 44);
    if (cfg.before) inner += cfg.before;
    var byId = {};
    cfg.spots.forEach(function (sp) { byId[sp.id] = sp; });
    (cfg.links || []).forEach(function (L) {
      var a = byId[L[0]], b = byId[L[1]];
      inner += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(255,255,255,.35)" stroke-width="1.5" stroke-dasharray="4 6"/>';
    });
    cfg.spots.forEach(function (sp) { inner += spotSvg(sp); });
    if (cfg.after) inner += cfg.after;
    var st = stage(inner, cfg.stageLabel);
    if (cfg.bg === "day") st.classList.add("day");

    var panel = el("div", { class: "panel", "aria-live": "polite" });
    var row = el("div", { class: "chiprow" });
    cfg.spots.forEach(function (sp, i) {
      row.appendChild(el("button", { class: "chip", onclick: function () { pick(i); } }, [(sp.emoji ? sp.emoji + " " : "") + sp.label]));
    });

    function pick(i) {
      var sp = cfg.spots[i];
      card.style.setProperty("--xpc", sp.color);
      markSelected(st, sp.id);
      Array.prototype.forEach.call(row.children, function (c, ci) { c.classList.toggle("on", ci === i); });
      spotPanel(panel, card, sp, facts, qs);
    }

    hotspots(st, function (part) {
      for (var i = 0; i < cfg.spots.length; i++) if (cfg.spots[i].id === part) { pick(i); return; }
    });
    card.appendChild(st);
    card.appendChild(row);
    card.appendChild(panel);
    var fi = 0;
    if (cfg.first) cfg.spots.forEach(function (sp, i) { if (sp.id === cfg.first) fi = i; });
    pick(fi);
    return card;
  }

  function regSpots(sid, cat, cfg) {
    REG[sid + ":" + cat] = function (mount, data) {
      if (mount._xplTimer) { clearInterval(mount._xplTimer); mount._xplTimer = null; }
      mount.textContent = "";
      mount.appendChild(spotStation(cfg, data.facts, data.questions));
      mount.appendChild(jumpBtn());
    };
  }

  // Content files (e.g. explorer-data.js) register their category explorers
  // through this kit after this file loads.
  window.VHSOExplorerKit = { regSpots: regSpots };

  /* ---------- registration ---------- */
  // Key: "<subjectId>:<category>". data = { facts: [...study facts], questions: [...category questions] }.
  REG["starry-starry-night:Earth, Moon & Sun"] = function (mount, data) {
    if (mount._xplTimer) { clearInterval(mount._xplTimer); mount._xplTimer = null; }
    mount.textContent = "";
    mount.appendChild(el("h2", { text: "🔭 Sky Lab", style: "margin-top:0" }));
    mount.appendChild(el("p", { class: "small muted", text: "Tap anything that glows or looks clickable. This is the same Sun, Earth and Moon your test questions are about — poke around first, then check yourself below." }));
    mount.appendChild(orbitStation(data.facts, data.questions));
    mount.appendChild(phasesStation(data.facts, data.questions));
    mount.appendChild(eclipseStation(data.facts, data.questions));
    mount.appendChild(seasonsStation(data.facts, data.questions));
    mount.appendChild(spinStation(data.facts, data.questions));
    mount.appendChild(el("div", { class: "row", style: "margin-top:4px" }, [
      el("button", { class: "btn secondary block", text: "🃏 Jump to flip cards, key facts & mini quiz ↓",
        onclick: function () {
          var t = document.getElementById("study-cards");
          if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
        } })]));
  };
})();