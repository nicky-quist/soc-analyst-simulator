// Career path: what each SOC tier does for real, and where this console trains it

export const TIERS = [
  {
    rank: 'trainee',
    title: 'Trainee',
    real: 'Your first weeks on a SOC floor: shadowing, reading runbooks, closing easy alerts with someone checking your work.',
    skills: [
      { skill: 'Read an alert and its raw log', where: 'Alert queue: Overview' },
      { skill: 'Write a search instead of clicking one', where: 'Alert queue: Investigate' },
      { skill: 'Know the environment: who owns what, what is normal', where: 'Company' },
    ],
  },
  {
    rank: 'analyst',
    title: 'Tier 1 Analyst',
    real: 'Works the queue. Triage, enrichment, first containment, a clear ticket, and the right escalation. Most SOC jobs open here, often called L1, SOC Analyst I or Security Operations Analyst.',
    skills: [
      { skill: 'Triage: true positive, false positive or expected', where: 'Alert queue, Fast triage' },
      { skill: 'Enrich indicators and read what intel really says', where: 'Intel tab' },
      { skill: 'Contain without breaking things or destroying evidence', where: 'Respond tab' },
      { skill: 'Severity, ATT&CK mapping and the escalation call', where: 'Report tab' },
      { skill: 'Volume: many alerts, little time', where: 'Fast triage' },
      { skill: 'Parse a raw log you have never seen', where: 'Alert triage' },
    ],
  },
  {
    rank: 'senior',
    title: 'Senior Analyst — Tier 2 ready',
    real: 'The Tier 1 everyone asks. Consistent across every alert type, no blind spots, no escalation habit, and ready to take escalations instead of only sending them.',
    skills: [
      { skill: 'Every case type at 80%+', where: 'Your progress' },
      { skill: 'Write and tune the detection that caught it', where: 'Debrief: Detection lab' },
      { skill: 'Hand off cleanly: what you found, what is still open', where: 'Dashboard: Shift handoff' },
    ],
  },
  {
    rank: 'tier2',
    title: 'Tier 2 Analyst',
    real: 'Takes what Tier 1 escalates. Scopes the whole incident, rebuilds the timeline, finds the root cause, decides what IR needs, and feeds lessons back into detections. Often called L2, Incident Analyst or Senior SOC Analyst.',
    skills: [
      { skill: 'Scope: every account, host and object involved, and nothing else', where: 'Tier 2 desk: Scope tab' },
      { skill: 'Timeline: put the attack in order from the evidence', where: 'Tier 2 desk: Timeline tab' },
      { skill: 'Find what survives Tier 1\'s fix (persistence, second keys, rules)', where: 'Tier 2 desk' },
      { skill: 'Decide IR, Legal and Privacy involvement', where: 'Tier 2 desk: Report' },
    ],
  },
];

// Off the console: what gets you hired
export const REAL_WORLD = [
  {
    area: 'Certifications',
    items: [
      'CompTIA Security+: the HR filter for most Tier 1 roles, and required for many government ones',
      'CompTIA CySA+ or Blue Team Level 1 (BTL1): hands-on analyst work, a good second step',
      'Splunk Core Certified User, or Microsoft SC-200 if the SOC runs Sentinel and Defender',
      'For Tier 2: GIAC GCIH or GCIA once an employer will pay for it',
    ],
  },
  {
    area: 'Hands-on practice',
    items: [
      'A home lab: a Windows VM and a Linux VM sending logs to a free Splunk or Elastic instance',
      'Free blue-team labs and capture-the-flag events with log and packet investigation',
      'Write detections for what you see in your lab, then try to make them fire and not fire',
    ],
  },
  {
    area: 'In the interview',
    items: [
      'Walk through one alert end to end: what you searched, what you found, what you did, who you told',
      'Explain a false positive you closed, and how you proved it',
      'Know the difference between containment, eradication and recovery, and why evidence comes first',
    ],
  },
];
