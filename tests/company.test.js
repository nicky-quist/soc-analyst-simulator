// The company: internally consistent, and consistent with the cases

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ASSETS, DEPARTMENTS, KNOWN_EXTERNAL, PEOPLE, RUNBOOKS, SEGMENTS, SITES,
} from '../src/data/company/index.js';
import { COMPANY, SCENARIOS } from '../src/data/scenarios/index.js';
import { inCidr, lookupEntity, searchDirectory, segmentFor } from '../src/engine/directory.js';
import { instantiateScenario } from '../src/engine/scenarioVariants.js';

const users = new Set(PEOPLE.map((p) => p.user));
const ipv4 = (v) => /^\d+\.\d+\.\d+\.\d+$/.test(v);

test('every person has a real department, site and manager', () => {
  const depts = new Set(DEPARTMENTS.map((d) => d.id));
  const sites = new Set(SITES.map((s) => s.id));
  assert.equal(users.size, PEOPLE.length, 'usernames are unique');
  for (const p of PEOPLE) {
    assert.ok(depts.has(p.dept), `${p.user}: ${p.dept}`);
    assert.ok(sites.has(p.site), `${p.user}: ${p.site}`);
    if (p.manager) assert.ok(users.has(p.manager), `${p.user}: manager ${p.manager}`);
  }
  assert.equal(PEOPLE.filter((p) => !p.manager).length, 1, 'one person at the top');
});

test('every named person in the org chart and the cases is in the directory', () => {
  const names = new Set(PEOPLE.map((p) => p.name));
  for (const role of Object.values(COMPANY)) {
    if (role?.name && role.name !== 'You') assert.ok(names.has(role.name), role.name);
  }
  for (const s of SCENARIOS) {
    for (const a of s.actions) if (a.consequence) assert.ok(names.has(a.consequence.from), `${s.id}: ${a.consequence.from}`);
  }
  for (const d of DEPARTMENTS) assert.ok(names.has(d.head), `head of ${d.name}`);
});

test('assets: unique, in a real segment, used by real people', () => {
  assert.equal(new Set(ASSETS.map((a) => a.host.toLowerCase())).size, ASSETS.length);
  const ips = ASSETS.map((a) => a.ip).filter(ipv4);
  assert.equal(new Set(ips).size, ips.length, 'no two hosts share an address');
  for (const a of ASSETS) {
    if (ipv4(a.ip)) assert.ok(segmentFor(a.ip), `${a.host} ${a.ip} is in no segment`);
    if (a.user) assert.ok(users.has(a.user), `${a.host}: ${a.user}`);
    assert.ok([0, 1, 2, 3].includes(a.tier), a.host);
  }
});

test('addresses the cases give a host agree with the inventory', () => {
  const known = [['BUILD-AGENT-04', '10.20.31.18'], ['BKP-SRV-01', '10.20.30.12'], ['ci-runner-02', '10.20.33.12'],
    ['ci-runner-07', '10.20.33.41'], ['vulnscan-01', '10.20.9.14'], ['MKT-LT-19', '10.20.14.61'], ['jump-01', '10.20.4.11']];
  for (const [host, ip] of known) assert.equal(lookupEntity(ip).record.host, host);
});

test('no attacker address from any case sits in a range the bank owns or trusts', () => {
  for (const base of SCENARIOS) {
    for (const v of Object.values(base.variables || {})) {
      if (v.pool !== 'ipv4-external') continue;
      for (const e of KNOWN_EXTERNAL) {
        for (const r of e.range.split(',')) assert.ok(!inCidr(v.value, r.trim()), `${base.id}: ${v.value} is in ${e.owner}'s range`);
      }
      assert.equal(segmentFor(v.value), null);
    }
  }
});

test('every dealt host and user in every case resolves, and still describes the case\'s subject', () => {
  for (const base of SCENARIOS) {
    for (const seed of ['base', 'a', 'b', 'c', 'd']) {
      const s = seed === 'base' ? base : instantiateScenario(base, seed);
      for (const [key, v] of Object.entries(s.variables || {})) {
        if (!/^(hostname|human-username)/.test(base.variables[key].pool)) continue;
        const hit = lookupEntity(v.value, s);
        assert.ok(hit, `${s.id} (${seed}): ${v.value} not found`);
        const baseHit = lookupEntity(base.variables[key].value);
        if (baseHit) {
          // Same record, re-dealt
          assert.equal(hit.kind, baseHit.kind);
          assert.equal(hit.record.owner ?? hit.record.title, baseHit.record.owner ?? baseHit.record.title, `${s.id}: ${v.value}`);
        }
      }
    }
  }
});

test('a dealt username gets the dealt person\'s name, not the original\'s', () => {
  const base = SCENARIOS.find((s) => s.id === 'edr-quarantine-dual-use');
  const s = instantiateScenario(base, 'a');
  const dealt = s.variables.username.value;
  const hit = lookupEntity(dealt, s);
  assert.equal(hit.record.user, dealt);
  assert.equal(hit.record.name, PEOPLE.find((p) => p.user === dealt).name);
  assert.equal(hit.record.title, 'Systems Administrator');
});

test('lookups take the shapes an analyst pastes', () => {
  assert.equal(lookupEntity('khughes@coastaltrustbank.com').record.name, 'Kara Hughes');
  assert.equal(lookupEntity('FIN-WKSTN-22$').record.host, 'FIN-WKSTN-22');
  assert.equal(lookupEntity('\\\\fs-fin-01').record.host, 'FS-FIN-01');
  assert.equal(lookupEntity('10[.]20[.]9[.]14').record.host, 'vulnscan-01');
  assert.equal(lookupEntity('10.20.14.200').kind, 'segment');
  assert.equal(lookupEntity('194.36.108.20').kind, 'external');
  assert.equal(lookupEntity('8.8.8.8').kind, 'unknown-ip');
  assert.equal(lookupEntity('no-such-host'), null);
  assert.equal(lookupEntity(''), null);
});

test('the most specific segment wins', () => {
  assert.equal(segmentFor('10.20.9.14').cidr, '10.20.9.0/24');
  assert.equal(segmentFor('10.41.12.23').cidr, '10.40.0.0/14');
  assert.equal(segmentFor('8.8.8.8'), null);
  const cidrs = SEGMENTS.map((s) => s.cidr);
  assert.equal(new Set(cidrs).size, cidrs.length);
});

test('runbooks cover every case type, and name only real ones', () => {
  const ids = new Set(SCENARIOS.map((s) => s.id));
  const covered = new Set(RUNBOOKS.flatMap((r) => r.covers));
  for (const id of covered) assert.ok(ids.has(id), id);
  for (const id of ids) assert.ok(covered.has(id), `no runbook for ${id}`);
  for (const r of RUNBOOKS) assert.ok(r.tier1.length && r.tier2.length && r.mistakes.length, r.id);
});

test('directory search finds people and assets by any field', () => {
  const { people, assets } = searchDirectory('wire');
  assert.ok(people.some((p) => p.user === 'hstern'));
  assert.ok(assets.some((a) => a.host === 'WIRE-APP-01'));
  assert.equal(searchDirectory('').people.length, PEOPLE.length);
});
