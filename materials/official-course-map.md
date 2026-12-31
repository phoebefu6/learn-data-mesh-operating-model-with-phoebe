# Course map - learn-data-mesh-operating-model-with-phoebe ("Data Mesh and the Data Operating Model")

Internal build document. Never linked from an audience page. Built 2026-12-31.
Six sessions x 45 min. Session 4 = the bench, used again in 5 and 6. Question: should each business unit own its data, and who pays?
Case: Varnholt, a constructed manufacturing group: pumps, valves, drives, and three shared areas (supply, service, finance). 6,500 employees, 22 data people, 12 data requests a week.

Tiers: **read** (in full or in the part named) · **reported** (not opened; says so on the page) · **computed** (`assets/dmo-live.js` and `materials/dmo_reference.py`, own code, compared by value) · **assumed** (all times, wages, tool prices, error rates).

## 1. Canon (frozen before any page quoted a number)

One run = 120,000 requests, the first 12,000 left out, seed 20261230. Loads of 97% and more report no average.

| Case | State | Load | Days to answer | Waiting | 90% within | Cost a year | Paid twice | Breaches a year | Backlog after a year |
|---|---|---|---|---|---|---|---|---|---|
| central | ok | 89.4% | 12.0 | 4.5 | 26.1 | 2,390,000 | 0 | 31.5 | 0.0 |
| noplatform | team | 132.0% | - | - | - | 2,990,000 | 1,693,091 | 192.8 | 42.7 |
| half | full | 99.3% | - | - | - | 2,990,000 | 842,400 | 78.7 | 0.0 |
| working | ok | 73.2% | 10.2 | 4.7 | 21.8 | 2,630,000 | 95,520 | 78.7 | 0.0 |
| small | ok | 82.6% | 12.8 | 5.7 | 28.2 | 1,060,000 | 0 | 9.2 | 0.0 |
| smallsplit | team | 128.1% | - | - | - | 1,255,000 | 35,110 | 19.6 | 22.5 |
| grown | team | 110.5% | - | - | - | 2,390,000 | 0 | 33.2 | 58.6 |
| grownsplit | ok | 85.4% | 17.4 | 11.9 | 37.6 | 2,630,000 | 98,940 | 91.8 | 0.0 |

Worse button = `noplatform` (six domains, no platform, nobody checks the rules) against `central`.

### Rules (model/how/requests a week)

