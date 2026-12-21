// Tier 2 incidents

import test from 'node:test';
import assert from 'node:assert/strict';

import { INCIDENTS } from '../src/data/incidents/index.js';
import { PEOPLE } from '../src/data/company/index.js';
import { SCENARIOS } from '../src/data/scenarios/index.js';
import { findTechnique } from '../src/data/techniques.js';
import { careerStatus } from '../src/engine/progress.js';
import { runQuery } from '../src/engine/query.js';
import { evaluateScope, evaluateTimeline, isResolvedCorrectly, scoreCase } from '../src/engine/scoring.js';

// Model reports
const IDEAL = {
  'advisor-mailbox-wire': 'One account was compromised: emarsh signed in from the phishing relay, while jbaptiste clicked but never signed in from it. The attacker registered a second authenticator, added an inbox rule hiding wire mail and set external forwarding, all of which survived the reset. WIR-88412 for $480,000 went out on a callback to the attacker\'s number and a recall was started. Client mail was forwarded outside the bank for four days, so Privacy needs to assess it.',
  'hr-resume-exfil': 'An ISO résumé attachment ran a sideloaded loader as bhaas; the loader, not the user, archived 4,106 employee files (payroll, benefits, I-9, background checks) and uploaded 3.1 GB. Two logons to the payroll server HR-APP-01 failed, so it was attempted and not compromised. An unopened copy sat in the careers mailbox.',
  'admin-cred-lateral': 'kwalsh ran a fake printer driver on IT-WKSTN-12, and the loader read LSASS and took dkraft\'s Domain Admin credential from his disconnected RDP session. It was used on FS-FIN-01, where the SpoolSync scheduled task kept beaconing after the workstation was isolated. Logons to DC1-AD-01 and PAM-VAULT-01 were refused by the authentication policy. The payments share was listed, but no files were opened.',
  'spray-internal-phish': 'Two accounts fell to the spray: rfoster over IMAP, where the attacker only listed folders and read no mail, and tward over SMTP, which the handoff missed. tward\'s account sent a PTO phishing email to 38 staff; it was purged, and the four who clicked hit a page already taken down, so no credentials were entered. Both were in the legacy-auth exemption group, now fixed. Resolved at Tier 2.',
  'teller-beacon': 'Benign: the beacon is CashLinQ Agent 5.2, signed by the vendor and pushed by SCCM under approved change CHG-5207. Its hash matches the vendor\'s 5.2 release notes. Two branch 112 stations had beaconed since the Sep 14 pilot; the alert fired when the push crossed the 20-host threshold. It sends health counters, about 1 KB a minute. Tuned a narrow exception and asked for the SOC on CAB notices.',
  'snapshot-share': 'The svc-reporting-sync key was committed to a personal public repository and used from 91.208.184.27. The attacker created a second access key before Tier 1 deactivated the first, snapshotted the reporting warehouse and shared it; the external account 613288540071 copied it at 02:27. Access to ctb-customer-data was denied.',
};

const ideal = (s) => ({
  submission: { classification: s.truth.classification, severity: s.truth.severity, mitreTechnique: s.truth.mitreTechnique, escalation: s.truth.escalation, summary: IDEAL[s.id], remediation: '' },
  caseFile: { searchesRun: [...s.truth.requiredSearches], intelChecked: [...s.truth.requiredIntel], actionsTaken: [...s.truth.requiredActions], scope: [...s.truth.scope], timelineOrder: [...s.truth.timeline] },
});

test('incidents are Tier 2, uniquely named, and never collide with a Tier 1 case', () => {
  const ids = new Set(SCENARIOS.map((s) => s.id));
  const refs = new Set(SCENARIOS.map((s) => s.alert.ref));
  for (const s of INCIDENTS) {
    assert.equal(s.tier, 2);
    assert.ok(!ids.has(s.id) && !refs.has(s.alert.ref), s.id);
    ids.add(s.id);
    refs.add(s.alert.ref);
    assert.ok(s.handoff?.note && s.handoff.from, `${s.id}: a Tier 2 case starts from a handoff`);
  }
});

