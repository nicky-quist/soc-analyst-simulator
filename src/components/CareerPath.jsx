// Career path: Trainee to Tier 2, and what each step means in a real SOC

import { REAL_WORLD, TIERS } from '../data/careerPath.js';
import { C, TONE } from '../theme.js';
import { Badge, Button, Card, SectionLabel } from '../ui/primitives.jsx';
import { IconCheck } from '../ui/icons.jsx';

const VIEW_FOR = { 'Alert queue': 'queue', 'Fast triage': 'fasttriage', 'Alert triage': 'triage', Company: 'company', 'Tier 2 desk': 'tier2', 'Your progress': 'progress', Dashboard: 'dashboard' };

export default function CareerPath({ career, onGo }) {
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 6 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Career path</h1>
        <span style={{ fontSize: 12.5, color: C.textSecondary }}>From Trainee to Tier 2, the way a real SOC promotes</span>
      </div>
      <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.55, marginBottom: 18, maxWidth: 760 }}>
        Each rank is earned on breadth, not volume, and once earned it is kept. Every rank here maps to a real job, and
        every skill to the part of the console that trains it.
      </div>

      <div style={{ display: 'grid', gap: 12, marginBottom: 24 }}>
        {TIERS.map((t, i) => {
          const done = career.rankIndex > i;
          const current = career.rankIndex === i;
          const tone = current ? TONE.primary : done ? TONE.positive : undefined;
          return (
            <Card key={t.rank} tone={tone} style={{ padding: 18 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <span style={{ fontWeight: 800, color: C.textMuted }}>{i + 1}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{t.title}</span>
                {done && <Badge label="Earned" tone={TONE.positive} />}
                {current && <Badge label="You are here" tone={TONE.primary} />}
              </div>
              <div style={{ fontSize: 13, color: C.text, lineHeight: 1.6, marginBottom: 10 }}>{t.real}</div>
              <div style={{ display: 'grid', gap: 4 }}>
                {t.skills.map((s) => {
                  const view = VIEW_FOR[s.where.split(':')[0].split(',')[0].trim()];
                  return (
                    <div key={s.skill} style={{ display: 'flex', gap: 8, fontSize: 12.5, alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <span style={{ color: C.text }}>• {s.skill}</span>
                      {view ? (
                        <button type="button" onClick={() => onGo(view)} style={{ all: 'unset', cursor: 'pointer', color: C.primaryStrong, fontSize: 12 }}>{s.where} →</button>
                      ) : <span style={{ color: C.textMuted, fontSize: 12 }}>{s.where}</span>}
                    </div>
                  );
                })}
              </div>
              {current && career.criteria.length > 0 && (
                <div style={{ marginTop: 12, borderTop: `1px solid ${C.border}`, paddingTop: 10 }}>
                  <SectionLabel style={{ marginBottom: 6 }}>To make {career.next}</SectionLabel>
                  {career.criteria.map((c) => (
                    <div key={c.label} style={{ display: 'flex', gap: 8, fontSize: 12.5, color: c.met ? C.text : C.textSecondary, marginBottom: 4 }}>
                      <span style={{ color: c.met ? C.success : C.textMuted, width: 14 }}>{c.met ? <IconCheck size={13} /> : '○'}</span>
                      {c.label} <span style={{ color: C.textMuted }}>({c.current} of {c.target})</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <SectionLabel>Off the console: getting the real job</SectionLabel>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        {REAL_WORLD.map((r) => (
          <Card key={r.area} style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text, marginBottom: 8 }}>{r.area}</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: C.text, lineHeight: 1.6 }}>
              {r.items.map((x) => <li key={x} style={{ marginBottom: 4 }}>{x}</li>)}
            </ul>
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <Button variant="primary" onClick={() => onGo(career.rankIndex >= 1 ? 'tier2' : 'queue')}>
          {career.rankIndex >= 1 ? 'Go to the Tier 2 desk' : 'Work the queue'}
        </Button>
      </div>
    </div>
  );
}