| Case | State | Load | Days to answer | Waiting | 90% within | Cost | Paid twice | Breaches | Backlog |
|---|---|---|---|---|---|---|---|---|---|
| central/own/10 | ok | 64.5% | 6.6 | 0.1 | 15.2 | 2,390,000 | 0 | 70.1 | 0.0 |
| central/own/12 | ok | 89.4% | 12.0 | 4.5 | 26.1 | 2,390,000 | 0 | 84.1 | 0.0 |
| central/own/14 | team | 110.5% | - | - | - | 2,390,000 | 0 | 88.8 | 58.6 |
| central/board/10 | ok | 64.5% | 8.6 | 2.1 | 17.5 | 2,390,000 | 0 | 6.8 | 0.0 |
| central/board/12 | ok | 89.4% | 22.2 | 14.7 | 42.3 | 2,390,000 | 0 | 8.2 | 0.0 |
| central/board/14 | team | 110.5% | - | - | - | 2,390,000 | 0 | 8.6 | 58.6 |
| central/machine/10 | ok | 64.5% | 6.6 | 0.1 | 15.2 | 2,390,000 | 0 | 26.2 | 0.0 |
| central/machine/12 | ok | 89.4% | 12.0 | 4.5 | 26.1 | 2,390,000 | 0 | 31.5 | 0.0 |
| central/machine/14 | team | 110.5% | - | - | - | 2,390,000 | 0 | 33.2 | 58.6 |
| central/both/10 | ok | 64.5% | 6.8 | 0.3 | 15.4 | 2,390,000 | 0 | 2.5 | 0.0 |
| central/both/12 | ok | 89.4% | 12.2 | 4.7 | 26.3 | 2,390,000 | 0 | 3.0 | 0.0 |
| central/both/14 | team | 110.5% | - | - | - | 2,390,000 | 0 | 3.2 | 58.6 |
| split/own/10 | ok | 61.0% | 7.6 | 2.1 | 16.6 | 2,630,000 | 92,100 | 174.8 | 0.0 |
| split/own/12 | ok | 73.2% | 10.2 | 4.7 | 21.8 | 2,630,000 | 95,520 | 209.8 | 0.0 |
| split/own/14 | ok | 85.4% | 17.4 | 11.9 | 37.6 | 2,630,000 | 98,940 | 244.7 | 0.0 |
| split/board/10 | ok | 61.0% | 9.7 | 4.2 | 19.1 | 2,630,000 | 92,100 | 17.5 | 0.0 |
| split/board/12 | ok | 73.2% | 21.0 | 15.5 | 40.1 | 2,630,000 | 95,520 | 21.0 | 0.0 |
| split/board/14 | board | 85.4% | - | - | - | 2,630,000 | 96,375 | 21.9 | 66.0 |
| split/machine/10 | ok | 61.0% | 7.6 | 2.1 | 16.6 | 2,630,000 | 92,100 | 65.6 | 0.0 |
| split/machine/12 | ok | 73.2% | 10.2 | 4.7 | 21.8 | 2,630,000 | 95,520 | 78.7 | 0.0 |
| split/machine/14 | ok | 85.4% | 17.4 | 11.9 | 37.6 | 2,630,000 | 98,940 | 91.8 | 0.0 |
| split/both/10 | ok | 61.0% | 7.9 | 2.4 | 16.8 | 2,630,000 | 92,100 | 6.7 | 0.0 |
| split/both/12 | ok | 73.2% | 10.4 | 4.9 | 22.0 | 2,630,000 | 95,520 | 8.0 | 0.0 |
| split/both/14 | ok | 85.4% | 17.6 | 12.1 | 37.9 | 2,630,000 | 98,940 | 9.3 | 0.0 |

### Requests a week, central team of 22

| Requests | State | Load | Days | Waiting | 90% within | Cost | Paid twice | Breaches | Backlog | Work per request |
|---|---|---|---|---|---|---|---|---|---|---|
| 8 | ok | 47.6% | 6.0 | 0.0 | 13.8 | 2,390,000 | 0 | 21.0 | 0.0 | 5.96 |
| 9 | ok | 55.5% | 6.2 | 0.0 | 14.4 | 2,390,000 | 0 | 23.6 | 0.0 | 6.16 |
| 10 | ok | 64.5% | 6.6 | 0.1 | 15.2 | 2,390,000 | 0 | 26.2 | 0.0 | 6.45 |
| 11 | ok | 75.6% | 7.5 | 0.6 | 17.1 | 2,390,000 | 0 | 28.9 | 0.0 | 6.87 |
| 12 | ok | 89.4% | 12.0 | 4.5 | 26.1 | 2,390,000 | 0 | 31.5 | 0.0 | 7.45 |
| 13 | team | 102.7% | - | - | - | 2,390,000 | 0 | 33.2 | 15.0 | 7.90 |
| 14 | team | 110.5% | - | - | - | 2,390,000 | 0 | 33.2 | 58.6 | 7.89 |
| 16 | team | 126.4% | - | - | - | 2,390,000 | 0 | 33.2 | 147.0 | 7.90 |

### People at 12 requests a week

- central/20: team, load 105.3%, total -, wait -
- split/20: team, load 109.8%, total -, wait -
- central/21: full, load 99.6%, total -, wait -
- split/21: team, load 109.8%, total -, wait -
- central/22: ok, load 89.4%, total 11.97, wait 4.51
- split/22: ok, load 73.2%, total 10.17, wait 4.66
- central/23: ok, load 80.5%, total 8.31, wait 1.25
- split/23: ok, load 73.2%, total 9.60, wait 4.10
- central/24: ok, load 73.1%, total 7.13, wait 0.42
- split/24: ok, load 73.2%, total 8.90, wait 3.39
- central/25: ok, load 67.1%, total 6.59, wait 0.15
- split/25: ok, load 73.2%, total 8.20, wait 2.69
- central/26: ok, load 62.3%, total 6.30, wait 0.06
- split/26: ok, load 73.2%, total 7.54, wait 2.03

