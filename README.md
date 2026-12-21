# SOC Analyst Console

**A working replica of a Tier-1 SOC analyst's shift, built to practice the job rather than a quiz about it.** Alerts arrive with SLA clocks running. You type your own searches, enrich indicators you pull out of the evidence, take response actions that can help or make things worse, and write the incident report, at a fictional bank where a CISO, an IR lead and an employment lawyer react to what you actually did.

[![CI](https://github.com/nicky-quist/soc-analyst-simulator/actions/workflows/deploy.yml/badge.svg)](https://github.com/nicky-quist/soc-analyst-simulator/actions/workflows/deploy.yml)
&nbsp; **[Live demo →](https://nicky-quist.github.io/soc-analyst-simulator/)**

![A tour of the console: dashboard, the alert queue, a search, a wrong response and the reply, the debrief, the detection lab, the Tier 2 desk, the company directory, Fast Triage, the leaderboards and the shift report](docs/img/tour.gif)

## Why it exists

Most SOC practice tools stop at "classify this alert correctly" and hand you the evidence: click the pivot, read the result, pick from the dropdown. Real Tier-1 work has three parts a multiple-choice question can't reach: you have to *find* the evidence, decide *what to do about it*, and live with the consequences of both. The most common way a new analyst fails isn't picking the wrong classification. It's searching the wrong index, leaving the time picker on its default, treating "no records found" as "clean," or reaching for a containment action that breaks something.

So this is built so those things can happen to you.

## Try it in two minutes

1. Open the [live demo](https://nicky-quist.github.io/soc-analyst-simulator/) and go to **Alert queue**. Open the top alert.
2. On **Investigate**, take a value from the alert (a host, an IP) and search it, like `index=edr <host>`. The console defaults to a 15-minute window, on purpose: widen it if you get "0 events".
3. On **Respond**, take an action. Nothing says which are right, and some make it worse. The person it affects answers back.
4. On **Report**, classify it, judge the severity, pick an ATT&CK technique, decide who it goes to, and write it up. Submit to be graded, with the answer explained.
5. Then try **Fast triage** (twenty alerts against the clock), preview a **Tier 2 desk** incident, and look around **Company**, the bank you're defending.

Short on time? **Skip to debrief** on any case shows a fully graded example.

## What makes it different

- **You find the evidence.** Nothing is clickable. You type the search, choose the index and widen the window. A mistyped octet, the wrong index and the default time range each return "0 events" with a specific, different diagnosis.
- **Response actions can hurt.** There are 165 of them across the library and 69 are mistakes: rebooting a compromised host, isolating your own scanner, deleting the evidence, blackholing your own origin. The people affected reply in character, and a harmful action fails the case whatever the report says.
- **Tier 1, then Tier 2.** The career path follows a real SOC: Trainee, Tier 1 Analyst, Senior Analyst, then Tier 2 Analyst. The Tier 2 desk hands you escalations from Tier 1 with their handoff notes. You scope the whole incident (what was touched, what survived Tier 1's fix, what was tried and refused), rebuild the timeline from the evidence, and decide what IR, Legal and Privacy need. Scoping and the timeline are graded alongside the report.
- **A company worth defending.** Coastal Trust Bank has 3,900 staff across HQ, an operations center, two data centers, AWS and 74 branches. It has a staff directory, an asset inventory with owners and criticality tiers, a network map, crown jewels, vendors, the regulations it answers to, an escalation matrix and runbooks split by tier. Look up any host or user from inside a case, the way an analyst checks the CMDB.
- **Then write the detection.** Every closed case opens a detection lab: write the rule that would have caught it, over the case's events plus a day of normal activity in the same sources. It's graded on what it catches and what it falsely flags, and the obvious first rule never passes.
- **Grading you can audit.** It's rubric-based and deterministic, with no LLM in the loop. A test builds a textbook-perfect report for every scenario and requires exactly 100, which catches any rubric point that has quietly become unreachable.
- **A career, not a quiz.** Nineteen Tier 1 scenarios, three Tier 2 incidents, a timed volume-triage mode, ranks you earn by breadth and not by volume, and three leaderboards against a fictional SOC roster.

## A look around

| | |
|---|---|
| ![The console answering a wrong response: the result, and the IR lead's reaction](docs/img/respond-harm.png) | ![The debrief: the score, the rubric, and what was missed](docs/img/debrief.png) |
| **Respond.** A destructive action is recorded, and the IR lead says what it cost. | **Debrief.** Every rubric point, and the answer explained. |
| ![The end-of-shift report card](docs/img/shift-report.png) | ![The leaderboard, ranked against the SEA SOC roster](docs/img/leaderboard.png) |
| **Shift report.** How the shift actually went, printable. | **Leaderboards.** Blue, Fast Triage and secrets. |
| ![The detection lab: a rule over the case's events, graded on what it catches and what it falsely flags](docs/img/detection-lab.png) | ![The Tier 2 desk: scoping an escalated incident](docs/img/tier2-scope.png) |
| **Detection lab.** Write the rule, then see what it caught and what it got wrong. | **Tier 2.** Scope what Tier 1 escalated, then rebuild the timeline. |
| ![The Company section: Coastal Trust Bank's profile and crown jewels](docs/img/company.png) | |
| **Company.** The bank you defend, and everything an analyst looks up. | |

It also works on a phone (checked at 375px wide and on a short landscape screen) and from the keyboard (a skip link, arrow-key tabs, and dialogs that hold focus):

<img src="docs/img/mobile.png" alt="The console at phone width" width="260">

## By the numbers

19 scenarios + 3 Tier 2 incidents · 37 searchable data sources · 107 searches over 407 events · 165 response actions · 64 people and 55 assets in the company directory · 36 Fast Triage cards · 19 detection labs · 16 hidden secrets · 404 automated tests

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
npm run test:all     # 389 engine tests (Node) and 15 UI smoke tests (jsdom)
```

React 19 and Vite. The console, grading and progress all run in your browser and work offline; the only network use is the optional Online leaderboard, which signs in with GitHub and stores standings in Supabase (its client loads only when you open that board). CI runs lint, both test suites, the build and the deploy on every push.

## Read more

- **[Features](docs/FEATURES.md)**: a tour of every tab and system, from the dashboard to the shift report.
- **[Scenarios](docs/SCENARIOS.md)**: all nineteen alerts, and the table of ways to get each one wrong.
- **[Design](docs/DESIGN.md)**: how grading, progression and the deal work, the decisions behind them, and how it's built and tested.
- **[Lab setup](LAB_SETUP.md)**: the planned live-telemetry mode.
