// Company lookups: hosts, IPs, people, network segments

import { ASSETS, DEPARTMENTS, KNOWN_EXTERNAL, PEOPLE, SEGMENTS, SITES } from '../data/company/index.js';
import { SCENARIOS } from '../data/scenarios/index.js';
import { refang } from './query.js';

const norm = (v) => String(v ?? '').trim().toLowerCase();

export const departmentById = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));
export const siteById = Object.fromEntries(SITES.map((s) => [s.id, s]));
export const personByUser = Object.fromEntries(PEOPLE.map((p) => [norm(p.user), p]));

// IPv4 helpers
function ipToInt(ip) {
  const parts = String(ip).split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return null;
  return parts.reduce((n, p) => n * 256 + Number(p), 0);
}

export function inCidr(ip, cidr) {
  const [base, bitsText] = cidr.split('/');
  const a = ipToInt(ip);
  const b = ipToInt(base);
  if (a === null || b === null) return false;
  const bits = bitsText === undefined ? 32 : Number(bitsText);
  const size = 2 ** (32 - bits);
  return Math.floor(a / size) === Math.floor(b / size);
}

// Most specific segment for an internal address
export function segmentFor(ip) {
  const hits = SEGMENTS.filter((s) => inCidr(ip, s.cidr));
  return hits.sort((x, y) => Number(y.cidr.split('/')[1]) - Number(x.cidr.split('/')[1]))[0] || null;
}

function externalFor(ip) {
  return KNOWN_EXTERNAL.find((e) => e.range.split(',').some((r) => inCidr(ip, r.trim()))) || null;
}

// What a shift swapped in this case: [base, dealt] pairs, people's names included
export function caseSwaps(scenario) {
  const base = scenario && SCENARIOS.find((s) => s.id === scenario.id);
  if (!base?.variables) return [];
  const swaps = [];
  for (const [key, v] of Object.entries(base.variables)) {
    const dealt = scenario.variables?.[key]?.value;
    if (!dealt || dealt === v.value) continue;
    swaps.push([v.value, dealt]);
    const from = personByUser[norm(v.value)];
    const to = personByUser[norm(dealt)];
    if (from && to) swaps.push([from.name, to.name]);
  }
  return swaps;
}

function swapText(value, pairs) {
  if (typeof value !== 'string') return value;
  let out = value;
  for (const [from, to] of pairs) out = out.split(from).join(to).split(from.toLowerCase()).join(to.toLowerCase());
  return out;
}

const swapRecord = (record, pairs) => (record && pairs.length
  ? Object.fromEntries(Object.entries(record).map(([k, v]) => [k, Array.isArray(v) ? v : swapText(v, pairs)]))
  : record);

function personView(p) {
  const manager = p.manager ? personByUser[norm(p.manager)] : null;
  const reports = PEOPLE.filter((x) => x.manager === p.user).map((x) => x.name);
  return {
    ...p,
    department: departmentById[p.dept]?.name ?? p.dept,
    location: siteById[p.site]?.name ?? p.site,
    managerName: manager?.name ?? null,
    reports,
    hosts: ASSETS.filter((a) => a.user === p.user).map((a) => a.host),
  };
}

function assetView(a) {
  const seg = ipToInt(a.ip) !== null ? segmentFor(a.ip) : null;
  return { ...a, segment: seg?.name ?? null, primaryUser: a.user ? personByUser[norm(a.user)]?.name ?? a.user : null };
}

// One lookup: a host, an IP, a username, an email address, or a full name
export function lookupEntity(input, scenario = null) {
  const raw = refang(String(input ?? '').trim()).replace(/^[\\/]+/, '');
  if (!raw) return null;
  const pairs = caseSwaps(scenario);
  // Back from the dealt value to the record it came from
  const back = pairs.map(([from, to]) => [to, from]);
  const q = norm(swapText(raw, back).replace(/@.*$/, '').replace(/\$$/, ''));

  const asset = ASSETS.find((a) => norm(a.host) === q || norm(a.ip) === q);
  if (asset) return { kind: 'asset', record: swapRecord(assetView(asset), pairs) };

  const person = personByUser[q] || PEOPLE.find((p) => norm(p.name) === q);
  if (person) return { kind: 'person', record: swapRecord(personView(person), pairs) };

  if (ipToInt(q) !== null) {
    const seg = segmentFor(q);
    if (seg) return { kind: 'segment', record: { ip: raw, ...seg } };
    const ext = externalFor(q);
    if (ext) return { kind: 'external', record: { ip: raw, ...ext } };
    return { kind: 'unknown-ip', record: { ip: raw } };
  }
  return null;
}

// Free-text search for the Company directory
export function searchDirectory(input) {
  const q = norm(input);
  if (!q) return { people: PEOPLE.map(personView), assets: ASSETS.map(assetView) };
  const hit = (obj) => Object.values(obj).some((v) => (Array.isArray(v) ? v.join(' ') : norm(v)).toLowerCase().includes(q));
  return {
    people: PEOPLE.map(personView).filter(hit),
    assets: ASSETS.map(assetView).filter(hit),
  };
}