### Check against M/M/c (days waiting, simulation / formula)

- 3: 5.96 / 5.82
- 10: 3.76 / 3.61
- 18: 1.77 / 1.71
- split: 8.11 / 8.03

Five other seeds, days to an answer (central today, domains today, domains at 14 a week):

- seed 1: 12.7, 10.3, 18.7
- seed 2: 11.3, 10.0, 16.6
- seed 3: 13.7, 10.4, 17.9
- seed 4: 12.7, 10.3, 17.6
- seed 5: 11.9, 10.2, 17.2

### People needed for an average wait of 5 days or less (people, days waiting, cost a year)

- 10 a week: central 19, 3.6, 2,105,000 · working 22, 2.1, 2,630,000 · half 26, 4.9, 3,370,000 · none 28, 4.6, 3,560,000
- 12 a week: central 22, 4.5, 2,390,000 · working 22, 4.7, 2,630,000 · half 28, 4.2, 3,560,000 · none 32, 4.3, 3,940,000
- 14 a week: central 26, 1.5, 2,770,000 · working 26, 4.9, 3,010,000 · half 33, 3.7, 4,035,000 · none 36, 3.7, 4,320,000
- 16 a week: central 29, 1.6, 3,055,000 · working 28, 3.1, 3,200,000 · half 34, 4.6, 4,130,000 · none 41, 3.8, 4,795,000
- 18 a week: central 32, 2.1, 3,340,000 · working 30, 4.7, 3,390,000 · half 39, 3.9, 4,605,000 · none 44, 4.8, 5,080,000
- 20 a week: central 35, 2.3, 3,625,000 · working 33, 4.5, 3,675,000 · half 40, 4.9, 4,700,000 · none 48, 4.1, 5,460,000
- 24 a week: central 41, 3.9, 4,195,000 · working 37, 4.8, 4,055,000 · half 47, 4.5, 5,365,000 · none 57, 4.2, 6,315,000

### Five cuts (24 constructed questions)

- division: 3 domains, 9 cross, ok, 7.3 days, teams [6, 6, 6]
- system: 4 domains, 8 cross, ok, 9.6 days, teams [5, 5, 4, 4]
- job: 6 domains, 9 cross, ok, 10.6 days, teams [3, 3, 3, 3, 3, 3]
- mixed: 6 domains, 5 cross, ok, 9.7 days, teams [3, 3, 3, 3, 3, 3]
- fine: 24 domains, 18 cross, team, - days, teams [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0]

### Platform, a year (domains: break-even requests a week; net at 4, 12, 24)

- 2: 6.7 · -224,840, 445,480, 1,450,960
- 3: 5.1 · -89,840, 580,480, 1,585,960
- 6: 0.3 · 315,160, 985,480, 1,990,960
- 12: 0.1 · 1,125,160, 1,795,480, 2,800,960

### Bills, Pumps Valves Drives Supply Service Finance

- central: 0, 0, 0, 0, 0, 0
- ccentral: 0, 0, 0, 0, 0, 0
- heads: 768,769, 485,538, 283,231, 364,154, 606,923, 121,385
- cheads: 698,615, 441,231, 257,385, 330,923, 551,538, 110,308
- use: 526,000, 350,667, 153,417, 482,167, 679,417, 438,333
- cuse: 478,000, 318,667, 139,417, 438,167, 617,417, 398,333
- shared: 360,000, 240,000, 105,000, 330,000, 465,000, 300,000
- cshared: 478,000, 318,667, 139,417, 438,167, 617,417, 398,333

### Half and double six assumptions (40,000 requests; days central, domains)

