// Company: the bank the SOC protects

import { useState } from 'react';
import {
  ASSET_TIERS, CROWN_JEWELS, DEPARTMENTS, ESCALATION_MATRIX, KNOWN_EXTERNAL, PROFILE, REGULATIONS,
  RUNBOOKS, SECURITY_STACK, SEGMENTS, SITES, VENDORS,
} from '../data/company/index.js';
import { SCENARIOS } from '../data/scenarios/index.js';
import { lookupEntity, searchDirectory } from '../engine/directory.js';
import { C, MONO, TONE } from '../theme.js';
import { Badge, Card, Callout, EventTable, Metric, SectionLabel, Tabs } from '../ui/primitives.jsx';
import { inputStyle } from '../ui/helpers.js';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'people', label: 'People' },
  { id: 'assets', label: 'Assets' },
  { id: 'network', label: 'Network' },
  { id: 'runbooks', label: 'Runbooks' },
  { id: 'escalation', label: 'Who to call' },
  { id: 'stack', label: 'Tools & vendors' },
];

const FLAG_TONE = { vip: TONE.business, privileged: TONE.concerned, service: TONE.neutral, shared: TONE.neutral, vendor: TONE.coaching };
const TIER_TONE = { 0: TONE.concerned, 1: TONE.coaching, 2: TONE.neutral, 3: TONE.neutral };
const titleOf = Object.fromEntries(SCENARIOS.map((s) => [s.id, s.queueLabel.split(' — ')[0]]));

