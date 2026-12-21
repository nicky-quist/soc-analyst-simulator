// Detection lab

import test from 'node:test';
import assert from 'node:assert/strict';

import { SCENARIOS } from '../src/data/scenarios/index.js';
import { DETECTION_LABS } from '../src/data/detectionLab.js';
import { PASS_SCORE, buildCorpus, columnsFor, gradeRule, indexesOf, labFor } from '../src/engine/detectionLab.js';
import { parseRule } from '../src/engine/detectionQuery.js';
import { instantiateScenario } from '../src/engine/scenarioVariants.js';

const SEEDS = ['a', 'b', 'c', 'd', 'e'];
const dealt = (base) => [base, ...SEEDS.map((seed) => instantiateScenario(base, seed))];

test('every scenario has a lab, and every lab belongs to a scenario', () => {
  assert.deepEqual(Object.keys(DETECTION_LABS).sort(), SCENARIOS.map((s) => s.id).sort());
});

test('every listed event exists in a timed search of its own scenario', () => {
  for (const s of SCENARIOS) {
    const lab = DETECTION_LABS[s.id];
    for (const [searchId, row] of [...(lab.targets || []), ...(lab.related || [])]) {
      const search = s.searches.find((q) => q.id === searchId);
      assert.ok(search, `${s.id}: no search ${searchId}`);
      assert.ok(search.columns.includes('_time'), `${s.id}: ${searchId} is a lookup, not events`);
      assert.ok(search.events[row], `${s.id}: ${searchId} has no row ${row}`);
    }
    for (const e of [...(lab.extraTargets || []), ...(lab.noise || [])]) {
      assert.ok(e.index && e._time, `${s.id}: authored events need an index and a time`);
    }
  }
});

test('every lab has something to catch, normal activity to avoid, and a goal and explanation', () => {
  for (const s of SCENARIOS) {
    const lab = labFor(s);
    const corpus = buildCorpus(s, lab);
    assert.ok(corpus.some((e) => e._class === 'target'), s.id);
    assert.ok(corpus.some((e) => e._class === 'normal'), `${s.id}: nothing to get wrong`);
    assert.ok(lab.goal && lab.why, s.id);
    assert.ok(!parseRule(lab.reference).error && !parseRule(lab.trap).error, s.id);
  }
});

test('the reference rule scores exactly 100 on every scenario, however the shift dealt it', () => {
  for (const base of SCENARIOS) {
    for (const s of dealt(base)) {
      const lab = labFor(s);
      const grade = gradeRule(lab.reference, buildCorpus(s, lab));
      assert.equal(grade.score, 100, `${s.id}: ${grade.caught}/${grade.total}, ${grade.falsePositives} false positives`);
    }
  }
});

test('the obvious first rule is not good enough anywhere: the normal activity is doing its job', () => {
  for (const s of SCENARIOS) {
    const lab = labFor(s);
    const grade = gradeRule(lab.trap, buildCorpus(s, lab));
    assert.ok(grade.score < PASS_SCORE, `${s.id}: "${lab.trap}" scored ${grade.score}`);
  }
});

test('a dealt shift re-rolls the lab with the case, so the case\'s own values work in a rule', () => {
  const base = SCENARIOS.find((s) => s.id === 'malicious-powershell-precursor');
  const s = instantiateScenario(base, 'a');
  const host = s.variables.hostname.value;
  assert.notEqual(host, base.variables.hostname.value);
  const corpus = buildCorpus(s, labFor(s));
  assert.ok(corpus.some((e) => JSON.stringify(e).includes(host)));
  assert.ok(!corpus.some((e) => JSON.stringify(e).includes(base.variables.hostname.value)));
});

test('duplicate rows from overlapping searches are one event, keeping the strongest label', () => {
  const s = SCENARIOS.find((x) => x.id === 'aws-key-leak');
  const corpus = buildCorpus(s, labFor(s));
  const cloudtrail = corpus.filter((e) => e.index === 'cloudtrail' && e._class === 'target');
  assert.equal(cloudtrail.length, 9);
  assert.ok(cloudtrail.some((e) => e._refs.length > 1), 'the second search folds into the first');
});

test('scoring: coverage first, then precision, and nothing for a rule that catches nothing', () => {
  const corpus = [
    { index: 'x', _time: '1', v: 'bad', n: '1', _id: 't1', _class: 'target' },
    { index: 'x', _time: '2', v: 'bad', n: '2', _id: 't2', _class: 'target' },
    { index: 'x', _time: '3', v: 'ok', n: '3', _id: 'n1', _class: 'normal' },
    { index: 'x', _time: '4', v: 'ok', n: '4', _id: 'n2', _class: 'normal' },
    { index: 'x', _time: '5', v: 'odd', n: '5', _id: 'r1', _class: 'related' },
  ];
  assert.equal(gradeRule('index=x v=bad', corpus).score, 100);
  assert.equal(gradeRule('index=x n=1', corpus).score, 65, 'half the targets, no noise');
  assert.equal(gradeRule('index=x n<=3', corpus).score, 80, 'everything, one false positive');
  assert.equal(gradeRule('index=x n<=4', corpus).score, 70, 'everything, two false positives');
  assert.equal(gradeRule('index=x v=ok', corpus).score, 0, 'only noise');
  assert.equal(gradeRule('index=x v=odd', corpus).score, 0, 'related activity earns nothing');
  assert.equal(gradeRule('index=x v=odd', corpus).falsePositives, 0, '...and costs nothing');
  const err = gradeRule('index=x', corpus);
  assert.equal(err.status, 'error');
  assert.equal(err.score, 0);
});

test('the event table shows each index\'s own fields, without internal ones', () => {
  const s = SCENARIOS.find((x) => x.id === 'malicious-powershell-precursor');
  const corpus = buildCorpus(s, labFor(s));
  assert.deepEqual(indexesOf(corpus).sort(), ['edr', 'email', 'proxy']);
  const cols = columnsFor(corpus.filter((e) => e.index === 'edr'));
  assert.deepEqual(cols, ['_time', 'process', 'detail']);
});
