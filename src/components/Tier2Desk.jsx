// Tier 2 desk: escalations waiting for a Tier 2 analyst

import { INCIDENTS } from '../data/incidents/index.js';
import { C, MONO, TONE } from '../theme.js';
import { Badge, Button, Callout, Card, SeverityBadge } from '../ui/primitives.jsx';

// Unlocked at Tier 1 Analyst
const UNLOCK_RANK = 1;

export default function Tier2Desk({ career, escalations, cases, onPickUp }) {
  const unlocked = career.rankIndex >= UNLOCK_RANK;
  const pickedUp = Object.fromEntries(escalations.map((e) => [e.id, e]));
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 6 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Tier 2 desk</h1>
        <span style={{ fontSize: 12.5, color: C.textSecondary }}>Escalations from Tier 1, waiting for someone to scope them</span>
      </div>
      <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.55, marginBottom: 16, maxWidth: 780 }}>
        At Tier 2 you start from someone else&apos;s handoff. The alert has been triaged; your job is the whole incident:
        what else the attacker touched, what survived Tier 1&apos;s fix, the order it happened in, and who needs to know.
        Two extra tabs, Scope and Timeline, are graded alongside the report.
      </div>

      {!unlocked && (
        <Callout tone={TONE.coaching} title="Opens at Tier 1 Analyst" style={{ marginBottom: 16 }}>
          Earn Tier 1 (80%+ on 10 case types) and these count toward the Tier 2 Analyst rank. You can preview any of them
          now: it plays the same, but a preview never counts toward a rank or your stats.
        </Callout>
      )}

      <div style={{ display: 'grid', gap: 12 }}>
        {INCIDENTS.map((s) => {
          const result = cases[s.id]?.result;
          const picked = pickedUp[s.id];
          const preview = !unlocked;
          const action = result ? 'Open debrief' : picked ? 'Continue' : preview ? 'Preview' : 'Pick up';
          return (
            <Card key={s.id} style={{ padding: 18 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <code style={{ fontFamily: MONO, fontSize: 11.5, color: C.textMuted }}>{s.alert.ref}</code>
                <SeverityBadge severity={s.alert.reportedSeverity} />
                {result && <Badge label={`Closed · ${result.score.overallScore}/100`} tone={TONE.neutral} />}
                {!result && picked && <Badge label={picked.preview ? 'In your queue (preview)' : 'In your queue'} tone={TONE.primary} />}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.text, marginBottom: 6 }}>{s.queueLabel.replace(/^Tier 2 — /, '')}</div>
              <div style={{ fontSize: 13, color: C.text, lineHeight: 1.6 }}>
                <span style={{ color: C.textSecondary }}>{s.handoff.from}: </span>&ldquo;{s.handoff.note}&rdquo;
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
                <Button variant={result ? 'secondary' : 'primary'} onClick={() => onPickUp(s.id, picked ? picked.preview : preview)}>
                  {action}
                </Button>
                <span style={{ fontSize: 12, color: C.textMuted }}>
                  SLA {s.alert.slaMinutes} min · {s.scope.candidates.length} things to scope · {s.timeline.events.length} events to order
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
