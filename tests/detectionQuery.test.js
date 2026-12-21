// Detection rule language

import test from 'node:test';
import assert from 'node:assert/strict';

import { parseRule, ruleMatches, runRule } from '../src/engine/detectionQuery.js';

const EVENTS = [
  { index: 'edr', _time: '11:42:07', process: 'powershell.exe', detail: '-NoProfile -EncodedCommand JABj', user: 'khughes' },
  { index: 'edr', _time: '09:15:02', process: 'powershell.exe', detail: '-File C:\\CCM\\Inventory.ps1', user: 'svc-sccm' },
  { index: 'edr', _time: '10:30:19', process: 'WINWORD.EXE', detail: 'Opened Q3_budget.docx', user: 'khughes' },
  { index: 'dlp', _time: 'Aug 20 23:47', records: '4,812', destination: 'USB (new serial)', ticket: 'none' },
  { index: 'dlp', _time: 'Aug 06 14:12', records: '38', destination: 'approved network share', ticket: 'REQ-8821' },
  { index: 'auth', _time: '02:14:19', source: '185.220.101.45 (external)', result: 'Accepted — password' },
];
const ids = (rule) => runRule(rule, EVENTS).matches.map((e) => EVENTS.indexOf(e));

test('field=value is exact and case-insensitive, and * is a wildcard', () => {
  assert.deepEqual(ids('process=POWERSHELL.EXE'), [0, 1]);
  assert.deepEqual(ids('process=powershell'), [], 'no partial match without a wildcard');
  assert.deepEqual(ids('detail=*-encodedcommand*'), [0]);
  assert.deepEqual(ids('destination=usb*'), [3]);
});

test('index= narrows to one data source, and every condition must hold', () => {
  assert.deepEqual(ids('index=edr user=khughes'), [0, 2]);
  assert.deepEqual(ids('index=dlp user=khughes'), []);
  assert.deepEqual(ids('index=edr process=powershell.exe user=khughes'), [0]);
});

test('!=, NOT and IN behave the way a SIEM user expects', () => {
  assert.deepEqual(ids('index=edr user!=svc-sccm'), [0, 2]);
  assert.deepEqual(ids('index=edr NOT process=winword.exe'), [0, 1]);
  assert.deepEqual(ids('index=edr process IN (winword.exe, cmd.exe)'), [2]);
  // != needs the field to exist
  assert.deepEqual(ids('user!=nobody'), [0, 1, 2]);
});

test('numbers compare by value, even with commas or units in the field', () => {
  assert.deepEqual(ids('index=dlp records>1000'), [3]);
  assert.deepEqual(ids('index=dlp records<=38'), [4]);
  assert.deepEqual(ids('index=dlp records>=4812'), [3]);
});

test('bare terms search every field, and quoted values keep their spaces', () => {
  assert.deepEqual(ids('khughes'), [0, 2]);
  assert.deepEqual(ids('index=auth result="Accepted*"'), [5]);
  assert.deepEqual(ids('index=auth source!="*jump host*"'), [5]);
  assert.deepEqual(ids('"approved network share"'), [4]);
});

test('source= is an ordinary field, not another name for the index', () => {
  assert.deepEqual(ids('source=*external*'), [5]);
});

test('a rule that would match everything, or uses unsupported syntax, explains itself', () => {
  assert.match(parseRule('').error, /Empty rule/);
  assert.match(parseRule('index=edr').error, /matches every event/);
  assert.match(parseRule('index=edr | stats count').error, /Pipes/);
  assert.match(parseRule('process=a OR process=b').error, /IN \(a, b\)/);
  assert.match(parseRule('index=dlp records>lots').error, /needs a number/);
  assert.match(parseRule('index=edr NOT').error, /NOT needs/);
  assert.equal(runRule('index=edr', EVENTS).status, 'error');
});

test('defanged values are refanged before matching', () => {
  const event = { index: 'proxy', url: 'http://198.51.100.77/svc.ps1' };
  assert.ok(ruleMatches(parseRule('url=*198.51.100[.]77*'), event));
});
