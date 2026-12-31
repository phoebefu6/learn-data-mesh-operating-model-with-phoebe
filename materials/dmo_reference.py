"""The same numbers as assets/dmo-live.js, from separate Python code. python3 materials/dmo_reference.py > python.json   (--quick leaves the grid out)"""
import heapq
import json
import math
import sys
from concurrent.futures import ProcessPoolExecutor

BASE = dict(work=5, context=3, plumbing=4, handover=3, centralUpkeep=2, platformPeople=4, person=95000, centralStack=300000, platformStack=450000,
            ownStack=150000, missCentral=0.02, missDomain=0.05, boardCatch=0.9, review=0.4)
BY_HAND = {"none": 1.0, "half": 0.5, "working": 0.1}
VARNHOLT = dict(people=22, domains=6, week=12, cross=0.3, model="central", platform="working", rules="machine")
SEED, N, FULL, MASK = 20261230, 120000, 0.97, 0xFFFFFFFF


class Mulberry:
    def __init__(self, seed):
        self.a = seed & MASK

    def __call__(self):
        self.a = (self.a + 0x6D2B79F5) & MASK
        t = self.a
        t = ((t ^ (t >> 15)) * (t | 1)) & MASK
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & MASK)) & MASK
        return ((t ^ (t >> 14)) & MASK) / 4294967296


def erlang_c(per_day, days, k):
    """Mean wait in an M/M/k queue, through the Erlang B recursion (another route than the page takes)."""
    a = per_day * days
    if a >= k:
        return None
    b = 1.0
    for i in range(1, k + 1):
        b = a * b / (i + a * b)
    return b / (1 - a / k * (1 - b)) * days / (k - a)


def arrivals(week, domains, cross, n, seed):
    u, clock, rows = Mulberry(seed), 0.0, []
    for _ in range(n):
        clock += -math.log(1 - u()) / (week / 5)
        home = min(int(u() * domains), domains - 1)
        crosses, pick = u() < cross, int(u() * (domains - 1))
        size, hand = -math.log(1 - u()), -math.log(1 - u())
        away = None if domains == 1 or not crosses else pick + (pick >= home)
        rows.append((clock, home, away, size, hand))
    return rows


