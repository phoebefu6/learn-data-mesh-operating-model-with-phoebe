/* learn-data-mesh-operating-model-with-phoebe - the widgets. Every number comes from DMO_LIVE, computed on this page. */
(function () {
  "use strict";
  var D = window.DMO_LIVE;
  if (!D) return;

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function num(v, dp) { var s = Math.abs(v).toFixed(dp || 0).split("."); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return (v < 0 && +s.join("").replace(/,/g, "") ? "-" : "") + s.join("."); }
  function usd(v) { return v < 0 ? "-$" + num(-v) : "$" + num(v); }
  function pct(v) { return num(v * 100) + "%"; }
  function head(box, title, rail) { add(box, el("h4", "dmo-title", title), el("p", "dmo-rail", rail)); }
  function pills(items, cur, onPick, label) {
    var row = el("div", "dmo-pills"); row.setAttribute("role", "group"); row.setAttribute("aria-label", label);
    items.forEach(function (it) {
      var b = el("button", "dmo-pill" + (it.key === cur ? " is-on" : "") + (it.warn ? " is-warn" : ""), it.label);
      b.type = "button"; b.dataset.key = label + it.key; b.setAttribute("aria-pressed", it.key === cur ? "true" : "false");
      b.addEventListener("click", function () { onPick(it.key); });
      row.appendChild(b);
    });
    return row;
  }
  function plain(list) { return list.map(function (v) { return { key: v, label: String(v) }; }); }
  function number(label, value, key, onSet, min, max, whole) {
    var l = el("label", "dmo-num"), i = el("input");
    i.type = "number"; i.min = min; i.max = max; i.step = whole ? 1 : "any"; i.value = value; i.dataset.key = key;
    i.addEventListener("change", function () { var v = parseFloat(i.value); if (whole) v = Math.round(v); if (!isFinite(v) || v < min || v > max) { i.value = value; return; } onSet(v); });
    return add(l, el("span", null, label), i);
  }
  function choice(label, items, value, key, onSet) {
    var l = el("label", "dmo-num"), s = el("select"); s.dataset.key = key;
    items.forEach(function (it) { var o = el("option", null, it[1]); o.value = it[0]; if (it[0] === value) o.selected = true; s.appendChild(o); });
    s.addEventListener("change", function () { onSet(s.value); });
    return add(l, el("span", null, label), s);
  }
  function bar(share, cls) { var w = el("span", "dmo-track"), f = el("span", "dmo-fill" + (cls ? " " + cls : "")); f.style.width = Math.min(100, Math.max(share * 100, share > 0 ? 0.6 : 0)) + "%"; w.appendChild(f); return w; }
  function row(name, share, value, cls) { return add(el("div", "dmo-bar"), el("span", "dmo-bname", name), bar(share, cls), el("b", "dmo-bval", value)); }
  function mount(id, draw) {
    var box = document.getElementById(id);
    if (!box) return;
    box.classList.add("dmo-box");
    var again = function () {
      var f = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
      var open = Array.prototype.map.call(box.querySelectorAll("details[open]"), function (d) { return d.dataset.key; });
      box.innerHTML = ""; draw(box, again);
      box.querySelectorAll("details").forEach(function (d) { if (open.indexOf(d.dataset.key) >= 0) d.open = true; });
      if (f) box.querySelectorAll("[data-key]").forEach(function (n) { if (n.dataset.key === f) n.focus(); });
    };
    again();
  }
  function days(r) { return r.state === "ok" ? num(r.total, 1) + " days" : r.state === "full" ? "too full to measure" : "never catches up"; }

  /* ---------- session 1: how full is the team ---------- */
  var W = { week: 12, people: 22 };
  mount("dmo-queue", function (box, again) {
    head(box, "How long does a request wait?", "Computed here: 120,000 random requests go through the queue, from a fixed starting number, so you always get the same result. Assumed: 5 days of work, 0.4 days of pipeline work, 3 more days when a person changes to another business area, and 2 people who only keep the system running.");
    add(box, el("p", "dmo-label", "Requests a week"), pills(plain([8, 10, 11, 12, 13, 14]), W.week, function (k) { W.week = k; again(); }, "Requests a week"),
      el("p", "dmo-label", "People in the central team"), pills(plain([22, 23, 24, 26]), W.people, function (k) { W.people = k; again(); }, "People"));
    var r = D.run({ week: W.week, people: W.people }), ok = r.state === "ok", two = el("div", "dmo-two"), a = el("div", "dmo-part"), b = el("div", "dmo-part");
    add(a, el("p", "dmo-label", "How busy the team is"), el("p", "dmo-big", pct(r.load)), bar(r.load, r.load > 0.85 ? "is-amber" : ""), el("p", "dmo-small", r.load >= 1 ? "More work arrives than the team can finish." : "The rest of the time somebody is free."));
    add(b, el("p", "dmo-label", "From question to answer"), el("p", "dmo-big", ok ? num(r.total, 1) + " working days" : r.state === "full" ? "too full to measure" : "the queue never ends"),
      ok ? bar(r.total / 20, "") : null, el("p", "dmo-small", ok ? num(r.wait, 1) + " days waiting, " + num(r.total - r.wait, 1) + " days of work. One request in ten takes longer than " + num(r.slow, 1) + " days." : r.state === "full" ? "Above 97% busy, one run cannot give a steady average." : "After a year, about " + num(r.backlog) + " requests are still waiting."));
    var out = add(two, a, b); out.setAttribute("aria-live", "polite"); box.appendChild(out);
  });

  /* ---------- session 2: where to cut ---------- */
  var cutKey = "job";
  mount("dmo-cut", function (box, again) {
    head(box, "Cut the same company five ways", "Computed here: which of 24 questions need data from more than one domain, and the time to an answer with 22 people and a working platform. Constructed: the questions and which data each one needs. Your own 24 questions will give other numbers.");
    box.appendChild(pills(Object.keys(D.CUTS).map(function (k) { return { key: k, label: D.CUTS[k].label }; }), cutKey, function (k) { cutKey = k; again(); }, "Cut"));
    var x = D.cut(cutKey), r = D.cutRun(cutKey), list = el("div", "dmo-bars");
    add(list, row("Domains", x.domains.length / 24, String(x.domains.length)), row("Questions that cross a border", x.share, x.crossing.length + " of " + x.requests, "is-amber"));
    var say = el("p", "dmo-result" + (r.state === "ok" ? "" : " is-bad"), r.state === "ok" ? "An answer takes " + num(r.total, 1) + " days on average. The 18 people outside the platform team split into groups of " + r.staff.join(", ") + "." : "This cannot work. 18 people cannot staff " + x.domains.length + " domains: some domains would have nobody."); say.setAttribute("aria-live", "polite");
    add(box, list, say);
    var d = el("details", "dmo-work"); d.dataset.key = "cross"; d.appendChild(el("summary", null, "Show the " + x.crossing.length + " questions that cross a border"));
    x.crossing.forEach(function (c) { add(d, add(el("p", "dmo-line"), el("b", null, c.text), el("span", null, c.domains.length > 4 ? c.domains.length + " domains" : c.domains.join(" + ")))); });
    box.appendChild(d);
  });

  /* ---------- session 3: does a shared platform pay ---------- */
  var P = { domains: 6, week: 12 };
  mount("dmo-platform", function (box, again) {
    head(box, "Does a shared platform pay for itself?", "Computed here: the work and tools it saves in a year, minus what it costs. Assumed: 4 days of pipeline work and 3 days of handover for each request without a platform, a tenth of that with one, 4 platform people at $95,000, $450,000 of tools, and $150,000 a year for each domain that builds its own.");
    add(box, el("p", "dmo-label", "Domains"), pills(plain([2, 3, 6, 12]), P.domains, function (k) { P.domains = k; again(); }, "Domains"),
      el("p", "dmo-label", "Requests a week, all domains together"), pills(plain([4, 12, 24]), P.week, function (k) { P.week = k; again(); }, "Requests"));
    var r = D.platform(P.week, P.domains), top = 3700000, l = el("div", "dmo-bars");
    add(l, row("Saved: people's time", r.money / top, usd(r.money)), row("Saved: tools not built twice", r.stacks / top, usd(r.stacks)), row("Cost of the platform", r.cost / top, usd(r.cost), "is-amber"));
    var say = el("p", "dmo-result" + (r.net < 0 ? " is-bad" : ""), r.net < 0 ? "It loses " + usd(-r.net) + " a year. " : "It saves " + usd(r.net) + " a year. "); say.setAttribute("aria-live", "polite");
    say.textContent += "With " + P.domains + " domains it breaks even at " + num(D.breakEven(P.domains), 1) + " requests a week.";
    add(box, l, say, el("p", "dmo-small", "Time saved: " + num(r.days) + " working days, the work of " + num(r.people, 1) + " people. That is money only if you use those days for something else. The first year of building the platform, before it helps anybody, is not in this sum."));
  });

  /* ---------- session 4: the bench ---------- */
  var MODEL = [["central", "One central team"], ["split", "A team in each domain"]], PLAT = [["none", "None: each domain builds its own"], ["half", "Half built"], ["working", "Working"]],
    RULE = [["own", "Written down, nobody checks"], ["board", "A person reviews all eight rules"], ["machine", "Checks for five, nobody for three"], ["both", "Checks for five, a person for three"]];
  var CASES = { today: { label: "Varnholt today", people: 22, domains: 6, week: 12, cross: 0.3 }, grown: { label: "Two more requests a week", people: 22, domains: 6, week: 14, cross: 0.3 },
    small: { label: "A small group", people: 8, domains: 3, week: 3.5, cross: 0.3 } };
  var kase = "today", c = copy(CASES.today), set = { platform: "working", rules: "machine" }, X = {}, swept = null, worse = false, checked = false;
  function copy(o) { return { people: o.people, domains: o.domains, week: o.week, cross: o.cross }; }
  function card(name, r, win, base) {
    var n = el("div", "dmo-card" + (win ? " is-win" : r.state === "ok" ? "" : " is-out")); n.dataset.side = r.c.model;
    var why = { ok: win ? "Answers sooner" : "Keeps up", team: "The queue never ends", full: "Above 97% busy: too full to measure", board: "The reviewer is the queue" }[r.state];
    add(n, el("p", "dmo-cname", name), el("p", "dmo-state", why), el("p", "dmo-cost", days(r)));
    var t = el("dl", "dmo-facts"), f = [["Busiest team", isFinite(r.load) ? pct(r.load) : "nobody there"], ["Waiting", r.wait == null ? "-" : num(r.wait, 1) + " days"], ["One in ten takes over", r.slow == null ? "-" : num(r.slow, 1) + " days"], ["Left waiting after a year", num(Math.max(0, r.backlog))],
      ["Cost a year", usd(r.cost)], ["of which work and tools paid twice", usd(r.repeated)], ["Rule breaches a year", num(r.breaches)]];
    f.forEach(function (x) { add(t, el("dt", null, x[0]), el("dd", null, x[1])); });
    var d = el("details", "dmo-work"); d.dataset.key = "w" + r.c.model; d.appendChild(el("summary", null, "Show the arithmetic"));
    [["People " + usd(r.peopleCost), r.c.people + " x " + usd(X.person || D.A.person)], ["Tools " + usd(r.tools), r.c.model === "central" ? "one stack" : r.c.platform === "none" ? r.c.domains + " stacks" : "one platform + " + pct(D.LEFT[r.c.platform]) + " of " + r.c.domains + " own stacks"],
      ["Work on one request " + num(r.days, 2) + " days", r.c.model === "central" ? "work + shared pipelines + the average time lost changing area" : "work + own pipelines + handover for the share that crosses a border"],
      ["Teams", r.staff ? r.staff.join(", ") + " people" + (r.c.platform === "none" ? "" : ", and " + (X.platformPeople || D.A.platformPeople) + " on the platform") : r.c.people - 2 + " on requests, 2 keep the system running"],
      ["Waiting for a review", r.review ? num(r.review, 1) + " days" : r.state === "board" ? "never ends" : "none"]].forEach(function (x) { add(d, add(el("p", "dmo-line"), el("b", null, x[0]), el("span", null, x[1]))); });
    return add(n, t, d);
  }
  mount("dmo-bench", function (box, again) {
    head(box, "Central team or domains?", "Computed here: 120,000 random requests for each side, from a fixed starting number. Assumed: every time, wage, tool price and error rate. You can change them below. Varnholt is constructed.");
    var on = function (k) { return function (v) { c[k] = v; kase = ""; worse = false; swept = null; again(); }; };
    box.appendChild(pills(Object.keys(CASES).map(function (k) { return { key: k, label: CASES[k].label }; }), worse ? "" : kase, function (k) { kase = k; c = copy(CASES[k]); worse = false; set = { platform: "working", rules: "machine" }; again(); }, "Pick a case"));
    var ins = el("div", "dmo-ins");
    add(ins, number("Data people, all together", c.people, "people", on("people"), 3, 400, true), number("Domains", c.domains, "domains", on("domains"), 1, 40, true), number("Requests a week", c.week, "week", on("week"), 0.1, 400), number("Requests that cross a border, %", Math.round(c.cross * 100), "cross", function (v) { on("cross")(v / 100); }, 0, 100),
      choice("Shared platform", PLAT, set.platform, "platform", function (v) { set.platform = v; worse = false; again(); }), choice("How rules are kept", RULE, set.rules, "rules", function (v) { set.rules = v; worse = false; again(); }));
    box.appendChild(ins);
    var w = el("button", "dmo-pill is-warn" + (worse ? " is-on" : ""), "Make it worse: split with no platform"); w.type = "button"; w.id = "dmo-worse"; w.dataset.key = "worse";
    w.addEventListener("click", function () { kase = "today"; c = copy(CASES.today); set = { platform: "none", rules: "own" }; worse = true; again(); });
    box.appendChild(add(el("div", "dmo-pills"), w));
    var a = D.run(D.merge(c, { model: "central", rules: worse ? "machine" : set.rules }), X), s = D.run(D.merge(c, { model: "split", platform: set.platform, rules: set.rules }), X);
    var win = a.total == null ? (s.total == null ? "" : "split") : s.total == null || a.total <= s.total ? "central" : "split", say = el("p", "dmo-result" + (worse || !win ? " is-bad" : "")); say.id = "dmo-answer"; say.setAttribute("aria-live", "polite");
    say.textContent = worse ? "Six domains, six sets of pipelines. The busiest team is " + pct(s.load) + " busy, so its queue never ends. Work and tools paid twice cost " + usd(s.repeated) + " a year, and rule breaches go from " + num(a.breaches) + " to " + num(s.breaches) + "."
      : !win ? "Neither side can be measured as keeping up. Add people, or accept fewer requests." : (win === "central" ? "The central team answers sooner" : "The domains answer sooner") + (a.total != null && s.total != null ? ", by " + num(Math.abs(a.total - s.total), 1) + " days. " : ": the other side does not keep up. ") + (s.cost === a.cost ? "Both cost the same." : "The domains cost " + usd(Math.abs(s.cost - a.cost)) + (s.cost > a.cost ? " more" : " less") + " a year.");
    add(box, say, add(el("div", "dmo-cards"), card("One central team", a, win === "central"), card("A team in each domain", s, win === "split")));
    var as = el("details", "dmo-assume"), ag = el("div", "dmo-ins"); as.dataset.key = "assume"; as.appendChild(el("summary", null, "Change the assumptions (14 numbers)"));
    [["work", "Work on one request, days"], ["context", "Extra days when a central person changes area"], ["plumbing", "Pipeline work for each request with no platform, days"], ["handover", "Work for the other domain when a request crosses, days"], ["centralUpkeep", "Central people who only keep the system running"], ["platformPeople", "People on the platform"],
      ["person", "One person a year, $"], ["centralStack", "Central tools a year, $"], ["platformStack", "Platform tools a year, $"], ["ownStack", "Own tools for one domain a year, $"], ["missCentral", "Chance that the central team misses a rule"], ["missDomain", "Chance that a domain misses a rule"], ["boardCatch", "Share of misses a reviewer finds"], ["review", "Time to review one answer, days"]].forEach(function (q) {
      var whole = q[0] === "centralUpkeep" || q[0] === "platformPeople", chance = q[0].indexOf("miss") === 0 || q[0] === "boardCatch";
      ag.appendChild(number(q[1], X[q[0]] == null ? D.A[q[0]] : X[q[0]], "a" + q[0], function (v) { X[q[0]] = v; worse = false; again(); }, q[0] === "work" ? 0.1 : 0, chance ? 1 : 1e7, whole));
    });
    var reset = el("button", "dmo-pill", "Put them back"); reset.type = "button"; reset.dataset.key = "reset"; reset.addEventListener("click", function () { X = {}; again(); });
    add(box, add(as, ag, reset));
    var ck = el("button", "dmo-pill is-go", "Check it against the formula"), sw = el("button", "dmo-pill is-go", "Try all 240 cases"); ck.type = sw.type = "button"; ck.dataset.key = ck.id = "dmo-check"; sw.dataset.key = sw.id = "dmo-sweep";
    ck.addEventListener("click", function () { checked = true; again(); });
    sw.addEventListener("click", function () { sw.textContent = "Working..."; sw.disabled = true; setTimeout(function () { swept = D.sweep(20000); again(); }, 30); });
    box.appendChild(add(el("div", "dmo-pills"), ck, sw));
    if (checked) {
      var l = el("div", "dmo-bars"); l.id = "dmo-checked";
      [[3, 0.8], [10, 0.9], [18, 0.9]].forEach(function (q) { var wk = q[0] * q[1] / 5.4 * 5, m = D.run({ people: q[0] + 2, week: wk }, { context: 0 }).wait, f = D.formula(wk / 5, 5.4, q[0]).wait; l.appendChild(row(q[0] + " people, " + pct(q[1]) + " busy", m / 7, num(m, 2) + " / " + num(f, 2))); });
      add(box, l, el("p", "dmo-small", "Days waiting: simulation / formula. The formula is exact only for the simple case, so the time lost by changing area is set to zero here. The two never match exactly, because one run is a sample."));
    }
    if (swept) {
      var o = el("div", "dmo-bars"); o.id = "dmo-swept";
      [["working", "Working platform"], ["half", "Half-built platform"], ["none", "No platform"]].forEach(function (k) { var v = swept.wins[k[0]]; add(o, row(k[1] + ": domains sooner", (v[k[0]] || 0) / 240, String(v[k[0]] || 0)), row(k[1] + ": central sooner", v.central / 240, String(v.central)), row(k[1] + ": neither keeps up", v.nobody / 240, String(v.nobody), "is-amber")); });
      add(box, o, el("p", "dmo-small", "240 constructed groups: 5 sizes, 4 numbers of domains, 4 levels of demand, 3 shares of border crossing, with the assumptions as they came. The counts belong to this grid. They do not say how often a mesh works in real companies."));
    }
  });

  /* ---------- session 5: who gets the bill ---------- */
  var way = "central";
  mount("dmo-bill", function (box, again) {
    var total = D.run({ model: "split" }).cost, shared = D.A.platformPeople * D.A.person + D.A.platformStack;
    head(box, "One bill, four ways to split it", "Computed here: each share of the " + usd(total) + " a year that six domains with a shared platform cost on the bench. Constructed: how many requests and employees each unit has.");
    box.appendChild(pills([{ key: "central", label: "The group pays" }, { key: "heads", label: "By number of employees" }, { key: "use", label: "By requests" }, { key: "shared", label: "Platform central, the rest by requests" }], way, function (k) { way = k; again(); }, "Who pays"));
    var l = el("div", "dmo-bars"), rows = D.bills(total, way, shared), sum = 0;
    rows.forEach(function (u) { sum += u.bill; l.appendChild(row(u.unit + " (" + num(u.week, 1) + " requests a week, " + num(u.heads) + " people)", u.bill / 800000, usd(u.bill))); });
    l.appendChild(row("The group", (total - sum) / total, usd(total - sum), "is-amber"));
    add(box, l, el("p", "dmo-say", { central: "Nobody in a unit sees a price. Asking is free, so the queue grows.", heads: "Easy to work out. A unit pays the same whether it asks for one report or fifty.", use: "A unit that asks more pays more. A unit that shares its data also pays to do so, and gets nothing back.", shared: "The group pays for what everybody needs. Each unit pays for its own questions." }[way]));
  });

  /* ---------- session 6: your own group ---------- */
  var Y = { people: 22, domains: 6, week: 12, cross: 0.3 };
  mount("dmo-duel", function (box, again) {
    head(box, "Would a mesh answer sooner for you?", "Computed here: the bench from session 4, four times, for your own four numbers. Assumed: every time and error rate on that bench. A shorter wait is one reason among many, so read the six questions below as well.");
    var on = function (k) { return function (v) { Y[k] = v; again(); }; }, ins = el("div", "dmo-ins");
    add(ins, number("Data people, all together", Y.people, "people", on("people"), 3, 400, true), number("Domains", Y.domains, "domains", on("domains"), 1, 40, true), number("Requests a week", Y.week, "week", on("week"), 0.1, 400), number("Requests that cross a border, %", Math.round(Y.cross * 100), "cross", function (v) { on("cross")(v / 100); }, 0, 100));
    box.appendChild(ins);
    var u = D.duel(Y), l = el("div", "dmo-bars"), name = { central: "One central team", working: "Domains, working platform", half: "Domains, half-built platform", none: "Domains, no platform" };
    Object.keys(name).forEach(function (k) { var r = u.r[k]; l.appendChild(row(name[k] + ", " + usd(r.cost) + " a year", r.total == null ? 0 : r.total / 40, days(r), k === u.working ? "is-amber" : "")); });
    var say = el("p", "dmo-result" + (u.working === "working" ? "" : " is-bad"), u.working === "working" ? "Domains answer sooner, if the platform works." : u.working === "central" ? "The central team answers sooner. Speed is not your reason for a mesh." : "Nothing here keeps up. This is a question of people, not of shape."); say.setAttribute("aria-live", "polite");
    add(box, l, say);
  });
})();
