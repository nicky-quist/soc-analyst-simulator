// Tier 2 incident helpers

import { INCIDENTS } from '../data/incidents/index.js';
import { hashString, mulberry32 } from './random.js';

export const incidentById = Object.fromEntries(INCIDENTS.map((s) => [s.id, s]));
export const isTier2 = (scenario) => scenario?.tier === 2;

// The order the timeline cards start in: shuffled, stable per incident, never already right
export function initialTimelineOrder(scenario) {
  const ids = (scenario.timeline?.events || []).map((e) => e.id);
  const rand = mulberry32(hashString(`timeline:${scenario.id}`));
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const truth = scenario.truth?.timeline || ids;
  if (order.length > 1 && order.every((id, i) => id === truth[i])) order.push(order.shift());
  return order;
}

// What the player has put in order so far
export const timelineOrderOf = (scenario, caseFile) => caseFile?.timelineOrder || initialTimelineOrder(scenario);

// Pick-ups this shift, cleaned of anything that no longer exists
export function validEscalations(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((e) => e && incidentById[e.id] && !seen.has(e.id) && seen.add(e.id))
    .map((e) => ({ id: e.id, preview: !!e.preview }));
}