test('every required search, action, scope pick and timeline event exists', () => {
  for (const s of INCIDENTS) {
    const searchIds = new Set(s.searches.map((q) => q.id));
    for (const id of s.truth.requiredSearches) assert.ok(searchIds.has(id), `${s.id}: ${id}`);
    for (const id of s.truth.requiredActions) assert.equal(s.actions.find((a) => a.id === id)?.verdict, 'required', `${s.id}: ${id}`);
    for (const v of s.truth.requiredIntel) assert.ok(s.intel[v], `${s.id}: intel ${v}`);
    const candidates = new Set(s.scope.candidates.map((c) => c.id));
    for (const id of s.truth.scope) assert.ok(candidates.has(id), `${s.id}: scope ${id}`);
    assert.ok(s.scope.candidates.length > s.truth.scope.length, `${s.id}: scope needs decoys`);
    assert.deepEqual([...s.truth.timeline].sort(), s.timeline.events.map((e) => e.id).sort(), `${s.id}: timeline is a full ordering`);
    assert.ok(findTechnique(s.truth.mitreTechnique), `${s.id}: ${s.truth.mitreTechnique}`);
  }
});

test('every required search can be run, from the hint it gives', () => {
  for (const s of INCIDENTS) {
    for (const id of s.truth.requiredSearches) {
      const q = s.searches.find((x) => x.id === id);
      const result = runQuery(s, `index=${q.match.index} ${q.match.terms.join(' ')}`, '30d');
      assert.equal(result.status, 'ok', `${s.id}: ${id} → ${result.title}`);
    }
  }
});

test('the people who answer back are in the directory', () => {
  const names = new Set(PEOPLE.map((p) => p.name));
  for (const s of INCIDENTS) {
    assert.ok(names.has(s.handoff.from), s.handoff.from);
    for (const a of s.actions) if (a.consequence) assert.ok(names.has(a.consequence.from), `${s.id}: ${a.consequence.from}`);
  }
});

test('a perfect incident scores 100', () => {
  for (const s of INCIDENTS) {
    const { submission, caseFile } = ideal(s);
    const score = scoreCase(s, submission, caseFile);
    assert.equal(score.overallScore, 100, `${s.id}: ${score.rubricResults.filter((r) => !r.matched).map((r) => r.point).join(' | ')}`);
    assert.ok(isResolvedCorrectly(score));
  }
});

test('the right call with no scoping or timeline work fails a Tier 2 incident', () => {
  for (const s of INCIDENTS) {
    const { submission, caseFile } = ideal(s);
    const score = scoreCase(s, submission, { ...caseFile, scope: [], timelineOrder: [...s.truth.timeline].reverse() });
    assert.equal(score.overallScore, 65, s.id);
  }
});

test('scope: decoys cost half a pick, and credit never goes below zero', () => {
  const s = INCIDENTS[0];
  const truth = s.truth.scope;
  const decoys = s.scope.candidates.map((c) => c.id).filter((id) => !truth.includes(id));
  assert.equal(evaluateScope(s, truth).credit, 1);
  assert.equal(evaluateScope(s, [...truth, decoys[0]]).credit, 1 - 0.5 / truth.length);
  assert.equal(evaluateScope(s, decoys).credit, 0);
  const half = evaluateScope(s, truth.slice(0, 3));
  assert.equal(half.missed.length, truth.length - 3);
});

test('timeline: right order full marks, reversed nothing, one swap a little less', () => {
  const s = INCIDENTS[0];
  const t = s.truth.timeline;
  assert.equal(evaluateTimeline(s, t).credit, 1);
  assert.equal(evaluateTimeline(s, [...t].reverse()).credit, 0);
  const swapped = [t[1], t[0], ...t.slice(2)];
  const g = evaluateTimeline(s, swapped);
  assert.ok(g.credit > 0.85 && g.credit < 1);
  assert.equal(g.firstCorrect, false);
  assert.equal(evaluateTimeline(s, []).credit, 0);
});

test('the Tier 2 Analyst rank needs Senior first, then three incidents cleared', () => {
  const rec = (id, overallScore) => ({ scenarioId: id, overallScore, outcomes: {}, escalation: 'correct', resolved: true });
  const allTier1 = SCENARIOS.map((s) => ({ ...rec(s.id, 95), outcomes: { response: true } }));
  const senior = careerStatus(allTier1, SCENARIOS, 0, INCIDENTS);
  assert.equal(senior.rankId, 'senior');
  assert.equal(senior.next, 'Tier 2 Analyst');
  const tier2 = careerStatus([...allTier1, ...INCIDENTS.map((s) => rec(s.id, 90))], SCENARIOS, 0, INCIDENTS);
  assert.equal(tier2.rankId, 'tier2');
  // Incidents alone never promote a Trainee
  assert.equal(careerStatus(INCIDENTS.map((s) => rec(s.id, 100)), SCENARIOS, 0, INCIDENTS).rankId, 'trainee');
});
