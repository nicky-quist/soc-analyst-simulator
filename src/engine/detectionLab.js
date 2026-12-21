// Detection lab: build a case's events and grade a rule over them

import { DETECTION_LABS } from '../data/detectionLab.js';
import { SCENARIOS } from '../data/scenarios/index.js';
import { runRule } from './detectionQuery.js';
import { retarget } from './scenarioVariants.js';

// Score: 70 for coverage, 30 for precision (only once something is caught).
// One false positive keeps a third of precision; two or more keep none.
export const COVERAGE_POINTS = 70;
export const PRECISION_POINTS = 30;
// Ready to ship
export const PASS_SCORE = 90;

const CLASS_RANK = { target: 2, related: 1, normal: 0 };

// The lab for a (possibly dealt) scenario, with its swaps applied
export function labFor(scenario) {
  const spec = DETECTION_LABS[scenario?.id];
  if (!spec) return null;
  const base = SCENARIOS.find((s) => s.id === scenario.id);
  return retarget(spec, base, scenario);
}

const refKey = (searchId, row) => `${searchId}:${row}`;

// Every timed search result, deduplicated, labelled
export function buildCorpus(scenario, lab) {
  const classOf = new Map();
  for (const [id, row] of lab.related || []) classOf.set(refKey(id, row), 'related');
  for (const [id, row] of lab.targets || []) classOf.set(refKey(id, row), 'target');

  const byShape = new Map();
  for (const search of scenario.searches || []) {
    if (!search.columns?.includes('_time')) continue;
    search.events.forEach((row, i) => {
      const event = { index: search.match.index };
      for (const col of search.columns) event[col] = row[col];
      const shape = JSON.stringify(event);
      const cls = classOf.get(refKey(search.id, i)) || 'normal';
      const seen = byShape.get(shape);
      if (seen) {
        seen._refs.push(refKey(search.id, i));
        if (CLASS_RANK[cls] > CLASS_RANK[seen._class]) seen._class = cls;
      } else {
        byShape.set(shape, { ...event, _id: refKey(search.id, i), _refs: [refKey(search.id, i)], _class: cls });
      }
    });
  }

  const corpus = [...byShape.values()];
  (lab.extraTargets || []).forEach((e, i) => corpus.push({ ...e, _id: `extra:${i}`, _refs: [], _class: 'target' }));
  (lab.noise || []).forEach((e, i) => corpus.push({ ...e, _id: `noise:${i}`, _refs: [], _class: 'normal' }));
  return corpus;
}

// Columns to show for one index
export function columnsFor(events) {
  const cols = [];
  for (const e of events) {
    for (const key of Object.keys(e)) {
      if (key === 'index' || (key.startsWith('_') && key !== '_time') || cols.includes(key)) continue;
      cols.push(key);
    }
  }
  return cols;
}

export function indexesOf(corpus) {
  return [...new Set(corpus.map((e) => e.index))];
}

// Grade a rule
export function gradeRule(rule, corpus) {
  const result = runRule(rule, corpus);
  const targets = corpus.filter((e) => e._class === 'target');
  if (result.status === 'error') {
    return { status: 'error', message: result.message, score: 0, caught: 0, total: targets.length, falsePositives: 0, matches: [], missed: targets };
  }
  const matched = new Set(result.matches.map((e) => e._id));
  const caught = targets.filter((e) => matched.has(e._id)).length;
  const fps = result.matches.filter((e) => e._class === 'normal');
  const coverage = targets.length ? caught / targets.length : 0;
  const precision = caught === 0 ? 0 : fps.length === 0 ? 1 : fps.length === 1 ? 1 / 3 : 0;
  const score = Math.round(COVERAGE_POINTS * coverage + PRECISION_POINTS * precision);
  return {
    status: 'ok',
    score,
    caught,
    total: targets.length,
    falsePositives: fps.length,
    related: result.matches.filter((e) => e._class === 'related').length,
    matches: result.matches,
    missed: targets.filter((e) => !matched.has(e._id)),
    fpEvents: fps,
  };
}
