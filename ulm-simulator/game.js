/* ULM Simulator engine. All writing lives in events.js. */
(function () {
  "use strict";
  var D = window.ULM;
  var SAVE = "ulm-sim-save-v1";
  var WEEKS = 5, SEMS = 8;
  var YEARS = ["Freshman", "Sophomore", "Junior", "Senior"];
  var LABEL = { study: "Coursework", energy: "Energy", happy: "Happiness", social: "Social", money: "$" };
  var app = document.getElementById("app");
  var S = null;        // game state
  var view = null;     // what is on screen right now (not saved)

  /* ---------- helpers ---------- */
  function rnd() { return Math.random(); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function year() { return Math.ceil(S.sem / 2); }
  function semName() { return S.sem % 2 ? "fall" : "spring"; }
  function major() { return D.majors.filter(function (m) { return m.id === S.major; })[0]; }
  function fill(t) {
    return esc(t).replace(/\{(\w+)\}/g, function (m, k) {
      if (k === "name") return esc(S.name);
      if (k === "major") return esc(major().name);
      if (k === "home") return esc(S.homeName);
      return S.npc[k] ? esc(S.npc[k]) : m;
    });
  }
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } }
  function wipe() { try { localStorage.removeItem(SAVE); } catch (e) {} }

  function statValue(k) {
    if (k === "gpa") return S.gpa;
    if (k === "studyNow") return S.study;
    return S.stats[k];
  }
  function meets(req) {
    if (!req) return true;
    var i, k;
    if (req.year && req.year.indexOf(year()) < 0) return false;
    if (req.sem && req.sem !== semName()) return false;
    if (req.minWeek && S.week < req.minWeek) return false;
    if (req.maxWeek && S.week > req.maxWeek) return false;
    if (req.minSemester && S.sem < req.minSemester) return false;
    if (req.maxSemester && S.sem > req.maxSemester) return false;
    if (req.major && req.major.indexOf(S.major) < 0) return false;
    if (req.flags) for (i = 0; i < req.flags.length; i++) if (!S.flags[req.flags[i]]) return false;
    if (req.notFlags) for (i = 0; i < req.notFlags.length; i++) if (S.flags[req.notFlags[i]]) return false;
    if (req.anyFlags && !req.anyFlags.some(function (f) { return S.flags[f]; })) return false;
    if (req.min) for (k in req.min) if (statValue(k) < req.min[k]) return false;
    if (req.max) for (k in req.max) if (statValue(k) > req.max[k]) return false;
    return true;
  }
  function needText(req) {
    if (!req || !req.min) return "not available";
    if (req.min.money != null) return "need $" + req.min.money;
    if (req.min.studyNow != null) return "you have not studied enough";
    if (req.min.gpa != null) return "need a " + req.min.gpa.toFixed(1) + " GPA";
    return "not available";
  }

  /* apply effects, return the list of changes for display */
  function apply(eff, into) {
    var out = into || {};
    if (!eff) return out;
    for (var k in eff) {
      var v = eff[k];
      if (!v) continue;
      if (k === "study") S.study += v;
      else if (k === "money") S.stats.money += v;
      else S.stats[k] = clamp(S.stats[k] + v, 0, 100);
      out[k] = (out[k] || 0) + v;
    }
    return out;
  }
  function chips(delta) {
    var order = ["study", "energy", "happy", "social", "money"], h = "";
    order.forEach(function (k) {
      var v = delta[k];
      if (!v) return;
      var txt = k === "money" ? (v > 0 ? "+$" + v : "-$" + (-v)) : (v > 0 ? "+" : "") + v + " " + LABEL[k];
      h += '<span class="chip ' + (v > 0 ? "up" : "down") + '">' + txt + "</span>";
    });
    return h ? '<div class="chips">' + h + "</div>" : "";
  }
  function setFlags(o) {
    (o.set || []).forEach(function (f) { S.flags[f] = 1; });
    (o.unset || []).forEach(function (f) { delete S.flags[f]; });
    if (o.memory) S.memories.push(fill(o.memory));
  }
  function journal(t) { S.journal.unshift({ when: YEARS[year() - 1] + " " + semName(), text: t }); if (S.journal.length > 40) S.journal.pop(); }

  /* ---------- new game ---------- */
  function newGame(name, majorId, homeId) {
    var home = D.homes.filter(function (h) { return h.id === homeId; })[0];
    var used = {};
    function person() { var n; do { n = pick(D.firstNames); } while (used[n]); used[n] = 1; return n; }
    S = {
      name: name || "Ace", major: majorId, home: homeId, homeName: home.name,
      npc: { roommate: person(), bestie: person(), crush: person(), rival: person(), prof: "Dr. " + pick(D.lastNames) },
      sem: 1, week: 1, study: 0, nextStudy: 0,
      stats: { energy: 80, happy: 65, social: 20, money: home.money },
      gpa: 0, points: 0, credits: 0, terms: [],
      flags: {}, seen: {}, memories: [], journal: [], probation: 0, taken: {}
    };
    apply(home.effects);
    show("week");
  }

  /* ---------- weekly loop ---------- */
  function chooseAction(a) {
    var delta = apply(a.effects);
    var line = fill(pick(a.lines));
    var ev = nextEvent();
    if (ev) { S.seen[ev.id] = (S.seen[ev.id] || 0) + 1; show("event", { ev: ev, pre: line, preDelta: delta }); }
    else show("quiet", { pre: line, preDelta: delta });
  }
  function nextEvent() {
    var sn = semName(), y = year();
    var fixed = D.events.filter(function (e) {
      var f = e.fixed;
      return f && !S.seen[e.id] && f.week === S.week && f.sem === sn && (!f.year || f.year === y) && meets(e.req);
    });
    if (fixed.length) return fixed[0];
    if (rnd() > 0.85) return null;
    var pool = D.events.filter(function (e) {
      if (e.fixed) return false;
      if (S.seen[e.id] && !e.repeat) return false;
      if (e.repeat && S.lastEvent === e.id) return false;
      return meets(e.req);
    });
    if (!pool.length) return null;
    var total = 0;
    pool.forEach(function (e) { e._w = (e.weight || 1) / (1 + (S.seen[e.id] || 0)); total += e._w; });
    var r = rnd() * total;
    for (var i = 0; i < pool.length; i++) { r -= pool[i]._w; if (r <= 0) { S.lastEvent = pool[i].id; return pool[i]; } }
    return pool[pool.length - 1];
  }
  function resolve(choice, after) {
    var delta = apply(choice.effects), o = choice, text = choice.result || "";
    if (choice.outcomes) {
      var r = rnd(), acc = 0;
      for (var i = 0; i < choice.outcomes.length; i++) {
        acc += choice.outcomes[i].chance;
        o = choice.outcomes[i];
        if (r <= acc) break;
      }
      apply(o.effects, delta);
      text = o.result;
      setFlags(choice);
    }
    setFlags(o);
    var filled = fill(text);
    journal(filled);
    var ending = choice.ending || o.ending;
    show("result", { title: view.ev ? view.ev.title : view.title, text: filled, delta: delta, ending: ending, after: after || "week" });
  }
  function endWeek() {
    apply({ energy: -6, money: -40, happy: -3, social: -2 });
    if (S.stats.money < -600) return finish("broke");
    if (S.stats.happy <= 0) {
      return show("event", { ev: D.crises.rock_bottom, crisis: true });
    }
    if (S.stats.energy <= 0) {
      var c = D.crises.exhausted, delta = apply(c.effects);
      delta.energy = c.setEnergy - S.stats.energy; S.stats.energy = c.setEnergy;
      S.week++;
      return show("result", { title: c.title, text: fill(c.text), delta: delta, after: "advance" });
    }
    S.week++;
    advance();
  }
  function advance() {
    if (S.week > WEEKS) show("finals"); else show("week");
  }

  /* ---------- finals and grades ---------- */
  function letter(p) { return p >= 3.5 ? "A" : p >= 2.5 ? "B" : p >= 1.5 ? "C" : p >= 0.7 ? "D" : "F"; }
  var PTS = { A: 4, B: 3, C: 2, D: 1, F: 0 };
  function takeFinals(f) {
    var delta = {}, bonus = f.bonus, note = "";
    if (f.needEnergy && S.stats.energy < f.needEnergy) { bonus = -0.15; note = f.tired; }
    var tired = S.stats.energy < 20 ? 0.3 : 0;
    apply(f.effects, delta);
    var g = 1.3 + 0.3 * S.study - major().diff + bonus - tired + (rnd() * 0.4 - 0.2);
    g = clamp(g, 0, 4.3);
    var m = major().courses[year() - 1], names = m.slice();
    var pool = D.genEds.filter(function (c) { return !S.taken[c] && names.indexOf(c) < 0; });
    while (names.length < 4 && pool.length) { var c = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; names.push(c); S.taken[c] = 1; }
    var sum = 0, rows = names.map(function (n) {
      var L = letter(g + (rnd() - 0.5)); sum += PTS[L]; return { name: n, grade: L };
    });
    var semGpa = sum / rows.length;
    S.points += sum * 3; S.credits += rows.length * 3; S.gpa = S.points / S.credits;
    S.terms.push(semGpa);
    var warn = "", ending = null;
    if (S.gpa < 2) { S.probation++; if (S.probation >= 2) ending = "suspended"; else warn = D.crises.probation; }
    else S.probation = 0;
    journal("Finished " + YEARS[year() - 1] + " " + semName() + " with a " + semGpa.toFixed(2) + ".");
    show("report", { rows: rows, semGpa: semGpa, delta: delta, note: note, warn: warn, ending: ending });
  }
  function afterReport() {
    if (view.ending) return finish(view.ending);
    if (S.sem >= SEMS) return finish(graduation());
    if (S.sem % 2 === 0) return show("summer");
    S.stats.energy = clamp(S.stats.energy + 30, 0, 100); S.stats.happy = clamp(S.stats.happy + 5, 0, 100);
    nextSem(D.crises.winter);
  }
  function nextSem(note) {
    S.sem++; S.week = 1; S.study = S.nextStudy || 0; S.nextStudy = 0;
    S.stats.money -= D.fees.amount;
    show("week", { note: note + " " + D.fees.text });
  }
  function chooseSummer(o) {
    var delta = apply(o.effects);
    setFlags(o);
    if (o.nextStudy) S.nextStudy = o.nextStudy;
    S.stats.energy = 90;
    var t = fill(o.result); journal(t);
    S.sem++; S.week = 1; S.study = S.nextStudy || 0; S.nextStudy = 0;
    S.stats.money -= D.fees.amount;
    show("result", { title: "Summer", text: t, delta: delta, after: "week" });
  }

  /* ---------- endings ---------- */
  function graduation() {
    var g = S.gpa;
    return g >= 3.9 ? "grad_summa" : g >= 3.7 ? "grad_magna" : g >= 3.5 ? "grad_cum" : g >= 2.3 ? "grad" : "grad_barely";
  }
  function finish(id) {
    S.ending = id; show("ending");
  }

  /* ---------- rendering ---------- */
  function show(screen, data) {
    view = data || {}; view.screen = screen;
    render();
    if (S && (screen === "week" || screen === "finals" || screen === "summer" || screen === "ending")) { S.screen = screen; save(); }
    window.scrollTo(0, 0);
  }
  function bar(k, label) {
    var v = Math.round(S.stats[k]);
    return '<div class="stat"><div class="sl"><span>' + label + "</span><b>" + v + '</b></div><div class="meter' + (v < 25 ? " low" : "") + '"><i style="width:' + v + '%"></i></div></div>';
  }
  function hud() {
    var m = S.stats.money, prep = clamp(S.study / 9, 0, 1) * 100;
    return '<div class="term"><span class="pill">' + YEARS[year() - 1] + " year</span><span class=\"pill\">" + (semName() === "fall" ? "Fall" : "Spring") + '</span><span class="pill gold">' +
      (S.week > WEEKS ? "Finals" : "Week " + S.week + " of " + WEEKS) + '</span><span class="who">' + esc(S.name) + " · " + esc(major().name) + "</span></div>" +
      '<div class="stats">' +
      '<div class="stat big"><div class="sl"><span>GPA</span></div><div class="num">' + (S.credits ? S.gpa.toFixed(2) : "–") + "</div></div>" +
      '<div class="stat"><div class="sl"><span>Classes</span><b>' + (S.study < 3 ? "behind" : S.study < 6 ? "okay" : S.study < 9 ? "solid" : "ahead") + '</b></div><div class="meter gold' + (S.study < 3 ? " low" : "") + '"><i style="width:' + prep + '%"></i></div></div>' +
      bar("energy", "Energy") + bar("happy", "Happiness") + bar("social", "Social") +
      '<div class="stat big"><div class="sl"><span>Money</span></div><div class="num' + (m < 0 ? " neg" : "") + '">' + (m < 0 ? "-$" + (-m) : "$" + m) + "</div></div>" +
      "</div>";
  }
  function options(list, fn) {
    view.handlers = [];
    return '<div class="opts">' + list.map(function (o, i) {
      var ok = meets(o.req);
      view.handlers.push(ok ? function () { fn(o); } : null);
      return '<button class="opt" data-i="' + i + '"' + (ok ? "" : " disabled") + '><span class="k">' + (i + 1) + '</span><span class="ot">' + fill(o.label) +
        (o.hint || o.text ? '<small>' + esc(o.hint || o.text) + "</small>" : "") +
        (ok ? "" : "<small>" + esc(o.lockedHint || needText(o.req)) + "</small>") + "</span></button>";
    }).join("") + "</div>";
  }
  function cont(fn, label) {
    view.handlers = [fn];
    return '<div class="opts"><button class="opt go" data-i="0"><span class="k">↵</span><span class="ot">' + (label || "Continue") + "</span></button></div>";
  }
  function pre() {
    return view.pre ? '<div class="pre"><p>' + view.pre + "</p>" + chips(view.preDelta) + "</div>" : "";
  }
  function journalHtml() {
    if (!S.journal.length) return "";
    return '<details class="journal"><summary>Journal</summary><ul>' + S.journal.slice(0, 12).map(function (j) {
      return "<li><span>" + esc(j.when) + "</span>" + j.text + "</li>";
    }).join("") + "</ul></details>";
  }

  function render() {
    var s = view.screen, h = "";
    if (s === "title") {
      var sv = load();
      h = '<section class="card hero"><p class="kicker">A college life game</p><h1>ULM Simulator</h1>' +
        "<p>Four years in Monroe, Louisiana. Go to class or don't. Make friends, make rent, survive finals, and try to walk across the stage with your GPA and your sanity intact.</p>";
      view.handlers = [];
      h += '<div class="opts">';
      if (sv && sv.screen && sv.screen !== "ending") { view.handlers.push(function () { S = sv; show(S.screen); }); h += '<button class="opt go" data-i="0"><span class="k">1</span><span class="ot">Continue<small>' + esc(sv.name) + ", " + YEARS[Math.ceil(sv.sem / 2) - 1] + " year</small></span></button>"; }
      var n = view.handlers.length;
      view.handlers.push(function () { show("create"); });
      h += '<button class="opt' + (n ? "" : " go") + '" data-i="' + n + '"><span class="k">' + (n + 1) + '</span><span class="ot">New student</span></button></div></section>';
    }
    else if (s === "create") {
      h = '<section class="card"><p class="kicker">Admissions</p><h2>Welcome to ULM</h2><form id="cf">' +
        '<label class="fl">Your name<input id="nm" maxlength="20" autocomplete="off" placeholder="First name"></label>' +
        '<p class="fl">Major</p><div class="grid">' + D.majors.map(function (m, i) {
          return '<label class="tile"><input type="radio" name="mj" value="' + m.id + '"' + (i ? "" : " checked") + "><span><b>" + esc(m.name) + "</b><small>" + esc(m.blurb) + "</small></span></label>";
        }).join("") + "</div>" +
        '<p class="fl">Where are you from?</p><div class="grid">' + D.homes.map(function (m, i) {
          return '<label class="tile"><input type="radio" name="hm" value="' + m.id + '"' + (i ? "" : " checked") + "><span><b>" + esc(m.name) + "</b><small>" + esc(m.blurb) + "</small></span></label>";
        }).join("") + "</div>" +
        '<div class="opts"><button class="opt go" type="submit"><span class="k">↵</span><span class="ot">Move in</span></button></div></form></section>';
    }
    else if (s === "ending") { h = endingHtml(); }
    else {
      h = hud() + '<section class="card">';
      if (s === "week") {
        h += (view.note ? '<div class="pre"><p>' + esc(view.note) + "</p></div>" : "") +
          '<p class="kicker">' + (S.week === 1 ? "A new semester" : "Week " + S.week) + "</p><h2>What is the plan this week?</h2>" + options(D.actions, chooseAction);
      } else if (s === "event") {
        var e = view.ev;
        h += pre() + '<p class="kicker">' + (view.crisis ? "Uh oh" : "This week") + "</p><h2>" + esc(e.title) + "</h2><p>" + fill(e.text) + "</p>" +
          options(e.choices, function (c) { resolve(c, view.crisis ? "crisis" : "week"); });
      } else if (s === "quiet") {
        h += '<p class="kicker">This week</p><h2>A quiet one</h2><p>' + view.pre + "</p>" + chips(view.preDelta) + cont(endWeek);
      } else if (s === "result") {
        var v = view;
        h += '<p class="kicker">' + esc(v.title) + '</p><p class="res">' + v.text + "</p>" + chips(v.delta) +
          cont(function () {
            if (v.ending) return finish(v.ending);
            if (v.after === "advance") return advance();
            if (v.after === "crisis") { S.week++; return advance(); }
            if (v.title === "Summer") return show("week", { note: D.fees.text });
            endWeek();
          });
      } else if (s === "finals") {
        h += '<p class="kicker">Finals week</p><h2>How are you handling finals?</h2><p>The library is open 24 hours and every table is taken. Your coursework this semester has been ' +
          (S.study < 3 ? "rough" : S.study < 6 ? "okay" : S.study < 9 ? "solid" : "excellent") + ".</p>" + options(D.finals, takeFinals);
      } else if (s === "report") {
        h += '<p class="kicker">Grades are posted</p><h2>' + YEARS[year() - 1] + " " + (semName() === "fall" ? "Fall" : "Spring") + "</h2>" +
          (view.note ? "<p>" + esc(view.note) + "</p>" : "") +
          '<table class="grades">' + view.rows.map(function (r) { return "<tr><td>" + esc(r.name) + '</td><td class="g g' + r.grade + '">' + r.grade + "</td></tr>"; }).join("") +
          '<tr class="tot"><td>Semester GPA</td><td>' + view.semGpa.toFixed(2) + '</td></tr><tr class="tot"><td>Cumulative GPA</td><td>' + S.gpa.toFixed(2) + "</td></tr></table>" +
          (view.warn ? '<p class="warn">' + esc(view.warn) + "</p>" : "") + chips(view.delta) + cont(afterReport);
      } else if (s === "summer") {
        h += '<p class="kicker">Summer</p><h2>Three months off. What do you do?</h2>' + options(D.summers, chooseSummer);
      }
      h += "</section>" + journalHtml();
    }
    app.innerHTML = h;
    if (s === "create") {
      document.getElementById("cf").onsubmit = function (ev) {
        ev.preventDefault();
        var f = ev.target;
        newGame(document.getElementById("nm").value.trim().slice(0, 20), f.mj.value, f.hm.value);
      };
      document.getElementById("nm").focus();
    }
    var b = app.querySelector(".opt:not([disabled])"); if (b && s !== "create") b.focus({ preventScroll: true });
  }

  function endingHtml() {
    var E = D.endings, e = E[S.ending], grad = S.ending.indexOf("grad") === 0, X = E.grad_extra, extra = [];
    if (grad) {
      if (S.flags.startup_patient) extra.push(X.startup_patient);
      else extra.push(S.flags.job_offer ? X.job_offer : X.no_job);
      ["research", "dating", "ride_or_die"].forEach(function (f) { if (S.flags[f]) extra.push(X[f]); });
      extra.push(X.closing);
    }
    var sup = D.superlatives.filter(function (x) { return meets(x.req); })[0];
    var mem = S.memories.slice(-7);
    view.handlers = [function () { wipe(); S = null; show("title"); }, copySummary];
    return '<section class="card diploma"><p class="kicker">' + (grad ? "Class of four years later" : "The end, for now") + "</p><h1>" + esc(e.title) + "</h1>" +
      '<p class="who2">' + esc(S.name) + " · " + esc(major().name) + "</p>" +
      "<p>" + fill(e.text) + "</p>" + extra.map(function (t) { return "<p>" + fill(t) + "</p>"; }).join("") +
      '<div class="final"><div><span>Final GPA</span><b>' + (S.credits ? S.gpa.toFixed(2) : "–") + "</b></div><div><span>Semesters</span><b>" + S.terms.length + "</b></div><div><span>Bank</span><b>" +
      (S.stats.money < 0 ? "-$" + (-S.stats.money) : "$" + S.stats.money) + "</b></div><div><span>Social</span><b>" + Math.round(S.stats.social) + "</b></div></div>" +
      '<p class="sup">Voted: ' + esc(sup.text) + "</p>" +
      (mem.length ? '<h3>What you will remember</h3><ul class="mem">' + mem.map(function (m) { return "<li>" + m + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="opts two"><button class="opt go" data-i="0"><span class="k">1</span><span class="ot">Play again</span></button>' +
      '<button class="opt" data-i="1"><span class="k">2</span><span class="ot" id="cp">Copy my result</span></button></div></section>';
  }
  function copySummary() {
    var e = D.endings[S.ending];
    var t = "ULM Simulator: " + e.title + ". " + major().name + ", final GPA " + (S.credits ? S.gpa.toFixed(2) : "n/a") + ". " + location.href.split("#")[0];
    var done = function () { var el = document.getElementById("cp"); if (el) el.textContent = "Copied"; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () {}); 
  }

  /* ---------- input ---------- */
  app.addEventListener("click", function (ev) {
    var b = ev.target.closest(".opt[data-i]");
    if (!b || b.disabled) return;
    var f = view.handlers && view.handlers[+b.dataset.i];
    if (f) f();
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.target.tagName === "INPUT" || ev.metaKey || ev.ctrlKey || ev.altKey || !view.handlers) return;
    var n = parseInt(ev.key, 10);
    if (n >= 1 && n <= view.handlers.length && view.handlers[n - 1]) { ev.preventDefault(); view.handlers[n - 1](); }
  });

  window.ULMGame = { state: function () { return S; }, view: function () { return view; } };
  show("title");
})();
