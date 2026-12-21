// Detection lab: write the rule that would have caught this case

import { useMemo, useState } from 'react';
import { C, MONO, TONE } from '../theme.js';
import { PASS_SCORE, buildCorpus, columnsFor, gradeRule, indexesOf, labFor } from '../engine/detectionLab.js';
import { Badge, Button, Callout, Card, EventTable, SectionLabel } from '../ui/primitives.jsx';
import { monoInputStyle } from '../ui/helpers.js';
import { IconCheck, IconX } from '../ui/icons.jsx';

const SYNTAX = [
  ['index=edr', 'one data source'],
  ['process=powershell.exe', 'exact value, any case'],
  ['detail=*-enc*', '* is a wildcard'],
  ['user!=svc-sccm   NOT host=IT-*', 'exclude'],
  ['records>1000', 'numbers (also >=, <, <=)'],
  ['process IN (cmd.exe, wscript.exe)', 'any of several values'],
  ['"quoted phrase"', 'a bare term searches every field'],
];

const LABEL = { target: 'incident', related: 'incident (other step)', normal: 'normal' };

function verdict(score) {
  if (score === 100) return { text: 'Ready to ship: it catches the incident and nothing else.', tone: TONE.positive };
  if (score >= PASS_SCORE) return { text: 'Close. One more condition would make it clean.', tone: TONE.positive };
  if (score > 0) return { text: 'Needs tuning before it goes live.', tone: TONE.coaching };
  return { text: 'This rule would not have fired on the incident.', tone: TONE.concerned };
}

export default function DetectionLab({ scenario, saved, onSubmit }) {
  const lab = useMemo(() => labFor(scenario), [scenario]);
  const corpus = useMemo(() => (lab ? buildCorpus(scenario, lab) : []), [scenario, lab]);
  const indexes = useMemo(() => indexesOf(corpus), [corpus]);
  const [rule, setRule] = useState(saved?.rule ?? '');
  const [tested, setTested] = useState(null);
  const [view, setView] = useState(indexes[0]);

  if (!lab) return null;

  const submitted = !!saved;
  const grade = submitted ? gradeRule(saved.rule, corpus) : tested;
  const matchedIds = new Set((grade?.matches || []).map((e) => e._id));
  const rows = corpus.filter((e) => e.index === view);
  const columns = columnsFor(rows);
  const tableRows = rows.map((e) => ({
    ...e,
    match: matchedIds.has(e._id) ? 'match' : '',
    label: LABEL[e._class],
  }));
  const tableColumns = [...(grade?.status === 'ok' ? ['match'] : []), ...(submitted ? ['label'] : []), ...columns];

  function test() {
    setTested(gradeRule(rule, corpus));
  }

  function submit() {
    const g = gradeRule(rule, corpus);
    if (g.status !== 'ok') { setTested(g); return; }
    onSubmit({ rule: rule.trim(), score: g.score, caught: g.caught, total: g.total, falsePositives: g.falsePositives, at: Date.now() });
  }

  const v = submitted && grade.status === 'ok' ? verdict(grade.score) : null;

  return (
    <Card style={{ padding: 20, marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <SectionLabel style={{ marginBottom: 6 }}>Detection lab: write the rule</SectionLabel>
        {submitted && <Badge label={`Rule score ${grade.score}/100`} tone={v.tone} />}
      </div>
      <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.6, marginBottom: 6 }}>{lab.goal}</div>
      <div style={{ fontSize: 12.5, color: C.textMuted, lineHeight: 1.55, marginBottom: 14 }}>
        The events below are this case&apos;s search results plus a day of normal activity in the same sources.
        A rule scores on how much of the incident it catches (70) and how little normal activity it flags (30).
        This doesn&apos;t change your case score.
      </div>

      <div role="group" aria-label="Data source" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {indexes.map((ix) => {
          const count = corpus.filter((e) => e.index === ix).length;
          const hits = (grade?.matches || []).filter((e) => e.index === ix).length;
          return (
            <Button key={ix} variant={ix === view ? 'primary' : 'secondary'} onClick={() => setView(ix)} aria-pressed={ix === view}>
              index={ix} · {count}{hits ? ` · ${hits} match${hits === 1 ? '' : 'es'}` : ''}
            </Button>
          );
        })}
      </div>
      <div style={{ maxHeight: 320, overflowY: 'auto', marginBottom: 14 }}>
        <EventTable columns={tableColumns} rows={tableRows} nowrap />
      </div>

      <details style={{ marginBottom: 12 }}>
        <summary style={{ fontSize: 12.5, color: C.textSecondary, cursor: 'pointer' }}>Rule syntax</summary>
        <div style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '4px 14px', marginTop: 8, fontSize: 12.5 }}>
          {SYNTAX.map(([code, what]) => (
            <div key={code} style={{ display: 'contents' }}>
              <code style={{ fontFamily: MONO, color: C.primaryStrong }}>{code}</code>
              <span style={{ color: C.textSecondary }}>{what}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12, color: C.textMuted, marginTop: 8 }}>Conditions are joined by AND. There is no OR or pipe; use IN for alternatives.</div>
      </details>

      <label htmlFor="detection-rule" style={{ fontSize: 12, fontWeight: 700, color: C.textSecondary, display: 'block', marginBottom: 6 }}>Your rule</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          id="detection-rule"
          style={{ ...monoInputStyle, flex: '1 1 320px', width: 'auto' }}
          value={rule}
          disabled={submitted}
          onChange={(e) => setRule(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') test(); }}
          placeholder="index=edr process=… detail=*…*"
          spellCheck={false}
          autoComplete="off"
        />
        {!submitted && <Button onClick={test} disabled={!rule.trim()}>Test rule</Button>}
        {!submitted && <Button variant="primary" onClick={submit} disabled={!rule.trim()}>Submit rule</Button>}
      </div>

      {!submitted && tested?.status === 'error' && (
        <Callout tone={TONE.coaching} style={{ marginTop: 12 }}>{tested.message}</Callout>
      )}
      {!submitted && tested?.status === 'ok' && (
        <div aria-live="polite" style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 10, fontFamily: MONO }}>
          {tested.matches.length} event{tested.matches.length === 1 ? '' : 's'} matched. Matched rows are marked in the table.
        </div>
      )}

      {submitted && grade.status === 'ok' && (
        <div style={{ marginTop: 14 }}>
          <Callout tone={v.tone} title={v.text} style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13 }}>
              <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {grade.caught === grade.total ? <IconCheck size={13} /> : <IconX size={13} />}
                Caught {grade.caught} of {grade.total} incident event{grade.total === 1 ? '' : 's'}
              </span>
              <span style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {grade.falsePositives === 0 ? <IconCheck size={13} /> : <IconX size={13} />}
                {grade.falsePositives} false positive{grade.falsePositives === 1 ? '' : 's'}
              </span>
            </div>
          </Callout>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.textSecondary, marginBottom: 4 }}>One rule that scores 100</div>
          <code style={{ display: 'block', fontFamily: MONO, fontSize: 12.5, color: C.text, background: C.surfaceAlt, border: `1px solid ${C.border}`, borderRadius: 6, padding: '9px 12px', marginBottom: 10, overflowWrap: 'anywhere' }}>
            {lab.reference}
          </code>
          <div style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>{lab.why}</div>
          <div style={{ fontSize: 12, color: C.textMuted, marginTop: 8 }}>
            The table now labels each event. Reopening the alert clears this rule so you can write another.
          </div>
        </div>
      )}
    </Card>
  );
}
