// Tier 2 case tabs: scope the incident, rebuild the timeline

import { C, TONE } from '../theme.js';
import { timelineOrderOf } from '../engine/incident.js';
import { Button, Callout, Card, SectionLabel } from '../ui/primitives.jsx';
import { IconCheck, IconX } from '../ui/icons.jsx';

export function HandoffCard({ scenario }) {
  const h = scenario.handoff;
  if (!h) return null;
  return (
    <Card tone={TONE.business} style={{ padding: 16, marginBottom: 16 }}>
      <SectionLabel style={{ marginBottom: 8 }}>Handoff from Tier 1</SectionLabel>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>
        {h.from} <span style={{ fontWeight: 400, color: C.textSecondary }}>· {h.role}</span>
      </div>
      <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.65, marginTop: 6 }}>{h.note}</div>
      {h.done?.length > 0 && (
        <div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 8 }}>Already done: {h.done.join(' · ')}</div>
      )}
    </Card>
  );
}

export function ScopeTab({ scenario, caseFile, onChange, readOnly }) {
  const selected = new Set(caseFile.scope || []);
  const groups = [];
  for (const c of scenario.scope.candidates) {
    let g = groups.find((x) => x.kind === c.kind);
    if (!g) groups.push((g = { kind: c.kind, items: [] }));
    g.items.push(c);
  }
  const toggle = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    onChange(scenario.scope.candidates.map((c) => c.id).filter((id2) => next.has(id2)));
  };
  return (
    <div>
      <Callout tone={TONE.coaching} title="Scope from the evidence, not from the alert" style={{ marginBottom: 16 }}>
        {scenario.scope.prompt} Include something only when a search shows it was touched, created or taken. Picking a decoy costs
        half a correct pick, so &ldquo;just in case&rdquo; is not free. Something that was tried and refused is not in scope.
      </Callout>
      {groups.map((g) => (
        <div key={g.kind} style={{ marginBottom: 14 }}>
          <SectionLabel>{g.kind}</SectionLabel>
          <Card style={{ padding: '6px 14px' }}>
            {g.items.map((c) => (
              <label key={c.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', fontSize: 13.5, color: C.text, cursor: readOnly ? 'default' : 'pointer' }}>
                <input type="checkbox" checked={selected.has(c.id)} disabled={readOnly} onChange={() => toggle(c.id)} />
                {c.label}
              </label>
            ))}
          </Card>
        </div>
      ))}
      <div style={{ fontSize: 12.5, color: C.textMuted }}>{selected.size} selected. Saved as you go; graded when you submit the report.</div>
    </div>
  );
}

export function TimelineTab({ scenario, caseFile, onChange, readOnly }) {
  const order = timelineOrderOf(scenario, caseFile);
  const text = Object.fromEntries(scenario.timeline.events.map((e) => [e.id, e.text]));
  const move = (i, d) => {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div>
      <Callout tone={TONE.coaching} title="Rebuild what happened" style={{ marginBottom: 16 }}>
        {scenario.timeline.prompt} The cards start shuffled and carry no times: those are in the search results. This is the
        timeline IR and Legal will build on, so the first event matters most.
      </Callout>
      <ol aria-label="Timeline" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {order.map((id, i) => (
          <li key={id} style={{ marginBottom: 8 }}>
            <Card style={{ padding: '10px 14px', display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ fontWeight: 800, color: C.textMuted, width: 22, flexShrink: 0 }}>{i + 1}</span>
              <span style={{ flex: 1, fontSize: 13.5, color: C.text, lineHeight: 1.5 }}>{text[id]}</span>
              {!readOnly && (
                <span style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <Button variant="ghost" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move "${text[id]}" earlier`}>↑</Button>
                  <Button variant="ghost" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label={`Move "${text[id]}" later`}>↓</Button>
                </span>
              )}
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Debrief: how the scoping and timeline went
export function Tier2Debrief({ scenario, score }) {
  if (!score.scope || !score.timeline) return null;
  const { scope, timeline } = score;
  const text = Object.fromEntries(scenario.timeline.events.map((e) => [e.id, e.text]));
  const row = (ok, children) => (
    <div style={{ display: 'flex', gap: 8, fontSize: 13, color: C.text, marginBottom: 6, lineHeight: 1.55 }}>
      <span style={{ color: ok ? C.success : C.danger, flexShrink: 0, marginTop: 2 }}>{ok ? <IconCheck size={13} /> : <IconX size={13} />}</span>
      <span>{children}</span>
    </div>
  );
  return (
    <Card style={{ padding: 20, marginBottom: 16 }}>
      <SectionLabel>Scope · {scope.correctCount}/{scope.total} found{scope.wrong.length ? `, ${scope.wrong.length} not in scope` : ''}</SectionLabel>
      {scope.missed.map((m) => row(false, <>Missed: {m}</>))}
      {scope.wrong.map((m) => row(false, <>Not in scope: {m}</>))}
      {!scope.missed.length && !scope.wrong.length && row(true, 'Exactly what the evidence shows, and nothing else.')}

      <SectionLabel style={{ marginTop: 16 }}>Timeline · {Math.round(timeline.concordance * 100)}% of pairs in order</SectionLabel>
      {row(timeline.firstCorrect, <>First event: {timeline.first}</>)}
      <ol style={{ margin: '8px 0 0', paddingLeft: 22, fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
        {scenario.truth.timeline.map((id) => <li key={id}>{text[id]}</li>)}
      </ol>
    </Card>
  );
}
