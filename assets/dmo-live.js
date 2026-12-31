/* learn-data-mesh-operating-model-with-phoebe - the engine. Plain JS, offline.
   A seeded queue simulation of data requests: one central team, or one small team in each domain.
   Time is in working days: 5 a week, 44 weeks, 220 a year. */
(function (root) {
  "use strict";
  var A = {
    work: 5,          /* days of real work on one request */
    context: 3,       /* extra days when a central person changes to another domain */
    plumbing: 4,      /* days of pipeline, access and monitoring work per request when nothing is shared */
    handover: 3,      /* days another domain spends to hand its data over by hand */
    centralUpkeep: 2, /* people who run the central stack */
    platformPeople: 4,/* people who build and run the shared platform */
    person: 95000, centralStack: 300000, platformStack: 450000, ownStack: 150000,
    missCentral: 0.02, missDomain: 0.05, boardCatch: 0.9, review: 0.4
  };
  var LEFT = { none: 1, half: 0.5, working: 0.1 };   /* share of plumbing and handover still done by hand */
  var RULES = 8, CHECKABLE = 5, WEEKS = 44, DAYS = 220, N = 120000, WARM = 12000, SEED = 20261230, FULL = 0.97; /* above this load a run is too short to give a steady average */
  var CASE = { people: 22, domains: 6, week: 12, cross: 0.3, model: "central", platform: "working", rules: "machine" };
  var PRESETS = {
    central: { },
    noplatform: { model: "split", platform: "none", rules: "own" },
    half: { model: "split", platform: "half" },
    working: { model: "split", platform: "working" },
    small: { people: 8, domains: 3, week: 3.5 },
    smallsplit: { people: 8, domains: 3, week: 3.5, model: "split" },
    grown: { week: 14 },
    grownsplit: { week: 14, model: "split" }
  };

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function staff(people, domains) { var o = []; for (var i = 0; i < domains; i++) o.push(Math.floor(people / domains) + (i < people % domains ? 1 : 0)); return o; }

  function draw(c, n, seed) {
    var r = rng(seed), t = 0, out = [], perDay = c.week / 5;
    for (var i = 0; i < n; i++) {
      t += -Math.log(1 - r()) / perDay;
      var home = Math.min(Math.floor(r() * c.domains), c.domains - 1), x = r() < c.cross, o = Math.floor(r() * (c.domains - 1));
      var size = -Math.log(1 - r()), hand = -Math.log(1 - r());
      out.push({ t: t, home: home, other: c.domains > 1 && x ? (o >= home ? o + 1 : o) : -1, size: size, hand: hand });
    }
    return out;
  }

  /* the exact answer for a plain queue: random arrivals, one line, k people (Erlang C) */
  function formula(perDay, days, k) {
    var a = perDay * days, sum = 0, term = 1;
    if (a >= k) return null;
    for (var i = 0; i < k; i++) { sum += term; term = term * a / (i + 1); }
    var last = term * k / (k - a), c = last / (sum + last);
    return { wait: c * days / (k - a), total: c * days / (k - a) + days, load: a / k, queue: c };
  }

  function central(c, a, reqs) {
    var k = c.people - a.centralUpkeep, base = a.work + a.plumbing * LEFT.working;
    if (k < 1) return { load: Infinity, done: [], own: [], cap: 0, parts: [Infinity] };
    var free = [], last = [], changes = 0, done = [], own = [], i, j;
    for (i = 0; i < k; i++) { free.push(0); last.push(-1); }
    for (i = 0; i < reqs.length; i++) {
      var q = reqs[i], best = 0, match = -1;
      for (j = 1; j < k; j++) if (free[j] < free[best]) best = j;
      for (j = 0; j < k; j++) if (free[j] <= q.t && last[j] === q.home && match < 0) match = j;
      if (match >= 0) best = match;
      var change = last[best] !== q.home;
      if (change) changes++;
      var s = q.size * (base + (change ? a.context : 0)), start = Math.max(q.t, free[best]);
      free[best] = start + s; last[best] = q.home;
      done.push(start + s); own.push(s);
    }
    var mean = base + a.context * changes / reqs.length, load = c.week / 5 * mean / k;
    return { load: load, parts: [load], done: done, own: own, cap: k / mean * 5, days: mean, changes: changes / reqs.length };
  }

  function push(h, e) { h.push(e); var i = h.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (before(h[p], h[i])) break; var x = h[p]; h[p] = h[i]; h[i] = x; i = p; } }
  function before(a, b) { return a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]); }
  function pop(h) {
    var top = h[0], end = h.pop();
    if (h.length) { h[0] = end; var i = 0; for (;;) { var l = 2 * i + 1, m = i; if (l < h.length && !before(h[m], h[l])) m = l; if (l + 1 < h.length && !before(h[m], h[l + 1])) m = l + 1; if (m === i) break; var x = h[m]; h[m] = h[i]; h[i] = x; i = m; } }
    return top;
  }

  function split(c, a, reqs) {
    var left = LEFT[c.platform], workers = c.people - (c.platform === "none" ? 0 : a.platformPeople);
    var mean = a.work + a.plumbing * left, hand = a.handover * left, st = staff(Math.max(workers, 0), c.domains);
    var lam = c.week / 5 / c.domains, x = c.domains > 1 ? c.cross : 0, perReq = mean + x * hand;
    var parts = st.map(function (k) { return k ? lam * perReq / k : Infinity; });
    var out = { load: Math.max.apply(null, parts), parts: parts, staff: st, done: [], own: [], days: perReq };
    out.cap = st.reduce(function (s, k) { return s + Math.min(lam, k / perReq); }, 0) * 5;
    out.room = st.reduce(function (s, k) { return s + k; }, 0) / perReq * 5;
    if (out.load >= FULL) return out;
    var free = st.map(function (k) { var f = []; for (var i = 0; i < k; i++) f.push(0); return f; }), h = [], i;
    /* events: [time, order, request, 1 = handover by the other domain, 0 = the work itself] */
    for (i = 0; i < reqs.length; i++) push(h, [reqs[i].t, i, i, reqs[i].other >= 0 && hand > 0 ? 1 : 0]);
    while (h.length) {
      var e = pop(h), q = reqs[e[2]], f = free[e[3] ? q.other : q.home], b = 0;
      for (i = 1; i < f.length; i++) if (f[i] < f[b]) b = i;
      var s = e[3] ? q.hand * hand : q.size * mean, end = Math.max(e[0], f[b]) + s;
      f[b] = end;
      out.own[e[2]] = (out.own[e[2]] || 0) + s;
      if (e[3]) push(h, [end, reqs.length + e[2], e[2], 0]); else out.done[e[2]] = end;
    }
    return out;
  }

  function breaches(c, a, n, seed) {
    var r = rng(seed + 1), miss = c.model === "central" ? a.missCentral : a.missDomain, live = 0;
    for (var i = 0; i < n; i++) for (var k = 0; k < RULES; k++) {
      var missed = r() < miss, seen = r() < a.boardCatch;
      if (!missed) continue;
      if ((c.rules === "machine" || c.rules === "both") && k < CHECKABLE) continue;
      if ((c.rules === "board" || c.rules === "both") && seen) continue;
      live++;
    }
    return live / n;
  }

  function run(over, assume, n, seed) {
    var c = merge(CASE, over || {}), a = merge(A, assume || {});
    n = n || N; seed = seed || SEED;
    var warm = Math.round(n * WARM / N), reqs = draw(c, n, seed);
    var q = c.model === "central" ? central(c, a, reqs) : split(c, a, reqs);
    var each = c.rules === "board" ? a.review : c.rules === "both" ? a.review * (RULES - CHECKABLE) / RULES : 0;
    var finished = Math.min(c.week, q.cap), boardLoad = finished / 5 * each;
    var o = { c: c, load: q.load, parts: q.parts, staff: q.staff || null, days: q.days, boardLoad: boardLoad, total: null, wait: null, slow: null, review: 0 };
    o.state = q.load >= 1 ? "team" : q.load >= FULL ? "full" : boardLoad >= FULL ? "board" : "ok";
    if (o.state === "ok") {
      var end = q.done.slice(), i;
      if (each) {
        var r = rng(seed + 2), order = end.map(function (_, i) { return i; }).sort(function (x, y) { return end[x] - end[y] || x - y; }), f = 0, sum = 0, m = 0;
        for (i = 0; i < order.length; i++) {
          var j = order[i], s = Math.max(end[j], f), z = s - Math.log(1 - r()) * each;
          if (j >= warm) { sum += z - end[j]; m++; }
          f = z; end[j] = z;
        }
        o.review = sum / m;
      }
      var tot = [], w = 0, t = 0;
      for (i = warm; i < n; i++) { var x = end[i] - reqs[i].t; tot.push(x); t += x; w += x - q.own[i]; }
      tot.sort(function (x, y) { return x - y; });
      o.total = t / tot.length; o.wait = w / tot.length; o.slow = tot[Math.floor(tot.length * 0.9)];
    }
    var made = o.state === "board" ? Math.min(finished, 5 / each) : finished, year = made * WEEKS, left = LEFT[c.platform], isC = c.model === "central";
    o.finished = made; o.backlog = (c.week - made) * WEEKS;
    o.peopleCost = c.people * a.person;
    o.tools = isC ? a.centralStack : c.platform === "none" ? c.domains * a.ownStack : a.platformStack + left * c.domains * a.ownStack;
    o.cost = o.peopleCost + o.tools;
    o.extraStacks = isC ? 0 : left * (c.domains - 1) * a.ownStack;
    o.extraDays = isC ? 0 : (a.plumbing * (left - LEFT.working) + (c.domains > 1 ? c.cross : 0) * a.handover * left) * year;
    o.repeated = o.extraStacks + o.extraDays * a.person / DAYS;
    o.breaches = breaches(c, a, n, seed) * year;
    return o;
  }

  /* the smallest number of people that keeps the average wait at or under a target */
  function need(over, target, assume, n) {
    for (var p = 3; p <= 400; p++) {
      var c = merge(over, { people: p }), full = merge(CASE, c), a = merge(A, assume || {});
      if (full.model === "split" && p - (full.platform === "none" ? 0 : a.platformPeople) < full.domains) continue;
      if (full.model === "central" && (p - a.centralUpkeep) * 5 < full.week * (a.work + a.plumbing * LEFT.working)) continue;
      if (full.model === "split" && Math.floor((p - (full.platform === "none" ? 0 : a.platformPeople)) / full.domains) * 5 < full.week / full.domains * (a.work + a.plumbing * LEFT[full.platform])) continue;
      var r = run(c, assume, n);
      if (r.state === "ok" && r.wait <= target) return { people: p, wait: r.wait, total: r.total, cost: r.cost, tools: r.tools };
    }
    return null;
  }

  /* session 2: which requests cross a border, for four ways to cut the same company (constructed) */
  var KINDS = { orders: "Orders", design: "Product designs", readings: "Machine readings", runs: "Production runs", stock: "Parts stock", deliveries: "Supplier deliveries", visits: "Service visits", invoices: "Invoices" };
  var DIVS = ["P", "V", "D"];
  var REQUESTS = [
    ["Order backlog for pumps", "P", "orders"], ["Order backlog for valves", "V", "orders"], ["Order backlog for drives", "D", "orders"],
    ["Scrap rate by pump line", "P", "runs"], ["Scrap rate by valve line", "V", "runs"], ["Machine stops in drives", "D", "readings runs"],
    ["Early warning for pump test benches", "P", "readings"], ["Energy used per valve", "V", "readings runs"], ["Design changes against scrap, drives", "D", "design runs"],
    ["Late pump orders and why", "P", "orders runs"], ["Late valve orders and why", "V", "orders runs"], ["Late drive orders and why", "D", "orders runs"],
    ["Parts stock across the group", "PVD", "stock"], ["Which suppliers deliver late", "PVD", "deliveries"], ["Stock against supplier delays", "PVD", "stock deliveries"],
    ["Repeat service visits", "PVD", "visits"], ["Visits per region", "PVD", "visits"], ["Overdue invoices", "PVD", "invoices"],
    ["Monthly sales for the board", "PVD", "invoices"], ["Pump failures in the field against test readings", "P", "visits readings"], ["Valve failures against design version", "V", "visits design"],
    ["Spare parts the field team was missing", "PVD", "visits stock"], ["Margin by customer", "PVD", "orders invoices"], ["Pump delays caused by missing parts", "P", "runs stock"]
  ];
  var FN = { orders: "Sales", design: "Engineering", readings: "Production", runs: "Production", stock: "Supply", deliveries: "Supply", visits: "Service", invoices: "Finance" };
  var SYS = { orders: "Business system", invoices: "Business system", stock: "Business system", deliveries: "Business system", readings: "Plant systems", runs: "Plant systems", design: "Design system", visits: "Service app" };
  var DN = { P: "Pumps", V: "Valves", D: "Drives" };
  var CUTS = {
    division: { label: "By product division", of: function (k, d) { return DN[d]; } },
    system: { label: "By IT system", of: function (k) { return SYS[k]; } },
    job: { label: "By job function", of: function (k) { return FN[k]; } },
    mixed: { label: "Divisions, plus three shared areas", of: function (k, d) { return { stock: "Supply", deliveries: "Supply", visits: "Service", invoices: "Finance" }[k] || DN[d]; } },
    fine: { label: "Every data set its own domain", of: function (k, d) { return DN[d] + " / " + KINDS[k]; } }
  };
  function cut(key) {
    var f = CUTS[key].of, all = {}, crossing = [], touched = {};
    Object.keys(KINDS).forEach(function (k) { DIVS.forEach(function (d) { all[f(k, d)] = 1; }); });
    REQUESTS.forEach(function (r) {
      var s = {};
      r[2].split(" ").forEach(function (k) { r[1].split("").forEach(function (d) { s[f(k, d)] = 1; }); });
      var names = Object.keys(s);
      names.forEach(function (x) { touched[x] = (touched[x] || 0) + 1; });
      if (names.length > 1) crossing.push({ text: r[0], domains: names });
    });
    return { domains: Object.keys(all).sort(), crossing: crossing, requests: REQUESTS.length, share: crossing.length / REQUESTS.length, touched: touched };
  }
  function cutRun(key) { var x = cut(key); return run({ model: "split", platform: "working", domains: x.domains.length, cross: x.share }); }

  /* session 3: what a shared platform saves and what it costs, in a year */
  function platform(week, domains, assume) {
    var a = merge(A, assume || {}), year = week * WEEKS, saved = (1 - LEFT.working) * (a.plumbing + CASE.cross * a.handover) * year;
    var savedMoney = saved * a.person / DAYS, stacks = domains * a.ownStack * (1 - LEFT.working), cost = a.platformPeople * a.person + a.platformStack;
    return { days: saved, people: saved / DAYS, money: savedMoney, stacks: stacks, cost: cost, net: savedMoney + stacks - cost };
  }
  function breakEven(domains) { for (var w = 1; w <= 400; w++) if (platform(w / 10, domains).net >= 0) return w / 10; return null; }

  /* session 5: three ways to split one bill (constructed shares) */
  var UNITS = [["Pumps", 2.4, 1900, 0], ["Valves", 1.6, 1200, 0], ["Drives", 0.7, 700, 0], ["Supply", 2.2, 900, 0], ["Service", 3.1, 1500, 0], ["Finance", 2.0, 300, 0]];
  function bills(total, way, shared) {
    var use = UNITS.reduce(function (s, u) { return s + u[1]; }, 0), heads = UNITS.reduce(function (s, u) { return s + u[2]; }, 0);
    return UNITS.map(function (u) {
      var b = way === "central" ? 0 : way === "heads" ? total * u[2] / heads : way === "use" ? total * u[1] / use : (total - shared) * u[1] / use;
      return { unit: u[0], week: u[1], heads: u[2], bill: b };
    });
  }

  /* session 6: who answers sooner over a grid of constructed groups */
  var GRID = { people: [6, 12, 24, 48, 96], domains: [2, 4, 6, 10], each: [0.3, 0.45, 0.55, 0.65], cross: [0.1, 0.3, 0.6] };
  function duel(c, n) {
    var r = { central: run(merge(c, { model: "central" }), null, n), working: run(merge(c, { model: "split", platform: "working" }), null, n), half: run(merge(c, { model: "split", platform: "half" }), null, n), none: run(merge(c, { model: "split", platform: "none" }), null, n) };
    var pick = function (keys) { var b = null; keys.forEach(function (k) { if (r[k].total != null && (b === null || r[k].total < r[b].total)) b = k; }); return b || "nobody"; };
    return { r: r, working: pick(["central", "working"]), half: pick(["central", "half"]), none: pick(["central", "none"]) };
  }
  function sweep(n) {
    var w = { working: {}, half: {}, none: {} }, by = {}, cells = 0;
    GRID.people.forEach(function (p) { by[p] = { central: 0, working: 0, nobody: 0 }; GRID.domains.forEach(function (d) { GRID.each.forEach(function (e) { GRID.cross.forEach(function (x) {
      var u = duel({ people: p, domains: d, week: p * e, cross: x }, n); cells++;
      ["working", "half", "none"].forEach(function (k) { w[k][u[k]] = (w[k][u[k]] || 0) + 1; });
      by[p][u.working]++;
    }); }); }); });
    return { cells: cells, wins: w, by: by };
  }

  var api = { A: A, LEFT: LEFT, CASE: CASE, PRESETS: PRESETS, N: N, WEEKS: WEEKS, DAYS: DAYS, RULES: RULES, CHECKABLE: CHECKABLE, SEED: SEED, FULL: FULL, KINDS: KINDS, REQUESTS: REQUESTS, CUTS: CUTS, UNITS: UNITS, GRID: GRID,
    run: run, formula: formula, need: need, cut: cut, cutRun: cutRun, platform: platform, breakEven: breakEven, bills: bills, duel: duel, sweep: sweep, merge: merge };
  root.DMO_LIVE = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
