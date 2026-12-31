(function () {
  "use strict";

  // ---------- constants ----------
  var SIZES = [5, 10, 20, 30];
  var MIN_ATTEMPTS = 2;          // attempts before a topic is ranked
  var RECENT_SKIP = 6;           // don't repeat the last N questions
  var PICKER_SUB = "Pick a subject to start practicing";
  var NEUTRAL_ACCENT = "#4c5a6b";  // matches the :root default in style.css
  var IDLE_MS = 30 * 60 * 1000;    // untouched this long: ask who is playing (24Game rule)
  var AVATARS = ["🦊", "🐼", "🦖", "🐙", "🦉", "🐯", "🐸", "🐢", "🚀", "⚽", "🎸", "🤖"];
  var PLAYERS_KEY = "vhso_players.v1";
  var IDENTITY_KEY = "vhso_identity.v1";
  var REWARDS_KEY = "vhso_rewards.v1";   // { "<playerId>": { points, stickers, streak, bestAcc, ch } }
  var POINTS_PER_Q = 10;                 // finished session: 10 × size × accuracy …
  var PERFECT_BONUS = 25;                // … plus a flat bonus when nothing was missed
  var CHALLENGE_SIZE = 10;               // questions in a daily/weekly/mastery challenge set
  var CHALLENGE_BONUS = 25;              // first completion of the day (daily) / ISO week (weekly)
  var MINI_QS = 5;                       // questions in a study-page mini quiz (records nothing)

  var manifest = null;
  // ?study=<category> deep-link target, applied once the subject's questions
  // load (the mini quiz needs the bank to sample from). pendingStudyFrom
  // records the tab to return to (2026-12-31).
  var pendingStudy = null;
  var pendingStudyFrom = "progress";
  var ctx = null;                // active subject (built in enterSubject); null on the picker
  var app = document.getElementById("app");
  var bg = document.getElementById("bg");
  var tabsNav = document.getElementById("tabs");
  var backBtn = document.getElementById("back");
  var subEl = document.getElementById("app-sub");
  var titleEl = document.getElementById("app-title");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var darkMQ = window.matchMedia("(prefers-color-scheme: dark)");
  var themeStyle = null;

  function storeKeyFor(sid) { return "vhso_" + sid + ".progress.v1"; }
  function prefKeyFor(sid) { return "vhso_" + sid + ".prefs.v1"; }
  function sessionKeyFor(sid) { return "vhso_" + sid + ".session.v1"; }

  function load(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? v : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  // Guest session memory (2026-12-31, Robb: returning from a study page must
  // not re-ask "Who's playing?"). sessionStorage is tab-scoped volatile
  // memory — gone when the tab closes, never written to disk — so the kid-
  // privacy invariant holds. Bonus: guest progress earned this tab session
  // now survives a round trip to a standalone study page.
  var GUEST_KEY = "so-prep.guest-session";
  function guestPersist() {
    try { sessionStorage.setItem(GUEST_KEY, JSON.stringify(guestMem)); } catch (e) {}
  }
  function guestRestore() {
    try {
      var raw = sessionStorage.getItem(GUEST_KEY);
      if (raw == null) return false;
      var g = JSON.parse(raw);
      if (g && typeof g === "object") { guestMem = g; return true; }
    } catch (e) {}
    return false;
  }
  function guestForget() {
    try { sessionStorage.removeItem(GUEST_KEY); } catch (e) {}
  }
  // keep the snapshot fresh on the way out (only once Guest was chosen)
  window.addEventListener("pagehide", function () {
    if (me === null) { try { if (sessionStorage.getItem(GUEST_KEY) != null) guestPersist(); } catch (e) {} }
  });

  // Identity-routed subject stores: a profile writes localStorage; a Guest writes
  // memory only (spec §5.3 — Guest state never persists). `me`/`guestMem` are
  // declared in the identity section below.
  function kindKeyFor(sid, kind) {
    return kind === "progress" ? storeKeyFor(sid) : kind === "prefs" ? prefKeyFor(sid) : sessionKeyFor(sid);
  }
  function storeGet(sid, kind, fallback) {
    if (me === null) { var gk = sid + "." + kind; return gk in guestMem ? guestMem[gk] : fallback; }
    return load(kindKeyFor(sid, kind), fallback);
  }
  function storeSet(sid, kind, val) {
    if (me === null) { guestMem[sid + "." + kind] = val; guestPersist(); return; }
    save(kindKeyFor(sid, kind), val);
  }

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
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pct(c, w) { return c + w ? Math.round(100 * c / (c + w)) : null; }


  // ---------- encouragement ----------
  var GOOD = ["Good job!", "Nice work!", "Nailed it!", "You got it!", "Great answer!", "Awesome!", "Spot on!",
    "Way to go!", "Brilliant!", "That's right!", "Super biologist!", "Excellent!"];
  var TRY = ["Good try! Now you know for next time.", "Not quite, but that's how we learn.", "So close! Read the answer and remember it.",
    "Mistakes help your brain grow.", "Keep going, you've got this!", "That one's tricky. You'll get it next time.",
    "No worries, every scientist gets stumped.", "Almost! Check the explanation below."];
  var STREAK = { 3: "3 in a row! You're on a roll!", 5: "5 in a row! On fire!", 7: "7 in a row! Unstoppable!",
    10: "10 in a row! Amazing streak!", 15: "15 in a row! Expert level!", 20: "20 in a row! Champion!" };
  var lastMsg = "";
  function choose(list) {
    var m; do { m = list[Math.floor(Math.random() * list.length)]; } while (m === lastMsg && list.length > 1);
    lastMsg = m; return m;
  }
  function feedback(ok, streakBefore) {
    if (ok) {
      var st = ctx.session.streak;
      if (STREAK[st]) return STREAK[st];
      if (st > 20 && st % 5 === 0) return st + " in a row! Incredible!";
      return choose(GOOD);
    }
    var base = choose(TRY);
    return streakBefore >= 3 ? "Streak ended at " + streakBefore + ", great run! " + base : base;
  }


  // ---------- theme & background ----------
  function cssProps(obj) {
    return Object.keys(obj).map(function (k) { return k + ":" + obj[k]; }).join(";");
  }
  function applyTheme(meta) {
    clearTheme();
    themeStyle = document.createElement("style");
    themeStyle.id = "subject-theme";
    themeStyle.textContent =
      ":root{" + cssProps(meta.theme.light) + "}" +
      "@media (prefers-color-scheme: dark){:root{" + cssProps(meta.theme.dark) + "}}";
    document.head.appendChild(themeStyle);
    syncThemeColor();
  }
  function clearTheme() {
    if (themeStyle) { themeStyle.remove(); themeStyle = null; }
  }
  function syncThemeColor() {
    if (!ctx) { themeMeta.setAttribute("content", NEUTRAL_ACCENT); return; }
    var pal = darkMQ.matches ? ctx.meta.theme.dark : ctx.meta.theme.light;
    themeMeta.setAttribute("content", pal["--accent"] || NEUTRAL_ACCENT);
  }
  if (darkMQ.addEventListener) darkMQ.addEventListener("change", syncThemeColor);
  else if (darkMQ.addListener) darkMQ.addListener(syncThemeColor);

  function seededRandom(seed) {
    return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function meadowSVG() {
    var s = "";
    // birds
    [[58, 118], [212, 78], [296, 168], [138, 216]].forEach(function (p) {
      s += '<path d="M' + p[0] + " " + p[1] + "q7 -9 14 0q7 -9 14 0" +
        '" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>';
    });
    // trees: trunk + foliage clumps
    function tree(x, r) {
      return '<rect x="' + (x - 5) + '" y="' + (844 - r * 2.4) + '" width="10" height="' + (r * 2.4) +
        '" rx="4" fill="var(--muted)"/>' +
        '<circle cx="' + x + '" cy="' + (844 - r * 2.6) + '" r="' + r + '" fill="var(--good)"/>' +
        '<circle cx="' + (x - r * .85) + '" cy="' + (844 - r * 2.05) + '" r="' + (r * .72) + '" fill="var(--good)"/>' +
        '<circle cx="' + (x + r * .85) + '" cy="' + (844 - r * 2.05) + '" r="' + (r * .72) + '" fill="var(--good)"/>';
    }
    s += tree(64, 44) + tree(196, 32) + tree(322, 50);
    // bushes + flowers along the bottom
    s += '<ellipse cx="36" cy="852" rx="72" ry="34" fill="var(--good)"/>' +
      '<ellipse cx="182" cy="858" rx="92" ry="30" fill="var(--good)"/>' +
      '<ellipse cx="344" cy="852" rx="82" ry="36" fill="var(--good)"/>';
    [[108, 806], [252, 818], [362, 798], [26, 818]].forEach(function (p) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="var(--warn)"/>';
    });
    // grass blades
    [[90, 844], [150, 844], [230, 844], [300, 844], [370, 844]].forEach(function (p) {
      s += '<path d="M' + p[0] + " " + p[1] + "q3 -18 -4 -26" +
        '" fill="none" stroke="var(--good)" stroke-width="3" stroke-linecap="round"/>';
    });
    return s;
  }
  function nightSkySVG() {
    var rnd = seededRandom(20261227);
    var s = "";
    // stars
    for (var i = 0; i < 60; i++) {
      var x = Math.round(rnd() * 390), y = Math.round(rnd() * 844), r = (1 + rnd() * 1.8).toFixed(1);
      var fill = i % 4 === 0 ? "var(--warn)" : i % 3 === 0 ? "var(--muted)" : "var(--accent)";
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"/>';
    }
    // constellations: polylines with node stars
    function constellation(pts) {
      var out = '<polyline points="' + pts.map(function (p) { return p.join(","); }).join(" ") +
        '" fill="none" stroke="var(--muted)" stroke-width="1.5"/>';
      pts.forEach(function (p) { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="var(--accent)"/>'; });
      return out;
    }
    s += constellation([[54, 148], [108, 112], [156, 158], [138, 222], [72, 206], [54, 148]]);
    s += constellation([[258, 428], [306, 386], [344, 442], [298, 486], [258, 428]]);
    s += constellation([[70, 600], [130, 640], [110, 700]]);
    // crescent moon: evenodd hole punches the offset circle out of the full circle
    s += '<path fill-rule="evenodd" fill="var(--warn)" d="M284 92a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z' +
      ' M304 84a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z"/>';
    return s;
  }
  function weatherSVG() {
    var s = "";
    // sun with rays, top right
    s += '<circle cx="308" cy="96" r="34" fill="var(--warn)"/>';
    for (var a = 0; a < 8; a++) {
      var rad = a * Math.PI / 4;
      var x1 = 308 + Math.cos(rad) * 44, y1 = 96 + Math.sin(rad) * 44;
      var x2 = 308 + Math.cos(rad) * 58, y2 = 96 + Math.sin(rad) * 58;
      s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) +
        '" y2="' + y2.toFixed(1) + '" stroke="var(--warn)" stroke-width="4" stroke-linecap="round"/>';
    }
    // cloud helper: bumpy circle cluster on a flat base
    function cloud(x, y, sc, fill) {
      return '<g fill="' + fill + '">' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (26 * sc) + '"/>' +
        '<circle cx="' + (x + 30 * sc) + '" cy="' + (y - 10 * sc) + '" r="' + (32 * sc) + '"/>' +
        '<circle cx="' + (x + 64 * sc) + '" cy="' + y + '" r="' + (24 * sc) + '"/>' +
        '<rect x="' + (x - 26 * sc) + '" y="' + y + '" width="' + (114 * sc) + '" height="' + (22 * sc) +
        '" rx="' + (11 * sc) + '"/></g>';
    }
    s += cloud(52, 210, 1, "var(--muted)");
    s += cloud(206, 430, 1.15, "var(--muted)");
    s += cloud(20, 640, 0.85, "var(--accent)");
    // rain streaks under the big cloud
    for (var i = 0; i < 5; i++) {
      var rx = 216 + i * 26;
      s += '<line x1="' + rx + '" y1="486" x2="' + (rx - 10) + '" y2="522" stroke="var(--accent)"' +
        ' stroke-width="4" stroke-linecap="round"/>';
    }
    // lightning bolt under the middle cloud
    s += '<polygon points="268,470 238,534 260,534 236,596 296,520 272,520 296,470" fill="var(--warn)"/>';
    return s;
  }
  function setBackground(kind) {
    var inner = kind === "meadow" ? meadowSVG() : kind === "night-sky" ? nightSkySVG() : kind === "weather" ? weatherSVG() : null;
    if (!inner) { bg.innerHTML = ""; return; }
    var align = kind === "meadow" ? "xMidYMax slice" : "xMidYMid slice";
    bg.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 844" preserveAspectRatio="' +
      align + '" width="100%" height="100%">' + inner + "</svg>";
  }


  // ---------- identity: nickname profiles, Guest, idle reset (ported from 24Game) ----------
  var players = [];
  var me = null;                  // active profile object; null = Guest
  var guestMem = {};              // Guest state: memory only, never localStorage
  var lastActive = Date.now();
  var sheetEl = document.getElementById("sheet");
  var sheetBody = document.getElementById("sheet-body");
  var chipBtn = document.getElementById("who");
  var sheetLocked = false;

  // One reusable dialog (24Game pattern). locked: cannot be dismissed without choosing.
  function sheetOpen(build, locked) {
    sheetBody.textContent = ""; sheetLocked = !!locked;
    build(sheetBody);
    sheetEl.hidden = false; sheetBody.scrollTop = 0;
  }
  function sheetClose() { sheetEl.hidden = true; sheetLocked = false; }
  sheetEl.addEventListener("click", function (e) { if (e.target === sheetEl && !sheetLocked) sheetClose(); });

  function dayIndex(t) {
    var d = new Date(t);
    return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
  }
  function ago(t) {
    var d = dayIndex(Date.now()) - dayIndex(t);
    return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago";
  }

  function loadPlayers() { players = load(PLAYERS_KEY, []); if (!Array.isArray(players)) players = []; }
  function savePlayers() { save(PLAYERS_KEY, players); }
  function saveIdentitySeen() {
    var idl = load(IDENTITY_KEY, { current: null, seen: 0 });
    idl.seen = lastActive; save(IDENTITY_KEY, idl);
  }
  function markSeen() { if (me) { me.seen = Date.now(); savePlayers(); } }
  function updateChip() {
    chipBtn.textContent = "";
    var pts = rewardsPeek().points;
    chipBtn.appendChild(el("span", { text: me ? me.avatar + " " + me.name : "👤 Guest" }));
    if (pts > 0) chipBtn.appendChild(el("span", { class: "pts", text: pts + " pts" }));
  }
  chipBtn.addEventListener("click", function () { showWho(false); });

  // Make p (profile) or null (Guest) the active player; views re-render from the new owner's stores.
  function switchTo(p) {
    me = p || null;
    if (!me) { guestMem = {}; guestPersist(); }   // Guest chosen: mark the session so returns are silent
    var idl = load(IDENTITY_KEY, { current: null, seen: 0 });
    idl.current = me ? me.id : null; idl.seen = Date.now();
    save(IDENTITY_KEY, idl);
    lastActive = Date.now();
    markSeen();
    updateChip();
    if (ctx) { ctx.current = null; ctx.recent = []; loadSubjectStores(); render(); }
    else renderPicker();
  }

  function showWho(force, manage) {
    sheetOpen(function (b) {
      b.appendChild(el("h2", { text: "Who's playing?" }));
      if (players.length) {
        var g = el("div", { class: "pgrid" }); b.appendChild(g);
        // Most recent first, so this week's player is not hunting through last week's.
        players.slice().sort(function (a, c) { return (c.seen || 0) - (a.seen || 0); }).forEach(function (p) {
          var t = el("button", { class: "ptile" + (manage ? " rm" : "") }, [
            el("span", { class: "av", text: p.avatar }),
            el("span", { class: "nm", text: p.name }),
            el("small", { text: p.seen ? ago(p.seen) : "new" })
          ]);
          t.onclick = function () {
            if (manage) { removePlayer(p, force); return; }
            sheetClose();
            askBringOver(p, function () { switchTo(p); });
          };
          g.appendChild(t);
        });
      } else {
        b.appendChild(el("p", { text: "Add your name — it stays on this device." }));
      }
      if (manage) {
        b.appendChild(el("p", { text: "Tap a player to remove them from this device." }));
        b.appendChild(el("button", { class: "btn", text: "Done", onclick: function () { showWho(force, false); } }));
        return;
      }
      if (!force) b.appendChild(el("button", { class: "btn secondary", text: "⭐ Sticker shelf", onclick: showShelf }));
      b.appendChild(el("button", { class: "btn", text: "+ Add player", onclick: function () { showAdd(force); } }));
      b.appendChild(el("button", { class: "btn secondary", text: "Just play (nothing saved)", onclick: function () {
        sheetClose(); switchTo(null); } }));
      if (players.length) {
        b.appendChild(el("button", { class: "btn secondary", text: "Remove a player", onclick: function () { showWho(force, true); } }));
        // Shared devices collect players who have moved on: offer to clear them, never automatically.
        var old = players.filter(function (p) { return p.seen && Date.now() - p.seen > 30 * 864e5 && !(me && me.id === p.id); });
        if (old.length) b.appendChild(el("button", {
          class: "btn danger", text: "Tidy up: remove " + old.length + " not seen in 30 days",
          onclick: function () {
            if (!confirm("Remove " + old.map(function (p) { return p.name; }).join(", ") +
              "? Their profile, points, and stickers on this device will be deleted.")) return;
            players = players.filter(function (q) {
              if (old.some(function (o) { return o.id === q.id; })) { dropRewardsFor(q); return false; }
              return true;
            });
            savePlayers(); showWho(force, false);
          } }));
      }
      if (!force) b.appendChild(el("button", { class: "btn secondary", text: "Cancel", onclick: sheetClose }));
    }, force);
  }

  function removePlayer(p, force) {
    if (!confirm("Remove " + p.name + "? Their profile, points, and stickers on this device will be deleted.")) return;
    players = players.filter(function (q) { return q.id !== p.id; });
    savePlayers();
    dropRewardsFor(p);
    if (me && me.id === p.id) {
      me = null; guestMem = {};
      guestForget();   // active player removed: drop any guest-session marker
      var idl = load(IDENTITY_KEY, { current: null, seen: 0 });
      idl.current = null; save(IDENTITY_KEY, idl);
      updateChip();
      if (ctx) { ctx.current = null; ctx.recent = []; loadSubjectStores(); render(); }
      else renderPicker();
      force = true;
    }
    showWho(force, false);
  }

  // Guest progress earned this sitting is never moved to a profile silently — the player is asked.
  function guestAnswerCount() {
    var n = 0;
    Object.keys(guestMem).forEach(function (k) {
      if (k.slice(-9) !== ".progress") return;
      var p = guestMem[k];
      if (!p || typeof p !== "object") return;
      Object.keys(p).forEach(function (id) {
        var v = p[id];
        if (v && typeof v.c === "number" && typeof v.w === "number") n += v.c + v.w;
      });
    });
    return n;
  }
  function guestRewardCount() {
    var g = guestMem.rewards;
    if (!g || typeof g !== "object") return { pts: 0, stk: 0 };
    return { pts: g.points || 0, stk: Object.keys(g.stickers || {}).length };
  }
  function askBringOver(p, go) {
    var n = guestAnswerCount(), rw = guestRewardCount();
    if (!n && !rw.pts && !rw.stk) { go(); return; }
    var parts = [];
    if (n) parts.push(n + " answer" + (n === 1 ? "" : "s"));
    if (rw.pts) parts.push(rw.pts + " point" + (rw.pts === 1 ? "" : "s"));
    if (rw.stk) parts.push(rw.stk + " sticker" + (rw.stk === 1 ? "" : "s"));
    sheetOpen(function (b) {
      b.appendChild(el("h2", { text: "Keep what you just earned?" }));
      b.appendChild(el("p", { text: parts.join(", ") + " from playing as a guest just now." +
        " Move them to " + p.name + "'s profile?" }));
      b.appendChild(el("button", { class: "btn", text: "Yes, bring it over", onclick: function () {
        Object.keys(guestMem).forEach(function (k) {
          if (k.slice(-9) !== ".progress") return;
          var sid = k.slice(0, k.length - 9);
          var gp = guestMem[k], cur = load(kindKeyFor(sid, "progress"), {});
          Object.keys(gp).forEach(function (id) {
            var v = gp[id];
            if (!v || typeof v.c !== "number" || typeof v.w !== "number") return;
            // merge by keeping whichever record has more answers
            var c = cur[id] || { c: 0, w: 0, last: 0 };
            if (v.c + v.w > c.c + c.w) cur[id] = { c: v.c, w: v.w, last: v.last || 0 };
          });
          save(kindKeyFor(sid, "progress"), cur);
        });
        // Guest points + stickers ride along too (24Game pattern): points add,
        // stickers union (an already-owned sticker keeps its original date).
        // Challenge completions union the same way (chunk 05).
        var gr = guestMem.rewards;
        if (gr && typeof gr === "object") {
          var rstore = rewardsStore();
          var curR = rstore[p.id] && typeof rstore[p.id] === "object" ? rstore[p.id] : defaultRewards();
          curR.points = (curR.points || 0) + (gr.points || 0);
          Object.keys(gr.stickers || {}).forEach(function (k) { if (!curR.stickers[k]) curR.stickers[k] = gr.stickers[k]; });
          var gch = chOf(gr), cch = chOf(curR);
          ["daily", "weekly", "mastery"].forEach(function (kind) {
            Object.keys(gch[kind]).forEach(function (k) { if (!cch[kind][k]) cch[kind][k] = gch[kind][k]; });
          });
          curR.ch = cch;
          rstore[p.id] = curR; save(REWARDS_KEY, rstore);
        }
        guestMem = {};
        sheetClose();
        go();
      } }));
      b.appendChild(el("button", { class: "btn secondary", text: "No, start fresh", onclick: function () {
        guestMem = {}; sheetClose(); go(); } }));
    }, true);
  }

  function showAdd(force) {
    sheetOpen(function (b) {
      b.appendChild(el("h2", { text: "New player" }));
      var inp = el("input", { class: "field", type: "text", maxlength: "12", placeholder: "First name or nickname",
        autocomplete: "off", "aria-label": "Your name" });
      inp.setAttribute("autocapitalize", "words");
      b.appendChild(inp);
      b.appendChild(el("p", { text: "Stays on this device. Nothing is sent anywhere." }));
      b.appendChild(el("div", { class: "shd", text: "Pick a buddy" }));
      var av = AVATARS[Math.floor(Math.random() * AVATARS.length)];
      var g = el("div", { class: "agrid" }); b.appendChild(g);
      AVATARS.forEach(function (a) {
        var x = el("button", { class: a === av ? "on" : null, text: a, onclick: function () {
          av = a; Array.prototype.forEach.call(g.children, function (c) { c.classList.toggle("on", c === x); }); } });
        g.appendChild(x);
      });
      var row = el("div", { class: "row2" }); b.appendChild(row);
      row.appendChild(el("button", { class: "btn secondary", text: "Back", onclick: function () { showWho(force); } }));
      var saveBtn = el("button", { class: "btn", text: "Let's play", onclick: function () {
        var name = inp.value.replace(/\s+/g, " ").trim().slice(0, 12);
        if (!name) return;
        var p = { id: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
          name: name, avatar: av, seen: Date.now() };
        players.push(p); savePlayers();
        sheetClose();
        askBringOver(p, function () { switchTo(p); });
      } });
      saveBtn.disabled = true;
      row.appendChild(saveBtn);
      inp.addEventListener("input", function () { saveBtn.disabled = !inp.value.trim(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !saveBtn.disabled) saveBtn.click(); });
      setTimeout(function () { inp.focus(); }, 60);
    }, force);
  }

  // Idle: the app cannot know whether a device is shared or personal, so one rule
  // covers both — after 30 minutes untouched it asks before carrying on.
  function showContinue() {
    sheetOpen(function (b) {
      b.appendChild(el("h2", { text: "Welcome back!" }));
      b.appendChild(el("p", { text: "Check who is playing before you carry on." }));
      b.appendChild(el("button", { class: "btn", text: "Continue as " + (me ? me.avatar + " " + me.name : "👤 Guest"),
        onclick: function () { lastActive = Date.now(); saveIdentitySeen(); markSeen(); sheetClose(); } }));
      b.appendChild(el("button", { class: "btn secondary", text: "I'm someone else", onclick: function () { showWho(true); } }));
    }, true);
  }
  function idleCheck() {
    if (sheetLocked || Date.now() - lastActive <= IDLE_MS) return;
    showContinue();
  }
  ["pointerdown", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!sheetLocked) lastActive = Date.now(); }, true);
  });
  setInterval(idleCheck, 15000);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") idleCheck(); else saveIdentitySeen();
  });
  window.addEventListener("pagehide", saveIdentitySeen);

  // Boot resolution (24Game): remembered player + seen within 30 min → straight in;
  // remembered but stale → forced "Welcome back!"; nobody remembered → forced who-sheet.
  function initIdentity() {
    loadPlayers();
    chipBtn.hidden = false;
    var idl = load(IDENTITY_KEY, { current: null, seen: 0 });
    var p0 = null;
    if (idl.current) players.forEach(function (p) { if (p.id === idl.current) p0 = p; });
    if (p0) {
      me = p0;
      updateChip();
      if (Date.now() - (idl.seen || 0) < IDLE_MS) lastActive = Date.now();
      else showContinue();
    } else {
      // Guest was chosen earlier in this tab session (sessionStorage marker,
      // 2026-12-31): restore silently instead of re-asking "Who's playing?"
      // on every return from a standalone study page.
      var wasGuest = guestRestore();
      updateChip();
      if (!wasGuest) showWho(true);
    }
  }


  // ---------- rewards: lifetime points + per-subject sticker shelves (chunk 04) ----------
  function defaultRewards() {
    return { points: 0, stickers: {}, streak: { lastDay: "", count: 0, best: 0 }, bestAcc: 0,
             ch: { daily: {}, weekly: {}, mastery: {} } };
  }
  function rewardsStore() { var s = load(REWARDS_KEY, {}); return s && typeof s === "object" ? s : {}; }
  function rewardsPeek() {
    // display-only: never creates a store entry (a profile with no entry yet shows 0)
    if (me === null) { var g = guestMem.rewards; return g && typeof g === "object" ? g : defaultRewards(); }
    var s = rewardsStore()[me.id];
    return s && typeof s === "object" ? s : defaultRewards();
  }
  function saveMyRewards(r) {
    if (me === null) { guestMem.rewards = r; guestPersist(); return; }   // Guest: session memory only
    var s = rewardsStore(); s[me.id] = r; save(REWARDS_KEY, s);
  }
  function dropRewardsFor(p) {
    var s = rewardsStore();
    if (s[p.id]) { delete s[p.id]; save(REWARDS_KEY, s); }
  }
  function dayStr(t) {
    var d = new Date(t);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function chOf(r) {
    // normalized challenge-completion records: { daily: {date: ts}, weekly: {week: ts}, mastery: {cat: ts} }
    var ch = r && r.ch && typeof r.ch === "object" ? r.ch : {};
    return {
      daily: ch.daily && typeof ch.daily === "object" ? ch.daily : {},
      weekly: ch.weekly && typeof ch.weekly === "object" ? ch.weekly : {},
      mastery: ch.mastery && typeof ch.mastery === "object" ? ch.mastery : {}
    };
  }

  // The award pass runs once per completed session — the session carries the flag,
  // so re-renders, tab switches, and reloads never pay twice. Early-ended sessions
  // earn nothing (contract: points are for finished sessions only).
  function awardSession() {
    var s = ctx.session;
    if (!s || s.awarded || s.endedEarly || !s.total || s.done < s.total) return;
    s.awarded = true;
    var acc = s.right / s.total;
    var r = rewardsPeek();
    var ch = chOf(r); r.ch = ch;
    var gain = Math.round(POINTS_PER_Q * s.total * acc) + (s.wrong === 0 ? PERFECT_BONUS : 0);
    var bonus = 0;
    if (s.kind === "daily" || s.kind === "weekly") {
      var key = s.kind === "daily" ? s.date : s.week;
      if (ch[s.kind][key]) {
        gain = 0;                 // replay: practice only — pays no points, no bonus, records nothing
      } else {
        ch[s.kind][key] = Date.now();
        bonus = CHALLENGE_BONUS;  // first completion of the day / ISO week
        gain += bonus;
      }
    } else if (s.kind === "mastery") {
      if (acc >= 0.9 && !ch.mastery[s.category]) ch.mastery[s.category] = Date.now();
    }
    r.points = (r.points || 0) + gain;
    // daily streak: one day counts, however many sessions that day
    var today = dayStr(Date.now()), yest = dayStr(Date.now() - 864e5);
    if (r.streak.lastDay !== today) {
      r.streak.count = r.streak.lastDay === yest ? (r.streak.count || 0) + 1 : 1;
      r.streak.lastDay = today;
      r.streak.best = Math.max(r.streak.best || 0, r.streak.count);
    }
    var prevBest = r.bestAcc || 0;
    if (acc > prevBest) r.bestAcc = acc;
    // category mastery for the cat90 slot (device-global progress, ≥ MIN_ATTEMPTS)
    var cat90 = false, cw = {};
    ctx.questions.forEach(function (q) {
      var p = ctx.progress[q.id]; if (!p) return;
      cw[q.category] = cw[q.category] || { c: 0, w: 0 };
      cw[q.category].c += p.c; cw[q.category].w += p.w;
    });
    Object.keys(cw).forEach(function (k) {
      var v = cw[k];
      if (v.c + v.w >= MIN_ATTEMPTS && pct(v.c, v.w) >= 90) cat90 = true;
    });
    var fresh = [];
    (ctx.meta.stickers || []).forEach(function (st) {
      if (r.stickers[ctx.meta.id + ":" + st.id]) return;
      var ok = false;
      switch (st.id) {
        case "first": ok = true; break;
        case "streak3": ok = r.streak.best >= 3; break;
        case "streak7": ok = r.streak.best >= 7; break;
        case "streak14": ok = r.streak.best >= 14; break;
        case "streak30": ok = r.streak.best >= 30; break;
        case "perfect": ok = s.wrong === 0; break;
        case "cat90": ok = cat90; break;
        case "best": ok = acc > prevBest; break;
        case "sweep": ok = s.best >= 5; break;
        case "daily10": ok = Object.keys(ch.daily).length >= 10; break;
        case "weekly4": ok = Object.keys(ch.weekly).length >= 4; break;
        case "mastery1": ok = Object.keys(ch.mastery).length >= 1; break;
        default: break;
      }
      if (ok) { r.stickers[ctx.meta.id + ":" + st.id] = Date.now(); fresh.push(st.id); }
    });
    s.awardGain = gain; s.awardBonus = bonus; s.awardFresh = fresh;
    saveMyRewards(r);
    storeSet(ctx.meta.id, "session", s);
    updateChip();
  }

  function showShelf() {
    sheetOpen(function (b) {
      b.appendChild(el("h2", { text: "Sticker shelf" }));
      var r = rewardsPeek();
      manifest.subjects.forEach(function (meta) {
        var owned = 0, ladder = meta.stickers || [];
        b.appendChild(el("div", { class: "shd", text: meta.title }));
        var g = el("div", { class: "sgrid" });
        ladder.forEach(function (st) {
          var ts = r.stickers[meta.id + ":" + st.id];
          if (ts) owned++;
          g.appendChild(el("div", { class: "stile" + (ts ? "" : " locked") }, [
            el("span", { class: "se", text: st.e }),
            el("b", { text: st.n }),
            el("small", { text: ts ? "earned " + new Date(ts).toLocaleDateString() : st.h })
          ]));
        });
        b.appendChild(g);
        b.appendChild(el("p", { text: owned + " of " + ladder.length + " collected" + (me === null ? " (guest: not saved)" : "") }));
      });
      b.appendChild(el("button", { class: "btn secondary", text: "Done", onclick: sheetClose }));
    }, false);
  }


  // ---------- challenges: daily, mastery, weekly (chunk 05) ----------
  // Date-seeded sets: identical questions for every kid on a given day/week —
  // the question files are byte-identical everywhere, so the seeds agree
  // without any network. PRNG ported from 24Game's seeded() (mulberry32 hash).
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    var a = h >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function isoWeek(t) {
    // ISO-8601 week label ("2026-W52"): weeks run Mon–Sun and belong to the
    // year of their Thursday. Dates are pinned to UTC midnight so DST can't shift a day.
    var d = new Date(t);
    var target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    target.setUTCDate(target.getUTCDate() - ((target.getUTCDay() + 6) % 7) + 3);
    var year = target.getUTCFullYear();
    var jan4 = new Date(Date.UTC(year, 0, 4));
    jan4.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() + 6) % 7) + 3);   // week 1's Thursday
    var week = 1 + Math.round((target - jan4) / 6048e5);
    return year + "-W" + (week < 10 ? "0" : "") + week;
  }
  function seededIds(qs, seedStr, n) {
    // Fisher–Yates with the seeded PRNG; the first n ids are the challenge set.
    var rnd = seeded(seedStr), idx = [], i;
    for (i = 0; i < qs.length; i++) idx.push(i);
    for (i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    }
    var out = [];
    for (i = 0; i < Math.min(n, idx.length); i++) out.push(qs[idx[i]].id);
    return out;
  }
  function weeklyIndex() {
    // data/weekly/index.json lists curated override files; fetched once per
    // subject entry (the challenges card warms it) so a missing file is never
    // probed directly — that would 404 in the console.
    if (ctx.weeklyIdx === undefined) {
      ctx.weeklyIdx = fetch("data/weekly/index.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
        .then(function (idx) {
          return idx && Array.isArray(idx.available) ? idx.available : [];
        });
    }
    return ctx.weeklyIdx;
  }
  function beginChallenge(kind, stampField, stamp, ids) {
    ctx.session = { kind: kind, total: ids.length, done: 0, right: 0, wrong: 0,
      streak: 0, best: 0, seen: [], missed: [] };
    ctx.session[stampField] = stamp;
    ctx.session.chIds = ids;
    storeSet(ctx.meta.id, "session", ctx.session);
    nextQuestion(); render(); window.scrollTo(0, 0);
  }
  function startDaily() {
    var date = dayStr(Date.now());
    beginChallenge("daily", "date", date,
      seededIds(ctx.questions, "so-prep-daily-" + ctx.meta.id + "-" + date, CHALLENGE_SIZE));
  }
  function startWeekly() {
    var week = isoWeek(Date.now());
    var autoIds = seededIds(ctx.questions, "so-prep-weekly-" + ctx.meta.id + "-" + week, CHALLENGE_SIZE);
    weeklyIndex().then(function (available) {
      if (!ctx) return;
      var name = ctx.meta.id + "-" + week + ".json";
      if (available.indexOf(name) < 0) { beginChallenge("weekly", "week", week, autoIds); return; }
      // curated override: the listed file replaces the auto set for this week
      return fetch("data/weekly/" + name, { cache: "no-cache" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (qs) {
          if (!ctx) return;
          if (!Array.isArray(qs) || !qs.length) { beginChallenge("weekly", "week", week, autoIds); return; }
          qs.forEach(function (q) {   // curated questions join the in-memory pool
            if (q && q.id && !ctx.byId[q.id]) {
              ctx.questions.push(q); ctx.byId[q.id] = q;
              if (ctx.categories.indexOf(q.category) < 0) ctx.categories.push(q.category);
            }
          });
          beginChallenge("weekly", "week", week, qs.map(function (q) { return q.id; }));
        })
        .catch(function () { beginChallenge("weekly", "week", week, autoIds); });
    });
  }
  function startMastery(category) {
    // one category, unseeded random draw like normal play; ≥90% completes it
    var avail = 0;
    ctx.questions.forEach(function (q) { if (q.category === category) avail++; });
    if (!avail) return;
    ctx.session = { kind: "mastery", category: category, total: Math.min(CHALLENGE_SIZE, avail),
      done: 0, right: 0, wrong: 0, streak: 0, best: 0, seen: [], missed: [] };
    storeSet(ctx.meta.id, "session", ctx.session);
    nextQuestion(); render(); window.scrollTo(0, 0);
  }
  function chRow(emoji, name, desc, done, newLabel, onStart) {
    return el("div", { class: "chrow" }, [
      el("div", { class: "chinfo" }, [
        el("b", { text: emoji + " " + name }),
        el("small", { class: "muted", text: desc })]),
      el("span", { class: "chstat" + (done ? " done" : ""),
        text: done ? "Done ✓ · play again" : newLabel }),
      el("button", { class: "btn secondary", text: "Start", onclick: onStart })]);
  }
  function challengesCard() {
    var ch = chOf(rewardsPeek());
    var today = dayStr(Date.now()), week = isoWeek(Date.now());
    var card = el("div", { class: "card" }, [
      el("h2", { text: "Challenges", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Daily and weekly sets are the same for everyone. " +
        "The first completion each day/week earns a +" + CHALLENGE_BONUS + " bonus — replays are practice and pay nothing." })]);
    weeklyIndex();   // warm the override cache; startWeekly uses the result
    card.appendChild(chRow("📅", "Daily", "10 questions · " + today, !!ch.daily[today], "New today", startDaily));
    card.appendChild(chRow("🗓️", "Weekly", "10 questions · week " + week, !!ch.weekly[week], "New this week", startWeekly));
    var mrow = el("div", { class: "chrow" });
    mrow.appendChild(el("div", { class: "chinfo" }, [
      el("b", { text: "🎯 Mastery" }),
      el("small", { class: "muted", text: "10 questions from one category — score 90%+ to finish it" })]));
    var sel = el("select", { class: "select", "aria-label": "Mastery category" },
      ctx.categories.map(function (c) { return el("option", { value: c, text: c }); }));
    mrow.appendChild(sel);
    mrow.appendChild(el("button", { class: "btn secondary", text: "Start",
      onclick: function () { startMastery(sel.value); } }));
    card.appendChild(mrow);
    return card;
  }

  // ---------- picker ----------
  function findSubject(sid) {
    if (!manifest) return null;
    for (var i = 0; i < manifest.subjects.length; i++) {
      if (manifest.subjects[i].id === sid) return manifest.subjects[i];
    }
    return null;
  }
  function masteryLabel(sid) {
    var p = storeGet(sid, "progress", {});
    var c = 0, w = 0;
    Object.keys(p).forEach(function (id) {
      var v = p[id];
      if (v && typeof v.c === "number" && typeof v.w === "number") { c += v.c; w += v.w; }
    });
    var pc = pct(c, w);
    return pc == null ? "not started" : pc + "% mastered";
  }
  function renderPicker() {
    app.textContent = "";
    manifest.subjects.forEach(function (meta) {
      var accL = (meta.theme.light || {})["--accent"] || "";
      var accD = (meta.theme.dark || {})["--accent"] || "";
      var count = typeof meta.questions === "number" ? meta.questions : null;
      app.appendChild(el("button", {
        class: "card subj-card",
        style: "--acc-light:" + accL + ";--acc-dark:" + accD,
        onclick: function () { enterSubject(meta.id); }
      }, [
        el("span", { class: "subj-head" }, [
          el("span", { class: "subj-ico", text: meta.icon || "📚" }),
          el("span", { class: "subj-title", text: meta.title })]),
        el("span", { class: "subj-sub muted", text: meta.subtitle }),
        el("span", { class: "subj-meta small muted",
          text: (count == null ? "" : count + " questions · ") + masteryLabel(meta.id) })
      ]));
    });
  }


  // ---------- subject enter / exit ----------
  // (Re)load the active subject's stores through the identity routing — used on
  // subject entry and whenever the active player changes.
  function loadSubjectStores() {
    var sid = ctx.meta.id;
    ctx.progress = storeGet(sid, "progress", {});
    ctx.prefs = storeGet(sid, "prefs", { category: "All", mode: "random" });
    ctx.session = storeGet(sid, "session", null);
    if (ctx.session && !(ctx.session.total > 0 && Array.isArray(ctx.session.seen))) ctx.session = null;
    if (ctx.prefs.category !== "All" && ctx.categories.indexOf(ctx.prefs.category) < 0) ctx.prefs.category = "All";
  }
  function enterSubject(sid) {
    var meta = findSubject(sid);
    if (!meta) { showPicker(); return; }
    ctx = {
      meta: meta,
      questions: [], byId: {}, categories: [],
      progress: {}, prefs: { category: "All", mode: "random" },
      session: null, current: null, recent: [], view: "quiz",
      weeklyIdx: undefined,         // data/weekly/index.json cache (chunk 05)
      study: undefined,             // data/study/<sid>.json cache (chunk 07)
      studyCat: null,               // category shown by the study view (chunk 07)
      mini: null                    // mini-quiz state; ctx-only, never persisted (chunk 07)
    };
    applyTheme(meta);
    setBackground(meta.background);
    backBtn.hidden = false;
    tabsNav.hidden = false;
    // the subject name owns the header inside a subject: icon + title, big and in the accent color
    titleEl.textContent = (meta.icon ? meta.icon + " " : "") + meta.title;
    titleEl.classList.add("h1-subj");
    subEl.textContent = meta.subtitle;
    history.replaceState(null, "", location.pathname + "?subject=" + sid);
    app.textContent = "Loading questions…";
    fetch(meta.data, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (!ctx || ctx.meta.id !== sid) return;   // user backed out while loading
        ctx.questions = data;
        data.forEach(function (q) { ctx.byId[q.id] = q; if (ctx.categories.indexOf(q.category) < 0) ctx.categories.push(q.category); });
        loadSubjectStores();
        if (pendingStudy && ctx.categories.indexOf(pendingStudy) >= 0) {
          var ps = pendingStudy, psFrom = pendingStudyFrom; pendingStudy = null;
          openStudyPage(ps, psFrom);   // back-links land back where you came from (Robb, 2026-12-31)
        } else render();
      })
      .catch(function () {
        if (!ctx || ctx.meta.id !== sid) return;
        app.textContent = "";
        app.appendChild(el("div", { class: "card" }, [
          el("p", { text: "Could not load " + meta.data + ". If you opened this file directly, serve it over http (see README)." }),
          el("button", { class: "btn secondary", text: "Back to subjects", onclick: showPicker })
        ]));
      });
  }
  function showPicker() {
    ctx = null;
    clearTheme();
    bg.innerHTML = "";
    backBtn.hidden = true;
    tabsNav.hidden = true;
    titleEl.textContent = (manifest && manifest.app && manifest.app.title) || "SO Prep";
    titleEl.classList.remove("h1-subj");
    subEl.textContent = PICKER_SUB;
    history.replaceState(null, "", location.pathname);
    syncThemeColor();
    renderPicker();
  }


  // ---------- selection ----------
  function weight(q, drill) {
    var p = ctx.progress[q.id];
    if (drill) {
      if (!p || p.w === 0) return 0;
      var net = p.w - p.c * 0.6;       // missed more than learned -> heavier
      return Math.max(0.3, net + 1);
    }
    if (!p) return 3;                  // unseen first
    var miss = p.w / (p.c + p.w);
    return 0.5 + 4 * miss;
  }
  function pool(forStart) {
    // a mastery session draws from its own category regardless of prefs
    var mastery = ctx.session && ctx.session.kind === "mastery";
    var cat = mastery ? ctx.session.category : ctx.prefs.category;
    var weak = ctx.prefs.mode === "weak" && !mastery;
    return ctx.questions.filter(function (q) {
      if (cat !== "All" && q.category !== cat) return false;
      if (weak) { var p = ctx.progress[q.id]; if (!p || p.w === 0) return false; }
      if (!forStart && ctx.session && ctx.session.seen.indexOf(q.id) >= 0) return false;   // no repeats within a session
      return true;
    });
  }
  function pick() {
    var drill = ctx.prefs.mode === "weak" && !(ctx.session && ctx.session.kind === "mastery");
    var cand = pool(false);
    var weighted = cand.map(function (q) { return [q, weight(q, drill)]; }).filter(function (x) { return x[1] > 0; });
    if (!weighted.length) return null;
    var fresh = weighted.filter(function (x) { return ctx.recent.indexOf(x[0].id) < 0; });
    if (fresh.length) weighted = fresh;
    var total = weighted.reduce(function (s, x) { return s + x[1]; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < weighted.length; i++) { r -= weighted[i][1]; if (r <= 0) return weighted[i][0]; }
    return weighted[weighted.length - 1][0];
  }


  // ---------- quiz view ----------
  function nextQuestion() {
    ctx.current = null;
    if (!ctx.session || ctx.session.done >= ctx.session.total) return;
    var q = null;
    if (ctx.session.chIds) {
      // seeded challenge set: fixed order, skipping anything already answered
      for (var i = ctx.session.done; i < ctx.session.chIds.length && !q; i++) {
        var cand = ctx.byId[ctx.session.chIds[i]];
        if (cand && ctx.session.seen.indexOf(cand.id) < 0) q = cand;
      }
    } else {
      q = pick();
    }
    if (!q) return;
    ctx.current = { q: q, order: shuffle([0, 1, 2, 3]), picked: null, msg: "" };
    ctx.recent.push(q.id); if (ctx.recent.length > RECENT_SKIP) ctx.recent.shift();
  }
  function startSession(n) {
    var avail = pool(true).length;
    if (!avail) return;
    n = Math.max(1, Math.min(n, avail));
    ctx.session = { total: n, done: 0, right: 0, wrong: 0, streak: 0, best: 0, seen: [], missed: [] };
    storeSet(ctx.meta.id, "session", ctx.session);
    nextQuestion(); render(); window.scrollTo(0, 0);
  }
  function endSession() {
    if (ctx.session) { ctx.session.endedEarly = true; ctx.session.total = ctx.session.done; storeSet(ctx.meta.id, "session", ctx.session); }
    ctx.current = null; render();
  }
  function clearSession() { ctx.session = null; ctx.current = null; storeSet(ctx.meta.id, "session", null); render(); }

  function filters() {
    var cats = ["All"].concat(ctx.categories);
    var sel = el("select", { "aria-label": "Category", class: "select", onchange: function () {
      ctx.prefs.category = sel.value; storeSet(ctx.meta.id, "prefs", ctx.prefs); render(); } },
      cats.map(function (c) { return el("option", { value: c, text: c }); }));
    sel.value = ctx.prefs.category;
    function mode(m, label) {
      return el("button", { class: "chip" + (ctx.prefs.mode === m ? " on" : ""), text: label, onclick: function () {
        ctx.prefs.mode = m; storeSet(ctx.meta.id, "prefs", ctx.prefs); render(); } });
    }
    return [sel, el("div", { class: "chips", style: "margin-top:10px", role: "group", "aria-label": "Mode" },
      [mode("random", "Random"), mode("weak", "Drill my weak spots")])];
  }

  function renderStart() {
    var avail = pool(true).length;
    var card = el("div", { class: "card" }, [el("h2", { text: "How many questions today?", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Pick a short session so it never feels like too much. You can stop early any time." })]);
    card.appendChild(el("div", { class: "row" }, SIZES.map(function (n) {
      return el("button", { class: "btn", text: String(n), disabled: avail ? null : "disabled", onclick: function () { startSession(n); } });
    })));
    var inp = el("input", { type: "number", min: "1", max: "100", inputmode: "numeric", placeholder: "Custom", class: "select", "aria-label": "Custom number of questions" });
    card.appendChild(el("div", { class: "row", style: "margin-top:10px" }, [inp,
      el("button", { class: "btn secondary", text: "Start", onclick: function () {
        var n = parseInt(inp.value, 10); if (n > 0) startSession(n); else inp.focus(); } })]));
    app.appendChild(card);
    var f = el("div", { class: "card" }, [el("h2", { text: "What to practice", style: "margin-top:0" })].concat(filters()));
    if (!avail) f.appendChild(el("p", { class: "muted", text: ctx.prefs.mode === "weak"
      ? "No missed questions here yet. Nice! Switch to Random to keep practicing." : "No questions in this category." }));
    else f.appendChild(el("p", { class: "small muted", text: avail + " question" + (avail === 1 ? "" : "s") + " available." }));
    app.appendChild(f);
    app.appendChild(challengesCard());
  }

  function sessionBar() {
    var segs = [];
    for (var i = 0; i < ctx.session.total; i++) {
      var cls = "seg";
      if (i < ctx.session.done) cls += ctx.session.results && ctx.session.results[i] === 0 ? " bad" : " good";
      segs.push(el("i", { class: cls }));
    }
    return el("div", { class: "segs", role: "img", "aria-label": ctx.session.right + " right, " + ctx.session.wrong + " wrong, " +
      (ctx.session.total - ctx.session.done) + " to go" }, segs);
  }

  function renderQuiz() {
    if (!ctx.session) return renderStart();
    if (!ctx.current) {
      if (ctx.session.done >= ctx.session.total) return renderResults();
      nextQuestion();
      if (!ctx.current) return renderResults();      // ran out of questions
    }
    var q = ctx.current.q, answered = ctx.current.picked !== null;
    var top = el("div", { class: "card" }, [
      el("div", { class: "meta" }, [
        el("span", { text: "Question " + Math.min(ctx.session.done + (answered ? 0 : 1), ctx.session.total) + " of " + ctx.session.total }),
        el("span", { text: ctx.session.right + " right · " + ctx.session.wrong + " wrong" + (ctx.session.streak >= 2 ? " · 🔥 " + ctx.session.streak : "") })]),
      sessionBar()]);
    app.appendChild(top);

    var card = el("div", { class: "card" });
    card.appendChild(el("div", { class: "meta" }, [el("span", { text: q.category + " · " + q.topic })]));
    card.appendChild(el("p", { class: "q", text: q.question }));
    ctx.current.order.forEach(function (idx, pos) {
      var cls = "choice";
      if (answered) {
        if (idx === q.answerIndex) cls += " correct";
        else if (idx === ctx.current.picked) cls += " wrong";
      }
      var b = el("button", { class: cls, onclick: function () { answer(idx); } },
        [String.fromCharCode(65 + pos) + ".  " + q.choices[idx]]);
      if (answered) b.disabled = true;
      card.appendChild(b);
    });
    if (answered) {
      var ok = ctx.current.picked === q.answerIndex;
      card.appendChild(el("p", { class: "result " + (ok ? "good" : "bad"), text: ctx.current.msg }));
      card.appendChild(el("p", { class: "explain", text: q.explanation }));
      if (q.url && /^https?:\/\//.test(q.url)) card.appendChild(el("p", { class: "small" }, [
        el("a", { href: q.url, target: "_blank", rel: "noopener noreferrer", text: "Source" })]));
      var last = ctx.session.done >= ctx.session.total;
      card.appendChild(el("button", { class: "btn block", text: last ? "See my results" : "Next question", onclick: function () {
        nextQuestion(); render(); window.scrollTo(0, 0); } }));
    }
    app.appendChild(card);
    app.appendChild(el("p", { class: "small", style: "text-align:center" }, [
      el("button", { class: "link", text: ctx.session.done ? "End session and see results" : "Cancel session", onclick: function () {
        if (ctx.session.done) endSession(); else clearSession(); } })]));
  }

  function answer(idx) {
    if (!ctx.current || ctx.current.picked !== null) return;
    ctx.current.picked = idx;
    var q = ctx.current.q, ok = idx === q.answerIndex, streakBefore = ctx.session.streak;
    var p = ctx.progress[q.id] || { c: 0, w: 0, last: 0 };
    ctx.session.results = ctx.session.results || [];
    ctx.session.done++; ctx.session.seen.push(q.id);
    if (ok) { p.c++; ctx.session.right++; ctx.session.streak++; ctx.session.best = Math.max(ctx.session.best, ctx.session.streak); ctx.session.results.push(1); }
    else { p.w++; ctx.session.wrong++; ctx.session.streak = 0; ctx.session.missed.push(q.id); ctx.session.results.push(0); }
    p.last = Date.now();
    ctx.progress[q.id] = p;
    ctx.current.msg = feedback(ok, streakBefore);
    storeSet(ctx.meta.id, "progress", ctx.progress); storeSet(ctx.meta.id, "session", ctx.session);
    render();
  }

  function renderResults() {
    if (ctx.session.done >= ctx.session.total) awardSession();   // pays once; guarded by s.awarded
    var n = ctx.session.done, pc = pct(ctx.session.right, ctx.session.wrong);
    var headline = pc == null ? "Session ended" : pc >= 90 ? "Outstanding! 🌟" : pc >= 70 ? "Great job! 👏" : pc >= 50 ? "Good effort! 🌱" : "Keep practicing, you're learning! 💪";
    var stats = [
      el("div", { class: "stat" }, [el("b", { text: ctx.session.right + "/" + n }), el("span", { text: "correct" })]),
      el("div", { class: "stat" }, [el("b", { text: pc == null ? "–" : pc + "%" }), el("span", { text: "accuracy" })]),
      el("div", { class: "stat" }, [el("b", { text: ctx.session.best }), el("span", { text: "best streak" })])];
    if (ctx.session.awardGain) stats.push(el("div", { class: "stat" }, [el("b", { text: "+" + ctx.session.awardGain }), el("span", { text: "points" })]));
    if (ctx.session.awardBonus) stats.push(el("div", { class: "stat" }, [el("b", { text: "+" + ctx.session.awardBonus }), el("span", { text: "challenge bonus" })]));
    app.appendChild(el("div", { class: "card" }, [
      el("h2", { text: headline, style: "margin-top:0" }),
      el("div", { class: "stats" }, stats),
      ctx.session.total ? sessionBar() : null]));

    if (ctx.session.awardFresh && ctx.session.awardFresh.length) {
      var ladder = {}; (ctx.meta.stickers || []).forEach(function (st) { ladder[st.id] = st; });
      var box = el("div", { class: "card" }, [el("h2", { text: "New sticker" + (ctx.session.awardFresh.length === 1 ? "" : "s") + "!", style: "margin-top:0" })]);
      ctx.session.awardFresh.forEach(function (id) {
        var st = ladder[id]; if (!st) return;
        box.appendChild(el("div", { class: "stile new" }, [
          el("span", { class: "se", text: st.e }), el("b", { text: st.n }),
          el("small", { text: st.h })]));
      });
      app.appendChild(box);
    }

    var missed = ctx.session.missed.filter(function (id) { return ctx.byId[id]; }).map(function (id) { return ctx.byId[id]; });
    if (missed.length) {
      var byTopic = {};
      missed.forEach(function (q) { var t = byTopic[q.topic] || (byTopic[q.topic] = { n: 0, cat: q.category }); t.n++; });
      var topics = Object.keys(byTopic).sort(function (a, b) { return byTopic[b].n - byTopic[a].n; });
      var work = el("div", { class: "card" }, [el("h2", { text: "Work on these", style: "margin-top:0" })]);
      var ul = el("ul", { class: "plain" });
      topics.forEach(function (t) {
        ul.appendChild(el("li", {}, [el("b", { text: t }), " (" + byTopic[t].cat + ") · missed " + byTopic[t].n]));
      });
      work.appendChild(ul);
      missed.forEach(function (q) {
        work.appendChild(el("div", { class: "miss" }, [
          el("div", { text: q.question }),
          el("div", { class: "small", style: "color:var(--good)", text: "Answer: " + q.choices[q.answerIndex] }),
          el("div", { class: "small muted", text: q.explanation })]));
      });
      app.appendChild(work);
    } else if (n) {
      app.appendChild(el("div", { class: "card" }, [el("p", { text: "Perfect session, nothing missed! 🎉" })]));
    }
    app.appendChild(adviceCard("Overall: what to study next"));
    app.appendChild(el("div", { class: "row" }, [
      el("button", { class: "btn", text: "Start another session", onclick: function () { clearSession(); window.scrollTo(0, 0); } }),
      el("button", { class: "btn secondary", text: "See all progress", onclick: function () { setView("progress"); } })]));
  }


  // ---------- progress view ----------
  function group(keyFn) {
    var g = {};
    ctx.questions.forEach(function (q) {
      var k = keyFn(q);
      var x = g[k] || (g[k] = { name: k, total: 0, seen: 0, c: 0, w: 0, cat: q.category });
      x.total++;
      var p = ctx.progress[q.id];
      if (p) { x.seen++; x.c += p.c; x.w += p.w; }
    });
    return Object.keys(g).map(function (k) { return g[k]; });
  }
  // mastery level from device-global progress (same ≥90% + MIN_ATTEMPTS rule as the cat90 slot)
  function masteryLevel(category) {
    var c = 0, w = 0;
    ctx.questions.forEach(function (q) {
      if (q.category !== category) return;
      var p = ctx.progress[q.id]; if (!p) return;
      c += p.c; w += p.w;
    });
    var n = c + w, a = pct(c, w);
    if (!n) return { key: "none", word: "not started", acc: null };
    if (a >= 90 && n >= MIN_ATTEMPTS) return { key: "strong", word: "strong", acc: a };
    if (a >= 70) return { key: "mid", word: "getting there", acc: a };
    return { key: "low", word: "learning", acc: a };
  }
  function barEl(levelKey, a) {
    var cls = levelKey === "low" ? "low" : levelKey === "mid" ? "mid" : "";
    return el("div", { class: "bar " + cls }, [el("i", { style: "width:" + (a || 0) + "%" })]);
  }
  // study-page "Practice this category" → pref persistence + in-flight confirm + setup
  // (chunk 06 flow, unchanged; chunk 07 reaches it from the study page instead of the row)
  function practiceCategory(name) {
    var s = ctx.session;
    if (s && s.done > 0 && s.done < s.total &&
        !confirm("Your current session isn't finished. Replace it with " + name + " practice?")) return;
    ctx.session = null; ctx.current = null;
    storeSet(ctx.meta.id, "session", null);
    ctx.prefs.category = name; storeSet(ctx.meta.id, "prefs", ctx.prefs);
    ctx.view = "quiz"; render(); window.scrollTo(0, 0);
  }

  function adviceCard(title) {
    var tc = 0, tw = 0;
    ctx.questions.forEach(function (q) { var p = ctx.progress[q.id]; if (p) { tc += p.c; tw += p.w; } });
    var cats = group(function (q) { return q.category; });
    var topics = group(function (q) { return q.topic; });
    var adv = el("div", { class: "card" }, [el("h2", { text: title, style: "margin-top:0" })]);
    var ranked = topics.filter(function (t) { return t.c + t.w >= MIN_ATTEMPTS; })
      .map(function (t) { t.acc = pct(t.c, t.w); return t; })
      .filter(function (t) { return t.acc < 85; })
      .sort(function (a, b) { return a.acc - b.acc; }).slice(0, 5);
    var untouched = topics.filter(function (t) { return t.seen === 0; });
    if (!tc && !tw) {
      adv.appendChild(el("p", { class: "muted", text: "Answer a few questions and advice will show up here." }));
    } else {
      if (ranked.length) {
        adv.appendChild(el("p", { text: "Review these topics first. They have the lowest scores:" }));
        var ul = el("ul", { class: "plain" });
        ranked.forEach(function (t) {
          ul.appendChild(el("li", {}, [el("b", { text: t.name }), " (" + t.cat + ") — " + t.acc + "% over " + (t.c + t.w) + " answers"]));
        });
        adv.appendChild(ul);
      } else {
        var wc = cats.filter(function (c) { return c.c + c.w >= 3 && pct(c.c, c.w) < 85; })
          .sort(function (a, b) { return pct(a.c, a.w) - pct(b.c, b.w); }).slice(0, 3);
        if (wc.length) {
          adv.appendChild(el("p", { text: "Weakest categories so far: " + wc.map(function (c) { return c.name + " (" + pct(c.c, c.w) + "%)"; }).join(", ") + ". Keep answering to see which topics inside them need work." }));
        } else {
          adv.appendChild(el("p", { text: "No weak spots yet. Keep going." }));
        }
      }
      if (untouched.length) {
        adv.appendChild(el("p", { class: "small muted", text: "Not started: " + untouched.slice(0, 8).map(function (t) { return t.name; }).join(", ") +
          (untouched.length > 8 ? " and " + (untouched.length - 8) + " more" : "") + "." }));
      }
      if (ranked.length || tw) {
        adv.appendChild(el("button", { class: "btn", text: "Drill my weak spots", onclick: function () {
          ctx.prefs.mode = "weak"; ctx.prefs.category = "All"; storeSet(ctx.meta.id, "prefs", ctx.prefs); clearSession(); setView("quiz"); } }));
      }
    }
    return adv;

  }

  function renderProgress() {
    app.textContent = "";
    var tc = 0, tw = 0, seen = 0;
    ctx.questions.forEach(function (q) { var p = ctx.progress[q.id]; if (p) { tc += p.c; tw += p.w; seen++; } });
    var acc = pct(tc, tw);
    app.appendChild(el("div", { class: "card" }, [el("div", { class: "stats" }, [
      el("div", { class: "stat" }, [el("b", { text: acc == null ? "–" : acc + "%" }), el("span", { text: "overall accuracy" })]),
      el("div", { class: "stat" }, [el("b", { text: tc + tw }), el("span", { text: "answers (" + tc + " ✓ / " + tw + " ✗)" })]),
      el("div", { class: "stat" }, [el("b", { text: seen + "/" + ctx.questions.length }), el("span", { text: "questions seen" })])
    ])]));

    app.appendChild(adviceCard("What to study next"));

    // by category — mastery-colored, clickable. Rows open the category's
    // tools view (2026-12-31 full-page flow: the "📖 Open the … study page"
    // link there goes to the standalone page). Stays in the Progress tab
    // (2026-12-29, Robb): the Study tab shows a plain category list with no
    // progress data; its tiles go straight to the study pages.
    var cats = group(function (q) { return q.category; });
    var cc = null;
    cats.sort(function (a, b) { return ctx.categories.indexOf(a.name) - ctx.categories.indexOf(b.name); }).forEach(function (c) {
      cc = cc || el("div", { class: "card" }, [el("h2", { text: "By category", style: "margin-top:0" }),
        el("p", { class: "small muted catlegend", text: "Colors show where you stand: not started · learning (under 70%) · getting there (70–89%) · strong (90%+). Tap a category for its study page link, practice, and facts." })]);
      var lvl = masteryLevel(c.name);
      var stat = (lvl.acc == null ? "" : lvl.acc + "% · ") + c.seen + "/" + c.total + " seen";
      cc.appendChild(el("button", {
        class: "cat lvl-" + lvl.key,
        "aria-label": c.name + " — " + lvl.word + (lvl.acc == null ? "" : ", " + lvl.acc + "%") + ", " + c.seen + "/" + c.total + " seen. Open study tools",
        onclick: function () { openStudyPage(c.name, "progress"); }
      }, [
        el("div", { class: "line" }, [
          el("span", { class: "catname" }, [c.name,
            el("span", { class: "catword", text: lvl.word + (lvl.key === "strong" ? " ✓" : "") })]),
          el("span", { class: "muted", text: stat })]),
        barEl(lvl.key, lvl.acc)]));
    });
    if (cc) app.appendChild(cc);

    // missed questions
    var missed = ctx.questions.filter(function (q) { var p = ctx.progress[q.id]; return p && p.w > 0 && p.w >= p.c; })
      .sort(function (a, b) { return ctx.progress[b.id].last - ctx.progress[a.id].last; });
    var md = el("details", { class: "card" }, [el("summary", { text: "Questions to review (" + missed.length + ")" })]);
    if (!missed.length) md.appendChild(el("p", { class: "muted", text: "Nothing here yet." }));
    missed.slice(0, 30).forEach(function (q) {
      md.appendChild(el("div", { class: "miss" }, [
        el("div", { text: q.question }),
        el("div", { class: "small", style: "color:var(--good)", text: "Answer: " + q.choices[q.answerIndex] }),
        el("div", { class: "small muted", text: q.explanation })]));
    });
    app.appendChild(md);

    // data tools
    var tools = el("div", { class: "card" }, [el("h2", { text: "Your data", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Progress is saved on this device only. Export to move it to another device." })]);
    var file = el("input", { type: "file", accept: "application/json", style: "display:none", onchange: importFile });
    tools.appendChild(el("div", { class: "row" }, [
      el("button", { class: "btn secondary", text: "Export", onclick: exportData }),
      el("button", { class: "btn secondary", text: "Import", onclick: function () { file.click(); } }),
      el("button", { class: "btn danger", text: "Reset", onclick: function () {
        if (confirm("Erase all progress on this device?")) { ctx.progress = {}; ctx.session = null; ctx.current = null; storeSet(ctx.meta.id, "progress", ctx.progress); storeSet(ctx.meta.id, "session", null); render(); } } })
    ]));
    tools.appendChild(file);
    app.appendChild(tools);
  }

  function exportData() {
    var blob = new Blob([JSON.stringify({ app: "so-prep", subject: ctx.meta.id, version: 1, progress: ctx.progress }, null, 1)], { type: "application/json" });
    var a = el("a", { href: URL.createObjectURL(blob), download: "so-prep-" + ctx.meta.id + "-progress.json" });
    document.body.appendChild(a); a.click(); a.remove();
  }
  function importFile(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result), imp = d.progress, n = 0;
        if (!imp || typeof imp !== "object") throw new Error("bad file");
        Object.keys(imp).forEach(function (id) {
          var v = imp[id];
          if (!ctx.byId[id] || typeof v.c !== "number" || typeof v.w !== "number") return;
          var p = ctx.progress[id] || { c: 0, w: 0, last: 0 };
          // merge by keeping whichever record has more answers
          if (v.c + v.w > p.c + p.w) { ctx.progress[id] = { c: v.c, w: v.w, last: v.last || 0 }; }
          n++;
        });
        storeSet(ctx.meta.id, "progress", ctx.progress);
        alert("Imported " + n + " question records.");
        render();
      } catch (err) { alert("That file isn't a valid progress export."); }
    };
    r.readAsText(f);
  }


  // ---------- study view (chunk 07; three-tab shell, 2026-12-29) ----------
  // ctx.view === "study" is the Study tab: with ctx.studyCat null it lists the
  // subject's categories as visual tiles (renderStudyHome); with a category set
  // it shows that category's page. Opening a page never touches the session;
  // "Practice this category" is the only recording path and calls
  // practiceCategory() unchanged. The mini quiz keeps all its state in ctx.mini —
  // zero writes to progress/rewards/session stores.
  function openStudyPage(name, from) {
    ctx.studyCat = name;
    ctx.studyFrom = from || "study";  // tab the page was opened from (drives highlight + back)
    ctx.mini = null;                 // fresh 5-question sample each time the page opens
    ctx.view = "study"; render(); window.scrollTo(0, 0);
  }

  // Fetch once per subject; ctx.study caches the resolved payload
  // (undefined = not fetched yet, null = failed, object = loaded).
  function loadStudy(name) {
    if (ctx.study !== undefined) return;
    fetch("data/study/" + ctx.meta.id + ".json", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { ctx.study = d && d.categories ? d : null; })
      .catch(function () { ctx.study = null; })
      .then(function () {
        if (ctx && ctx.view === "study" && ctx.studyCat === name) render();
      });
  }

  function flipCard(q) {
    // front = question; back = the correct choice (choices[answerIndex]) + explanation + source.
    // Native <button>: Enter/Space flip for free. The .on class drives the CSS flip.
    var front = el("div", { class: "face front" }, [
      el("p", { text: q.question }),
      el("p", { class: "flip-hint muted small", text: "tap to flip" })]);
    var backKids = [
      el("p", { class: "flip-ans", text: q.choices[q.answerIndex] }),
      el("p", { text: q.explanation })];
    if (q.url && /^https?:\/\//.test(q.url)) {
      backKids.push(el("p", { class: "small" }, [
        el("a", { href: q.url, target: "_blank", rel: "noopener noreferrer", text: q.source })]));
    }
    var b = el("button", { class: "fc", id: "fc-" + q.id, "aria-pressed": "false", "aria-label": q.question + " — flip card" }, [
      el("div", { class: "inner" }, [front, el("div", { class: "face back" }, backKids)])]);
    b.addEventListener("click", function () {
      var on = b.classList.toggle("on");
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    return b;
  }

  function miniQuizCard(name) {
    var card = el("div", { class: "card" }, [
      el("h2", { text: "Mini quiz", style: "margin-top:0" }),
      el("p", { class: "small muted", text: "Five quick questions to check yourself — nothing here is saved. “Practice this category” below is what counts." })]);
    var body = el("div", {});
    card.appendChild(body);

    function sample() {
      var qs = shuffle(ctx.questions.filter(function (q) { return q.category === name; })).slice(0, MINI_QS);
      ctx.mini = { cat: name, i: 0, score: 0, picked: null,
        qs: qs.map(function (q) { return { q: q, order: shuffle([0, 1, 2, 3]) }; }) };
    }
    if (!ctx.mini || ctx.mini.cat !== name) sample();

    function paint() {
      body.textContent = "";
      var m = ctx.mini;
      if (m.i >= m.qs.length) {
        var pc = pct(m.score, m.qs.length - m.score);
        body.appendChild(el("p", { class: "result " + (pc >= 70 ? "good" : ""), style: pc >= 70 ? "" : "color:var(--text)",
          text: "You got " + m.score + " of " + m.qs.length + (pc >= 90 ? " — amazing!" : pc >= 70 ? " — great job!" : " — keep studying the facts above.") }));
        body.appendChild(el("button", { class: "btn block", text: "Try again", onclick: function () { sample(); paint(); } }));
        return;
      }
      var item = m.qs[m.i], q = item.q, answered = m.picked !== null;
      body.appendChild(el("div", { class: "meta" }, [
        el("span", { text: "Question " + (m.i + 1) + " of " + m.qs.length }),
        el("span", { text: m.score + " right so far" })]));
      body.appendChild(el("p", { class: "q", text: q.question }));
      item.order.forEach(function (idx, pos) {
        var cls = "choice";
        if (answered) {
          if (idx === q.answerIndex) cls += " correct";
          else if (idx === m.picked) cls += " wrong";
        }
        var b = el("button", { class: cls, onclick: function () {
          if (m.picked !== null) return;
          m.picked = idx; if (idx === q.answerIndex) m.score++;
          paint();
        } }, [String.fromCharCode(65 + pos) + ".  " + q.choices[idx]]);
        if (answered) b.disabled = true;
        body.appendChild(b);
      });
      if (answered) {
        var ok = m.picked === q.answerIndex;
        body.appendChild(el("p", { class: "result " + (ok ? "good" : "bad"), text: ok ? "Correct!" : "Not quite." }));
        body.appendChild(el("p", { class: "explain", text: q.explanation }));
        if (q.url && /^https?:\/\//.test(q.url)) {
          body.appendChild(el("p", { class: "small" }, [
            el("a", { href: q.url, target: "_blank", rel: "noopener noreferrer", text: "Source" })]));
        }
        body.appendChild(el("button", { class: "btn block", text: m.i + 1 >= m.qs.length ? "See my score" : "Next question",
          onclick: function () { m.i++; m.picked = null; paint(); } }));
      }
    }
    paint();
    return card;
  }

  // Key-facts card for a category (lazy-fetched once per subject, cached in
  // ctx.study). Shared by the full-page study flow (reached via the page's
  // "← SO Prep" back-link) and the chunk-07 template fallback.
  function factsCard(name) {
    var facts = el("div", { class: "card" }, [el("h2", { text: "Key facts", style: "margin-top:0" })]);
    if (ctx.study === undefined) {
      loadStudy(name);
      facts.appendChild(el("p", { class: "muted", text: "Loading study notes…" }));
    } else if (!ctx.study) {
      facts.appendChild(el("p", { class: "muted", text: "Study notes aren't available right now." }));
    } else {
      (ctx.study.categories[name] || []).forEach(function (f) {
        facts.appendChild(el("div", { class: "fact" }, [
          el("p", { text: f.text }),
          el("p", { class: "small muted" }, ["Source: ",
            el("a", { href: f.url, target: "_blank", rel: "noopener noreferrer", text: f.source })])]));
      });
    }
    return facts;
  }

  // The Study tab's landing: a plain list of the subject's categories — icon +
  // name only, no progress data (2026-12-29, Robb). Mastery lives in the
  // Progress tab; tapping a tile opens the same study page the Progress rows
  // link to. Mapped categories navigate straight to the standalone page
  // (full-page, 2026-12-31 Robb — no iframe box); the page's "← SO Prep"
  // back-link returns here via ?study=<category> to the tools view.
  function renderStudyHome() {
    var cats = group(function (q) { return q.category; });
    cats.sort(function (a, b) { return ctx.categories.indexOf(a.name) - ctx.categories.indexOf(b.name); });
    var icons = ctx.meta.categoryIcons || {};
    app.appendChild(el("div", { class: "card" }, [
      el("h2", { text: "What do you want to study?", style: "margin-top:0" }),
      el("p", { class: "small muted catlegend", text: "Tap a category to open its interactive guide." })]));
    var grid = el("div", { class: "catgrid" });
    cats.forEach(function (c) {
      var pageFile = ctx.meta.studyPages && ctx.meta.studyPages[c.name];
      grid.appendChild(el("button", {
        class: "cat-tile",
        "aria-label": c.name + ". Open study page",
        onclick: pageFile
          // ?from=study so the page's back-link returns to the Study tab
          // (Robb, 2026-12-31: back-link goes back where you came from).
          ? function () { location.href = pageFile + "?from=study"; }
          : function () { openStudyPage(c.name, "study"); }
      }, [
        el("span", { class: "ct-ico", text: icons[c.name] || "📖" }),
        el("span", { class: "ct-name", text: c.name })]));
    });
    app.appendChild(grid);
  }

  function renderStudy() {
    var name = ctx.studyCat;
    if (!name || ctx.categories.indexOf(name) < 0) { renderStudyHome(); return; }
    // back button returns to the tab the page was opened from (Robb, 2026-12-29)
    var fromProgress = ctx.studyFrom === "progress";
    app.appendChild(el("button", { class: "back", text: fromProgress ? "← Back to progress" : "← All categories",
      onclick: function () { ctx.studyCat = null; ctx.studyFrom = null; setView(fromProgress ? "progress" : "study"); } }));

    // header: mastery badge (same chip word/color + bar as the progress row)
    // + study-page link + practice launch. The page link exists because the
    // full-page flow (2026-12-31, Robb) sends the page's "← SO Prep"
    // back-link here: from the Progress rows you reach the interactive page
    // through this link. The link carries ?from=progress so the page's
    // back-link returns to this same tools view (Robb, 2026-12-31).
    var pageFile = ctx.meta.studyPages && ctx.meta.studyPages[name];
    var lvl = masteryLevel(name);
    var headKids = [
      el("div", { class: "catname", style: "font-size:1.15rem" }, [name,
        el("span", { class: "catword", text: lvl.word + (lvl.key === "strong" ? " ✓" : "") })]),
      el("div", { style: "margin-top:8px" }, [barEl(lvl.key, lvl.acc)]),
      el("p", { class: "small muted", text: lvl.acc == null
        ? (pageFile ? "Not practiced yet — open the page or hit Practice." : "Not practiced yet — start below or hit Practice.")
        : lvl.acc + "% accuracy so far on this category." })];
    // flex column + gap: guaranteed stack, no inline-block whitespace seams
    // (a stale-CSS render once merged these buttons — 2026-12-31, Robb).
    var btns = [];
    if (pageFile) btns.push(el("a", { class: "btn block", href: pageFile + "?from=" + (ctx.studyFrom === "study" ? "study" : "progress"),
      "aria-label": "Open the " + name + " study page",
      text: "📖 Study this category" }));
    btns.push(el("button", { class: "btn block", text: "Practice this category", onclick: function () { practiceCategory(name); } }));
    headKids.push(el("div", { style: "display:flex;flex-direction:column;gap:10px" }, btns));
    app.appendChild(el("div", { class: "card lvl-" + lvl.key }, headKids));

    // Approved standalone interactive pages (study-page rebuild — PLAN.md §0
    // objective 3). Full-page flow (2026-12-31, Robb): tiles navigate
    // straight to the page; this view carries the tools — page link, practice
    // launch, facts, mini quiz. No iframe and no flip cards: the page
    // carries all the answers. Unmapped categories keep the chunk-07
    // template page as the fallback.
    if (pageFile) {
      app.appendChild(factsCard(name));
      app.appendChild(miniQuizCard(name));
      return;
    }

    var qs = ctx.questions.filter(function (q) { return q.category === name; });

    // vibrant interactive explorer (study-page iteration): mounted when one is
    // registered for this subject+category and the study facts have loaded.
    // Pure view — never touches progress/rewards/session stores.
    var xFacts = ctx.study ? (ctx.study.categories[name] || []) : null;
    var xBuild = window.VHSOExplorers && window.VHSOExplorers[ctx.meta.id + ":" + name];
    if (xBuild && xFacts && xFacts.length) {
      var mount = el("div", { class: "xpl" });
      xBuild(mount, { facts: xFacts, questions: qs });
      app.appendChild(mount);
    }

    // key facts (lazy-fetched once per subject, cached in ctx.study)
    app.appendChild(factsCard(name));

    // flip cards — every question in the category, grouped by topic, file order within a topic
    var byTopic = {}, order = [];
    qs.forEach(function (q) {
      if (!byTopic[q.topic]) { byTopic[q.topic] = []; order.push(q.topic); }
      byTopic[q.topic].push(q);
    });
    var fc = el("div", { class: "card", id: "study-cards" }, [el("h2", { text: "Flip cards", style: "margin-top:0" }),
      el("p", { class: "small muted", text: qs.length + " cards from this category's question bank. Front: the question. Back: the answer, why, and the source." })]);
    order.forEach(function (t) {
      fc.appendChild(el("div", { class: "shd", text: t }));
      fc.appendChild(el("div", { class: "fcgrid" }, byTopic[t].map(flipCard)));
    });
    app.appendChild(fc);

    app.appendChild(miniQuizCard(name));
  }


  // ---------- shell ----------
  function setView(v) { if (!ctx) return; ctx.view = v; render(); }
  function render() {
    // an open study page keeps the tab it was opened from highlighted (Robb,
    // 2026-12-29): Study tiles → Study; Progress "By category" rows → Progress.
    var studyList = ctx.view === "study" && !ctx.studyCat;
    var studyPage = ctx.view === "study" && !!ctx.studyCat;
    document.getElementById("tab-study").classList.toggle("active", studyList || (studyPage && ctx.studyFrom !== "progress"));
    document.getElementById("tab-quiz").classList.toggle("active", ctx.view === "quiz");
    document.getElementById("tab-progress").classList.toggle("active", ctx.view === "progress" || (studyPage && ctx.studyFrom === "progress"));
    app.textContent = "";
    if (ctx.view === "quiz") renderQuiz();
    else if (ctx.view === "study") renderStudy();
    else renderProgress();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-view");
      // the Study tab always lands on the category list, even from inside a page
      if (ctx && v === "study") ctx.studyCat = null;
      setView(v);
    });
  });
  backBtn.addEventListener("click", showPicker);

  fetch("data/manifest.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (m) {
      manifest = m;
      if (m.app && m.app.title) {
        document.title = m.app.title;
        document.getElementById("app-title").textContent = m.app.title;
      }
      initIdentity();
      var params = new URLSearchParams(location.search);
      var sid = params.get("subject");
      var meta = sid ? findSubject(sid) : null;
      // ?study=<category> lands on the category's tools view (where the
      // standalone pages' "← SO Prep" back-links return to — 2026-12-31).
      // &from=study|progress restores the tab the visitor came from; the
      // back-link defaults to progress (Robb's original spec).
      pendingStudy = params.get("study");
      pendingStudyFrom = params.get("from") === "study" ? "study" : "progress";
      if (meta) enterSubject(meta.id); else showPicker();
    })
    .catch(function () {
      app.textContent = "Could not load data/manifest.json. If you opened this file directly, serve it over http (see README).";
    });
})();