function Grid({ children, min = 260 }) {
  return <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))`, gap: 12 }}>{children}</div>;
}

function Small({ children, style }) {
  return <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.55, ...style }}>{children}</div>;
}

function Overview() {
  const total = DEPARTMENTS.reduce((n, d) => n + d.people, 0);
  return (
    <>
      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 800, color: C.text }}>{PROFILE.name}</div>
        <Small style={{ marginBottom: 12 }}>{PROFILE.tagline} · {PROFILE.hq} · {PROFILE.legal}</Small>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <Metric label="Employees" value={PROFILE.employees.toLocaleString()} />
          <Metric label="Branches" value={PROFILE.branches} />
          <Metric label="Assets" value={PROFILE.assets.split(' ')[0]} />
          <Metric label="Customers" value="1.2M" hint={PROFILE.customers} />
        </div>
        <div style={{ fontSize: 13.5, color: C.text, lineHeight: 1.7 }}>{PROFILE.description}</div>
      </Card>

      <SectionLabel>Crown jewels: what would hurt most</SectionLabel>
      <Grid min={300}>
        {CROWN_JEWELS.map((j) => (
          <Card key={j.name} style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{j.name}</div>
            <Small style={{ margin: '2px 0 6px' }}>{j.where} · {j.owner}</Small>
            <div style={{ fontSize: 13, color: C.text, lineHeight: 1.55 }}>{j.why}</div>
          </Card>
        ))}
      </Grid>

      <SectionLabel style={{ marginTop: 22 }}>Departments · {total.toLocaleString()} people</SectionLabel>
      <Card style={{ padding: 0, marginBottom: 16 }}>
        <EventTable
          columns={['department', 'head', 'people', 'hosts', 'systems']}
          rows={DEPARTMENTS.map((d) => ({ department: d.name, head: d.head, people: d.people, hosts: `${d.prefix}-*`, systems: d.systems }))}
        />
      </Card>

      <SectionLabel>Sites</SectionLabel>
      <Grid>
        {SITES.map((s) => (
          <Card key={s.id} style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{s.name}</div>
            <Small style={{ margin: '2px 0 6px' }}>{s.city}{s.people ? ` · ${s.people.toLocaleString()} people` : ''}</Small>
            <div style={{ fontSize: 13, color: C.text, lineHeight: 1.55 }}>{s.notes}</div>
          </Card>
        ))}
      </Grid>

      <SectionLabel style={{ marginTop: 22 }}>Rules the bank answers to</SectionLabel>
      <Card style={{ padding: 0 }}>
        <EventTable columns={['rule', 'what it means for the SOC']} rows={REGULATIONS.map((r) => ({ rule: r.name, 'what it means for the SOC': r.what }))} />
      </Card>
    </>
  );
}

function Flags({ flags = [] }) {
  return flags.map((f) => <Badge key={f} label={f} tone={FLAG_TONE[f]} style={{ marginLeft: 6 }} />);
}

function LookupBox({ value, onChange, placeholder, id }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label htmlFor={id} style={{ fontSize: 12, fontWeight: 700, color: C.textSecondary, display: 'block', marginBottom: 6 }}>Search</label>
      <input id={id} style={inputStyle} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" spellCheck={false} />
    </div>
  );
}

function People() {
  const [q, setQ] = useState('');
  const { people } = searchDirectory(q);
  return (
    <>
      <LookupBox id="people-search" value={q} onChange={setQ} placeholder="Name, username, title or department" />
      <Small style={{ marginBottom: 10 }}>{people.length} {people.length === 1 ? 'entry' : 'entries'}</Small>
      <Grid min={290}>
        {people.map((p) => (
          <Card key={p.user} style={{ padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <span style={{ fontWeight: 700, fontSize: 13.5, color: C.text }}>{p.name}</span>
              <Flags flags={p.flags} />
            </div>
            <div style={{ fontFamily: MONO, fontSize: 12, color: C.primaryStrong, margin: '2px 0 4px' }}>{p.user}</div>
            <Small>{p.title} · {p.department}</Small>
            <Small>{p.location}{p.managerName ? ` · reports to ${p.managerName}` : ''}</Small>
            {p.hosts.length > 0 && <Small>Uses {p.hosts.join(', ')}</Small>}
            {p.notes && <div style={{ fontSize: 12.5, color: C.text, marginTop: 6, lineHeight: 1.5 }}>{p.notes}</div>}
          </Card>
        ))}
      </Grid>
    </>
  );
}

function Assets() {
  const [q, setQ] = useState('');
  const { assets } = searchDirectory(q);
  return (
    <>
      <LookupBox id="asset-search" value={q} onChange={setQ} placeholder="Host, IP, owner or function" />
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
        {Object.entries(ASSET_TIERS).map(([t, label]) => <Badge key={t} label={label} tone={TIER_TONE[t]} />)}
      </div>
      <Card style={{ padding: 0 }}>
        <EventTable
          columns={['tier', 'host', 'ip', 'type', 'owner', 'user', 'function']}
          rows={assets.map((a) => ({ ...a, tier: `T${a.tier}`, user: a.primaryUser || '', function: a.notes ? `${a.function}. ${a.notes}` : a.function }))}
        />
      </Card>
    </>
  );
}

function Network() {
  const [q, setQ] = useState('');
  const hit = q.trim() ? lookupEntity(q) : null;
  return (
    <>
      <LookupBox id="ip-search" value={q} onChange={setQ} placeholder="Paste an IP to see where it lives, e.g. 10.20.14.61" />
      {hit && (
        <Callout tone={TONE.neutral} style={{ marginBottom: 14 }}>
          {hit.kind === 'asset' && <>{hit.record.host} · {hit.record.type} · {hit.record.owner}{hit.record.segment ? ` · ${hit.record.segment}` : ''}</>}
          {hit.kind === 'segment' && <>{hit.record.ip} is in {hit.record.name} ({hit.record.cidr}): {hit.record.holds}</>}
          {hit.kind === 'external' && <>{hit.record.ip} belongs to {hit.record.owner}: {hit.record.what}</>}
          {hit.kind === 'unknown-ip' && <>{hit.record.ip} is not one of the bank&apos;s ranges or a known partner. Check it in Intel.</>}
          {hit.kind === 'person' && <>That&apos;s a person: {hit.record.name}, {hit.record.title}</>}
        </Callout>
      )}
      <Card style={{ padding: 0, marginBottom: 16 }}>
        <EventTable columns={['cidr', 'name', 'site', 'holds', 'reach']} rows={SEGMENTS} />
      </Card>
      <SectionLabel>Public addresses you should recognize</SectionLabel>
      <Card style={{ padding: 0 }}>
        <EventTable columns={['range', 'owner', 'what']} rows={KNOWN_EXTERNAL} />
      </Card>
    </>
  );
}

function Runbooks() {
  const [open, setOpen] = useState(RUNBOOKS[0].id);
  return (
    <>
      <Small style={{ marginBottom: 12 }}>
        What the shift follows for each kind of alert. They tell you what to check, never what the answer is. Tier 1 works the steps on the left; Tier 2 picks up on the right.
      </Small>
      {RUNBOOKS.map((r) => {
        const isOpen = open === r.id;
        return (
          <Card key={r.id} style={{ padding: 0, marginBottom: 10 }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : r.id)}
              style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', boxSizing: 'border-box', padding: '12px 16px' }}
            >
              <span style={{ fontWeight: 700, fontSize: 14, color: C.text }}>{r.title}</span>
              <span style={{ fontSize: 12, color: C.textMuted, marginLeft: 8 }}>{r.covers.length} case type{r.covers.length === 1 ? '' : 's'}</span>
            </button>
            {isOpen && (
              <div style={{ padding: '0 16px 16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                  {[['Tier 1', r.tier1], ['Tier 2', r.tier2]].map(([label, steps]) => (
                    <div key={label}>
                      <SectionLabel>{label}</SectionLabel>
                      <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, color: C.text, lineHeight: 1.6 }}>
                        {steps.map((s) => <li key={s} style={{ marginBottom: 4 }}>{s}</li>)}
                      </ol>
                    </div>
                  ))}
                </div>
                <Callout tone={TONE.coaching} title="Common mistakes" style={{ marginTop: 12 }}>
                  <ul style={{ margin: 0, paddingLeft: 18 }}>{r.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
                </Callout>
                <Small style={{ marginTop: 10 }}>Practised in: {r.covers.map((id) => titleOf[id]).filter(Boolean).join(' · ')}</Small>
              </div>
            )}
          </Card>
        );
      })}
    </>
  );
}

function Escalation() {
  return (
    <>
      <Small style={{ marginBottom: 12 }}>The escalation matrix. Picking the right person is graded on every case.</Small>
      <Card style={{ padding: 0 }}>
        <EventTable columns={['when', 'who', 'within', 'how']} rows={ESCALATION_MATRIX} />
      </Card>
    </>
  );
}

function Stack() {
  return (
    <>
      <SectionLabel>Security tools</SectionLabel>
      <Card style={{ padding: 0, marginBottom: 16 }}>
        <EventTable columns={['area', 'tool', 'notes']} rows={SECURITY_STACK} />
      </Card>
      <SectionLabel>Vendors with access</SectionLabel>
      <Card style={{ padding: 0 }}>
        <EventTable columns={['vendor', 'access', 'risk', 'contact']} rows={VENDORS.map((v) => ({ ...v, vendor: v.name }))} />
      </Card>
    </>
  );
}

export default function CompanyView() {
  const [tab, setTab] = useState('overview');
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 6 }}>
        <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Company</h1>
        <span style={{ fontSize: 12.5, color: C.textSecondary }}>{PROFILE.name}, the bank you defend</span>
      </div>
      <Small style={{ marginBottom: 14, maxWidth: 760 }}>
        Everything an analyst looks up in a day: who owns a host, what a user does, where an address lives, who to call and what the runbook says.
      </Small>
      <Tabs tabs={TABS} active={tab} onSelect={setTab} />
      <div style={{ paddingTop: 16 }}>
        {tab === 'overview' && <Overview />}
        {tab === 'people' && <People />}
        {tab === 'assets' && <Assets />}
        {tab === 'network' && <Network />}
        {tab === 'runbooks' && <Runbooks />}
        {tab === 'escalation' && <Escalation />}
        {tab === 'stack' && <Stack />}
      </div>
    </div>
  );
}