def simulate(case, assume=None, n=N, seed=SEED):
    c, a = {**VARNHOLT, **case}, {**BASE, **(assume or {})}
    rows, is_central, by_hand = arrivals(c["week"], c["domains"], c["cross"], n, seed), c["model"] == "central", BY_HAND[c["platform"]]
    finish, hands_on, staff, daily = [0.0] * n, [0.0] * n, None, c["week"] / 5
    if is_central:
        k, base = int(c["people"] - a["centralUpkeep"]), a["work"] + a["plumbing"] * 0.1
        until, area, changed = [0.0] * k, [None] * k, 0
        for i, (t, home, _, size, _h) in enumerate(rows):
            ready = [j for j in range(k) if until[j] <= t and area[j] == home]
            j = ready[0] if ready else until.index(min(until))
            days = base
            if area[j] != home:
                changed += 1
                days = base + a["context"]
            hands_on[i] = size * days
            until[j] = finish[i] = max(t, until[j]) + hands_on[i]
            area[j] = home
        days = base + a["context"] * changed / n
        load, capacity = daily * days / k, k / days * 5
        done_week = min(c["week"], capacity)
    else:
        workers, d = c["people"] - (0 if c["platform"] == "none" else int(a["platformPeople"])), c["domains"]
        staff = [max(workers, 0) // d + (1 if i < max(workers, 0) % d else 0) for i in range(d)]
        own, hand = a["work"] + a["plumbing"] * by_hand, a["handover"] * by_hand
        days, each = own + (c["cross"] if d > 1 else 0) * hand, daily / d
        load = max(each * days / k if k else math.inf for k in staff)
        done_week = sum(min(each, k / days) for k in staff) * 5
        if load < FULL:
            teams = [[0.0] * k for k in staff]
            for t in teams:
                heapq.heapify(t)
            waiting = [(r[0], i, i, r[2] is not None and hand > 0) for i, r in enumerate(rows)]
            heapq.heapify(waiting)
            while waiting:
                now, _, i, is_handover = heapq.heappop(waiting)
                _, home, away, size, hsize = rows[i]
                job = hsize * hand if is_handover else size * own
                team = teams[away if is_handover else home]
                end = max(now, heapq.heappop(team)) + job
                heapq.heappush(team, end)
                hands_on[i] += job
                if is_handover:
                    heapq.heappush(waiting, (end, n + i, i, False))
                else:
                    finish[i] = end
    review_days = {"board": a["review"], "both": a["review"] * 3 / 8}.get(c["rules"], 0)
    board = done_week / 5 * review_days
    state = "team" if load >= 1 else "full" if load >= FULL else "board" if board >= FULL else "ok"
    out = dict(state=state, load=None if math.isinf(load) else load, total=None, wait=None, slow=None, review=0, boardLoad=board, staff=staff, days=days)
    warm = round(n / 10)
    if state == "ok":
        if review_days:
            u, free, extra = Mulberry(seed + 2), 0.0, []
            for i in sorted(range(n), key=lambda q: (finish[q], q)):
                free = max(finish[i], free) - math.log(1 - u()) * review_days
                if i >= warm:
                    extra.append(free - finish[i])
                finish[i] = free
            out["review"] = sum(extra) / len(extra)
        spans = [finish[i] - rows[i][0] for i in range(warm, n)]
        out["total"] = sum(spans) / len(spans)
        out["wait"] = sum(s - hands_on[i + warm] for i, s in enumerate(spans)) / len(spans)
        out["slow"] = sorted(spans)[int(len(spans) * 0.9)]
    if state == "board":
        done_week = min(done_week, 5 / review_days)
    year = done_week * 44
    tools = a["centralStack"] if is_central else c["domains"] * a["ownStack"] if c["platform"] == "none" else a["platformStack"] + by_hand * c["domains"] * a["ownStack"]
    stacks = 0 if is_central else by_hand * (c["domains"] - 1) * a["ownStack"]
    extra_days = 0 if is_central else (a["plumbing"] * (by_hand - 0.1) + (c["cross"] if c["domains"] > 1 else 0) * a["handover"] * by_hand) * year
    out.update(finished=done_week, backlog=(c["week"] - done_week) * 44, peopleCost=c["people"] * a["person"], tools=tools, cost=c["people"] * a["person"] + tools,
               extraStacks=stacks, extraDays=extra_days, repeated=stacks + extra_days * a["person"] / 220, breaches=live_breaches(c, a, n, seed) * year)
    return out


CACHE = {}


def live_breaches(c, a, n, seed):
    key = (c["model"], c["rules"], a["missCentral"], a["missDomain"], n, seed)
    if key not in CACHE:
        u, miss, live = Mulberry(seed + 1), a["missCentral"] if c["model"] == "central" else a["missDomain"], 0
        for _ in range(n):
            for rule in range(8):
                missed, caught = u() < miss, u() < a["boardCatch"]
                stopped = (rule < 5 and c["rules"] in ("machine", "both")) or (caught and c["rules"] in ("board", "both"))
                live += missed and not stopped
        CACHE[key] = live / n
    return CACHE[key]


def smallest(case, target):
    c = {**VARNHOLT, **case}
    for p in range(3, 401):
        hands = p - (2 if c["model"] == "central" else 0 if c["platform"] == "none" else 4)
        own = 5 + 4 * (0.1 if c["model"] == "central" else BY_HAND[c["platform"]])
        smallest_team, share = (hands, c["week"]) if c["model"] == "central" else (hands // c["domains"], c["week"] / c["domains"])
        if smallest_team < 1 or smallest_team * 5 < share * own:
            continue
        r = simulate({**case, "people": p})
        if r["state"] == "ok" and r["wait"] <= target:
            return dict(people=p, wait=r["wait"], total=r["total"], cost=r["cost"], tools=r["tools"])


KINDS = "orders design readings runs stock deliveries visits invoices".split()
NAMES = dict(zip(KINDS, ["Orders", "Product designs", "Machine readings", "Production runs", "Parts stock", "Supplier deliveries", "Service visits", "Invoices"]))
DIV = dict(P="Pumps", V="Valves", D="Drives")
ASKS = [l.split("|") for l in """Order backlog for pumps|P|orders
Order backlog for valves|V|orders
Order backlog for drives|D|orders
Scrap rate by pump line|P|runs
Scrap rate by valve line|V|runs
Machine stops in drives|D|readings runs
Early warning for pump test benches|P|readings
Energy used per valve|V|readings runs
Design changes against scrap, drives|D|design runs
Late pump orders and why|P|orders runs
Late valve orders and why|V|orders runs
Late drive orders and why|D|orders runs
Parts stock across the group|PVD|stock
Which suppliers deliver late|PVD|deliveries
Stock against supplier delays|PVD|stock deliveries
Repeat service visits|PVD|visits
Visits per region|PVD|visits
Overdue invoices|PVD|invoices
Monthly sales for the board|PVD|invoices
Pump failures in the field against test readings|P|visits readings
Valve failures against design version|V|visits design
Spare parts the field team was missing|PVD|visits stock
Margin by customer|PVD|orders invoices
Pump delays caused by missing parts|P|runs stock""".split("\n")]
SHARED = dict(stock="Supply", deliveries="Supply", visits="Service", invoices="Finance")
JOB = dict(SHARED, orders="Sales", design="Engineering", readings="Production", runs="Production")
SYSTEM = {**{k: "Business system" for k in ("orders", "invoices", "stock", "deliveries")}, "readings": "Plant systems", "runs": "Plant systems", "design": "Design system", "visits": "Service app"}
OWNER = dict(division=lambda k, d: DIV[d], system=lambda k, d: SYSTEM[k], job=lambda k, d: JOB[k], mixed=lambda k, d: SHARED.get(k, DIV[d]), fine=lambda k, d: f"{DIV[d]} / {NAMES[k]}")


def cuts():
    out = {}
    for name, f in OWNER.items():
        domains = sorted({f(k, d) for k in KINDS for d in DIV})
        crossing = [t for t, ds, ks in ASKS if len({f(k, d) for k in ks.split() for d in ds}) > 1]
        share = len(crossing) / len(ASKS)
        out[name] = dict(domains=domains, crossing=crossing, share=share, run=simulate(dict(model="split", domains=len(domains), cross=share)))
    return out


def platform(week, d):
    days = 0.9 * (4 + 0.3 * 3) * week * 44
    money, stacks, cost = days * 95000 / 220, d * 150000 * 0.9, 4 * 95000 + 450000
    return dict(days=days, people=days / 220, money=money, stacks=stacks, cost=cost, net=money + stacks - cost)


def bills(total, way, shared):
    use, heads = [2.4, 1.6, 0.7, 2.2, 3.1, 2.0], [1900, 1200, 700, 900, 1500, 300]
    part, amount = (heads, total) if way == "heads" else (use, total - shared if way == "shared" else total)
    return [0 if way == "central" else amount * x / sum(part) for x in part]


def cell(args):
    p, d, e, x = args
    case = dict(people=p, domains=d, week=p * e, cross=x)
    r = {"central": simulate(case, n=20000)["total"]}
    for k in BY_HAND:
        r[k] = simulate({**case, "model": "split", "platform": k}, n=20000)["total"]
    win = {}
    for k in BY_HAND:
        live = [(r[q], i, q) for i, q in enumerate(("central", k)) if r[q] is not None]
        win[k] = min(live)[2] if live else "nobody"
    return p, win


def sweep(pool):
    cells = [(p, d, e, x) for p in (6, 12, 24, 48, 96) for d in (2, 4, 6, 10) for e in (0.3, 0.45, 0.55, 0.65) for x in (0.1, 0.3, 0.6)]
    wins, by = {"working": {}, "half": {}, "none": {}}, {str(p): dict(central=0, working=0, nobody=0) for p in (6, 12, 24, 48, 96)}
    for p, win in pool.map(cell, cells, chunksize=4):
        for k, w in win.items():
            wins[k][w] = wins[k].get(w, 0) + 1
        by[str(p)][win["working"]] += 1
    return dict(cells=len(cells), wins=wins, by=by)


PRESETS = dict(central={}, noplatform=dict(model="split", platform="none", rules="own"), half=dict(model="split", platform="half"), working=dict(model="split"),
               small=dict(people=8, domains=3, week=3.5), smallsplit=dict(people=8, domains=3, week=3.5, model="split"), grown=dict(week=14), grownsplit=dict(week=14, model="split"))


def job(args):
    path, case, assume, n, seed = args
    return path, simulate(case, assume, n, seed)


def main():
    jobs = [(("presets", k), v, None, N, SEED) for k, v in PRESETS.items()]
    jobs += [(("rules", f"{m}/{g}/{w}"), dict(model=m, rules=g, week=w), None, N, SEED) for m in ("central", "split") for g in ("own", "board", "machine", "both") for w in (10, 12, 14)]
    jobs += [(("weeks", str(w)), dict(week=w), None, N, SEED) for w in (8, 9, 10, 11, 12, 13, 14, 16)]
    jobs += [(("people", f"{m}/{p}"), dict(people=p, model=m), None, N, SEED) for p in range(20, 27) for m in ("central", "split")]
    out = {k: {} for k in ("presets", "rules", "weeks", "people", "checks", "seeds", "need", "cuts", "platform", "bills", "flips")}
    with ProcessPoolExecutor() as pool:
        for (a, b), r in pool.map(job, jobs):
            out[a][b] = r
        for k, l in ((3, 0.8), (10, 0.9), (18, 0.9)):
            w = k * l / 5.4 * 5
            out["checks"][str(k)] = dict(sim=simulate(dict(people=k + 2, week=w), dict(context=0))["wait"], formula=erlang_c(w / 5, 5.4, k))
        out["checks"]["split"] = dict(sim=simulate(dict(model="split", cross=0, week=14))["wait"], formula=erlang_c(14 / 30, 5.4, 3))
        for s in range(1, 6):
            out["seeds"][str(s)] = [r["total"] for _, r in pool.map(job, [((), PRESETS[k], None, N, s) for k in ("central", "working", "grownsplit")])]
        wants = [(w, k, c) for w in (10, 12, 14, 16, 18, 20, 24) for k, c in (("central", dict(week=w)), ("working", dict(week=w, model="split")),
                 ("half", dict(week=w, model="split", platform="half")), ("none", dict(week=w, model="split", platform="none")))]
        for (w, k, _), r in zip(wants, pool.map(smallest, [x[2] for x in wants], [5] * len(wants))):
            out["need"].setdefault(str(w), {})[k] = r
        out["cuts"] = cuts()
        for d in (2, 3, 6, 12):
            out["platform"][str(d)] = {str(w): platform(w, d) for w in (4, 12, 24)}
            out["platform"][str(d)]["even"] = next(w / 10 for w in range(1, 401) if platform(w / 10, d)["net"] >= 0)
        for way in ("central", "heads", "use", "shared"):
            out["bills"][way] = bills(out["presets"]["working"]["cost"], way, 830000)
            out["bills"]["c" + way] = bills(out["presets"]["central"]["cost"], way, 0)
        flips = [((f"{w}/{a}/{f}", m), dict(model=m, week=w), {a: BASE[a] * float(f)}, 40000, SEED) for w in (12, 14)
                 for a in ("work", "context", "plumbing", "handover", "centralUpkeep", "platformPeople") for f in ("0.5", "2") for m in ("central", "split")]
        for (k, _), r in pool.map(job, flips):
            out["flips"].setdefault(k, []).append(r["total"])
        if "--quick" not in sys.argv:
            out["sweep"] = sweep(pool)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
