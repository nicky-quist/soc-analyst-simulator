// Detection rules over a case's events
// field=value (exact, * wildcards), field!=value, field>n, field IN (a, b), NOT, bare terms.

import { refang } from './query.js';

const INDEX_KEYS = new Set(['index']);
const NUMERIC_OPS = ['>=', '<=', '>', '<'];

function lower(value) {
  return String(value ?? '').toLowerCase();
}

function unquote(value) {
  const v = String(value).trim();
  return v.length >= 2 && v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1) : v;
}

// Glob with * only
function globToRegex(pattern) {
  const escaped = pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
  return new RegExp(`^${escaped}$`, 's');
}

function valueMatches(actual, pattern) {
  const a = lower(actual);
  const p = lower(pattern);
  return p.includes('*') ? globToRegex(p).test(a) : a === p;
}

function termMatches(event, term) {
  const t = lower(term);
  return Object.entries(event).some(([key, value]) => {
    if (key === 'index' || key.startsWith('_') && key !== '_time') return false;
    const v = lower(value);
    return t.includes('*') ? globToRegex(`*${t}*`).test(v) : v.includes(t);
  });
}

// "41 MB", "4,812", "118 MB" -> numbers
function toNumber(value) {
  const m = String(value ?? '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
}

function tokenize(input) {
  // Keep "quoted phrases" and IN (...) lists together
  return String(input).match(/\(\s*[^)]*\)|(?:[^\s"()]+|"[^"]*")+/g) || [];
}

const IDENT = /^[a-zA-Z_][\w.]*$/;

export function parseRule(input) {
  const raw = refang(String(input ?? '')).trim();
  if (!raw) return { error: 'Empty rule. Start with an index, like index=edr, then add what makes this activity stand out.' };
  if (raw.includes('|')) return { error: 'Pipes are not supported here. Filter with field=value, field>n, field IN (a, b) and NOT.' };

  const tokens = tokenize(raw);
  const clauses = [];
  let index = null;
  let negateNext = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const upper = token.toUpperCase();
    if (upper === 'AND') continue;
    if (upper === 'OR') return { error: 'OR is not supported. To allow several values for one field, use field IN (a, b).' };
    if (upper === 'NOT') { negateNext = true; continue; }

    // field IN (a, b)
    if (tokens[i + 1]?.toUpperCase() === 'IN' && tokens[i + 2]?.startsWith('(')) {
      if (!IDENT.test(token)) return { error: `"${token}" is not a field name.` };
      const values = tokens[i + 2].slice(1, -1).split(',').map((v) => unquote(v)).filter(Boolean);
      if (!values.length) return { error: `${token} IN () needs at least one value.` };
      clauses.push({ field: lower(token), op: 'in', values, negate: negateNext });
      negateNext = false;
      i += 2;
      continue;
    }

    const numeric = NUMERIC_OPS.find((op) => {
      const at = token.indexOf(op);
      return at > 0 && IDENT.test(token.slice(0, at));
    });
    const ne = token.match(/^([a-zA-Z_][\w.]*)!=(.*)$/);
    const eq = token.match(/^([a-zA-Z_][\w.]*)=(.*)$/);

    if (ne) {
      clauses.push({ field: lower(ne[1]), op: 'ne', value: unquote(ne[2]), negate: negateNext });
    } else if (eq && !numeric) {
      const field = lower(eq[1]);
      const value = unquote(eq[2]);
      if (INDEX_KEYS.has(field)) index = lower(value);
      else clauses.push({ field, op: 'eq', value, negate: negateNext });
    } else if (numeric) {
      const at = token.indexOf(numeric);
      const n = Number(token.slice(at + numeric.length).replace(/,/g, ''));
      if (!Number.isFinite(n)) return { error: `"${token}" needs a number after ${numeric}.` };
      clauses.push({ field: lower(token.slice(0, at)), op: numeric, value: n, negate: negateNext });
    } else {
      clauses.push({ op: 'term', value: unquote(token), negate: negateNext });
    }
    negateNext = false;
  }

  if (negateNext) return { error: 'NOT needs something after it.' };
  if (!clauses.length) {
    return { error: index ? `index=${index} alone matches every event in it. Add what makes this activity stand out.` : 'Add at least one condition.' };
  }
  return { raw, index, clauses };
}

function clauseMatches(event, clause) {
  if (clause.op === 'term') return termMatches(event, clause.value);
  if (!Object.prototype.hasOwnProperty.call(event, clause.field)) return false;
  const actual = event[clause.field];
  switch (clause.op) {
    case 'eq': return valueMatches(actual, clause.value);
    case 'ne': return !valueMatches(actual, clause.value);
    case 'in': return clause.values.some((v) => valueMatches(actual, v));
    default: {
      const n = toNumber(actual);
      if (n === null) return false;
      if (clause.op === '>') return n > clause.value;
      if (clause.op === '>=') return n >= clause.value;
      if (clause.op === '<') return n < clause.value;
      return n <= clause.value;
    }
  }
}

export function ruleMatches(parsed, event) {
  if (parsed.index && lower(event.index) !== parsed.index) return false;
  return parsed.clauses.every((c) => (c.negate ? !clauseMatches(event, c) : clauseMatches(event, c)));
}

export function runRule(input, events) {
  const parsed = typeof input === 'string' ? parseRule(input) : input;
  if (parsed.error) return { status: 'error', message: parsed.error, matches: [] };
  return { status: 'ok', parsed, matches: events.filter((e) => ruleMatches(parsed, e)) };
}
