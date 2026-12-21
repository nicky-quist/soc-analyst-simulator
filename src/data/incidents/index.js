// Tier 2 incidents: escalations from Tier 1, scoped and rebuilt by you

import adminCredLateral from './admin-cred-lateral.js';
import advisorMailboxWire from './advisor-mailbox-wire.js';
import hrResumeExfil from './hr-resume-exfil.js';
import snapshotShare from './snapshot-share.js';
import sprayInternalPhish from './spray-internal-phish.js';
import tellerBeacon from './teller-beacon.js';

// Roughly easiest first, so the desk reads as a ladder
export const INCIDENTS = [sprayInternalPhish, tellerBeacon, advisorMailboxWire, hrResumeExfil, adminCredLateral, snapshotShare];

// Escalation choices read differently once you are the Tier 2
export const TIER2_ESCALATION_OPTIONS = [
  { value: 'close_no_escalation', label: 'Resolve at Tier 2 — no IR needed' },
  { value: 'close_false_positive', label: 'Close — False Positive' },
  { value: 'escalate_ir', label: 'Hand to Incident Response' },
];
