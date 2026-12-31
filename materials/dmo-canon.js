/* Prints every number the pages may quote. node materials/dmo-canon.js > node.json   (add --quick to leave the grid out) */
const D = require("../assets/dmo-live.js");
const slim = r => ({ state: r.state, load: r.load, total: r.total, wait: r.wait, slow: r.slow, review: r.review, boardLoad: r.boardLoad, finished: r.finished, backlog: r.backlog, peopleCost: r.peopleCost, tools: r.tools, cost: r.cost, extraStacks: r.extraStacks, extraDays: r.extraDays, repeated: r.repeated, breaches: r.breaches, staff: r.staff, days: r.days });
const o = { presets: {}, rules: {}, weeks: {}, people: {}, checks: {}, seeds: {}, need: {}, cuts: {}, platform: {}, bills: {}, flips: {} };
for (const k in D.PRESETS) o.presets[k] = slim(D.run(D.PRESETS[k]));
for (const m of ["central", "split"]) for (const g of ["own", "board", "machine", "both"]) for (const w of [10, 12, 14]) o.rules[`${m}/${g}/${w}`] = slim(D.run({ model: m, rules: g, week: w }));
for (const w of [8, 9, 10, 11, 12, 13, 14, 16]) o.weeks[w] = slim(D.run({ week: w }));
for (const p of [20, 21, 22, 23, 24, 25, 26]) for (const m of ["central", "split"]) o.people[`${m}/${p}`] = slim(D.run({ people: p, model: m }));
for (const [k, l] of [[3, 0.8], [10, 0.9], [18, 0.9]]) { const w = k * l / 5.4 * 5; o.checks[k] = { sim: D.run({ people: k + 2, week: w }, { context: 0 }).wait, formula: D.formula(w / 5, 5.4, k).wait }; }
o.checks.split = { sim: D.run({ model: "split", cross: 0, week: 14 }).wait, formula: D.formula(14 / 30, 5.4, 3).wait };
for (const s of [1, 2, 3, 4, 5]) o.seeds[s] = ["central", "working", "grownsplit"].map(k => D.run(D.PRESETS[k], null, D.N, s).total);
for (const w of [10, 12, 14, 16, 18, 20, 24]) { o.need[w] = {}; for (const [k, m, p] of [["central", "central", "working"], ["working", "split", "working"], ["half", "split", "half"], ["none", "split", "none"]]) o.need[w][k] = D.need({ week: w, model: m, platform: p }, 5); }
for (const k in D.CUTS) { const x = D.cut(k), r = D.cutRun(k); o.cuts[k] = { domains: x.domains, crossing: x.crossing.map(c => c.text), share: x.share, run: slim(r) }; }
for (const d of [2, 3, 6, 12]) { o.platform[d] = { even: D.breakEven(d) }; for (const w of [4, 12, 24]) o.platform[d][w] = D.platform(w, d); }
const c = D.run({}), m = D.run({ model: "split" });
for (const way of ["central", "heads", "use", "shared"]) { o.bills[way] = D.bills(m.cost, way, 830000).map(b => b.bill); o.bills["c" + way] = D.bills(c.cost, way, 0).map(b => b.bill); }
/* halve and double each assumption: does the faster answer at Varnholt change? */
for (const w of [12, 14]) for (const a of ["work", "context", "plumbing", "handover", "centralUpkeep", "platformPeople"]) for (const f of [0.5, 2]) { const s = { [a]: D.A[a] * f }; o.flips[`${w}/${a}/${f}`] = ["central", "split"].map(k => D.run({ model: k, week: w }, s, 40000).total); }
if (!process.argv.includes("--quick")) o.sweep = D.sweep(20000);
console.log(JSON.stringify(o));