- 12/work/0.5: 3.28, 3.26
- 12/work/2: -, -
- 12/context/0.5: 6.25, 10.21
- 12/context/2: -, 10.21
- 12/plumbing/0.5: 8.82, 9.09
- 12/plumbing/2: -, 13.24
- 12/handover/0.5: 10.94, 10.04
- 12/handover/2: 10.94, 10.61
- 12/centralUpkeep/0.5: 7.95, 10.21
- 12/centralUpkeep/2: -, 10.21
- 12/platformPeople/0.5: 10.94, 8.90
- 12/platformPeople/2: 10.94, -
- 14/work/0.5: 3.48, 3.43
- 14/work/2: -, -
- 14/context/0.5: 8.56, 17.26
- 14/context/2: -, 17.26
- 14/plumbing/0.5: -, 14.09
- 14/plumbing/2: -, 31.40
- 14/handover/0.5: -, 16.67
- 14/handover/2: -, 18.72
- 14/centralUpkeep/0.5: -, 17.26
- 14/centralUpkeep/2: -, 17.26
- 14/platformPeople/0.5: -, 14.04
- 14/platformPeople/2: -, -

Today: domains sooner in 7, central in 4, nobody keeps up in 1 of 12.

### 240 constructed groups (20,000 requests each)

```
{"cells": 240, "wins": {"working": {"central": 146, "nobody": 51, "working": 43}, "half": {"central": 162, "nobody": 78}, "none": {"central": 161, "none": 3, "nobody": 76}}, "by": {"6": {"central": 15, "working": 0, "nobody": 33}, "12": {"central": 27, "working": 3, "nobody": 18}, "24": {"central": 31, "working": 17, "nobody": 0}, "48": {"central": 34, "working": 14, "nobody": 0}, "96": {"central": 39, "working": 9, "nobody": 0}}}
```

## 2. Coverage and seams

1. The central team that became a queue: load and waiting, changeover time, four principles. Widget dmo-queue. Seam: Data Strategy 04 (three team shapes), Data Architecture 02 (central or split, by formula).
2. Domains: where to cut. Five cuts, shared identifiers. Widget dmo-cut. Seam: Metadata Catalog 02 (owners and stewards), Data Product.
3. The shared platform: paid twice, break-even, half built. Widget dmo-platform. Seam: Data Architecture 04 (what a platform costs).
4. Rules set together, checked by machine: the bench. Widget dmo-bench. Seam: Data Contracts (the agreement), Data Governance 07 (councils).
5. Funding and staffing it: who gains, four ways to split a bill, people needed. Widget dmo-bill. Seam: FinOps a6, Hiring a Data Team 02, Data Contracts 06.
6. When to say no to mesh: small groups, evidence, six questions, the memo. Widget dmo-duel.

Not covered: platform products and vendors, writing a contract, building a catalog, the technical design, hiring, change management in depth.

## 3. Sources

Read, in the part named: Dehghani 2019 and 2020 (most of each) · Bode and others, IEEE Access 2024, author version (most) · Kernstock and others, ECIS 2024 (to page 13 of 16) · Vestues and others 2022 (abstract, introduction, discussion) · Goedegebuure and others, grey literature review (the part on when a mesh does not fit) · Besanson 2026, working paper (summary, introduction, governance, limitations) · AWS and JPMorgan Chase 2021 · Thoughtworks and Roche I and II (most) · PAYBACK interview, Thoughtworks podcast (most) · Fowler on Team Topologies 2023 · Starburst (part) · FinOps Foundation, invoicing and allocation (parts).
Reported: Gartner Hype Cycle for Data Management 2022, through Atlan and Analytics India Magazine (Gartner's page refused us) · Skelton and Pais, the book · Zalando and Netflix accounts (not opened, so not used as evidence).

## 4. Quoted on pages, computed outside the canon script

- Bench at 24 a week, 37 people: domains 10.3 days, central 108% busy.
- Own-group widget (people/domains/requests, 30% crossing): 60/8/35 domains 6.4, central 7.6, half built 22.0; 16/3/9 domains 11.7, central 15.2.
- Session 3 script: platform team of 8, six domains, 12 a week: 605,480.
- Driven in the browser on 2026-12-31 and read from the page.
