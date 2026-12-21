// Tier 2 incident: an advisor's mailbox taken over, and a client wire sent on its say-so

export default {
  id: 'advisor-mailbox-wire',
  tier: 2,
  difficulty: 3,
  queueLabel: 'Tier 2 — Advisor mailbox compromise, possible client wire fraud (emarsh)',
  source: 'Escalated from Tier 1 (Ada Okoro)',
  handoff: {
    from: 'Ada Okoro',
    role: 'Tier 1 Analyst (nights)',
    note: 'emarsh reported a "shared document" email he opened Tuesday and typed his password into. I reset his password and revoked his sessions at 10:05 and was going to close it as contained, but Wealth Operations just asked whether a wire instruction they got from his mailbox on Saturday was real. Handing it to you to scope.',
    done: ['Password reset', 'Sessions revoked'],
  },
  alert: {
    ref: 'INC-2026-0831-0412',
    rule: 'Escalation: user-reported phishing with confirmed credential entry',
    ruleId: 'T2-ESC',
    reportedSeverity: 'HIGH',
    detectedAt: '2026-08-31 10:40:00 UTC',
    slaMinutes: 60,
    entities: [
      { label: 'User', value: 'emarsh@coastaltrustbank.com (Financial Advisor, Wealth Management)' },
      { label: 'Reported', value: 'Phishing email, Tue Aug 27; password entered' },
      { label: 'Question', value: 'Wire instruction from his mailbox, Sat Aug 30' },
    ],
  },
  rawLog:
`INC-2026-0831-0412  escalated_by=aokoro  from=ALT-2026-0831-0207
user=emarsh  reported=2026-08-27  credential_entered=yes
tier1_actions=password_reset(10:05), revoke_sessions(10:05)
open_question="wire instruction WM-OPS 2026-08-30 attributed to emarsh"`,
  datasets: [
    { index: 'email', label: 'Exchange Online message trace', retention: '30d' },
    { index: 'signin', label: 'Entra ID sign-in logs', retention: '30d' },
    { index: 'audit', label: 'M365 unified audit log', retention: '90d' },
    { index: 'wire', label: 'Wire system transaction log', retention: '7y' },
    { index: 'edr', label: 'CrowdStrike process telemetry', retention: '90d' },
  ],
  searches: [
    {
      id: 'i1-email-phish',
      label: 'the phishing campaign by sender domain',
      match: { index: 'email', terms: ['docs-share-notice.net'] },
      needsWindow: 10080,
      columns: ['_time', 'recipient', 'subject', 'action'],
      events: [
        { _time: 'Aug 27 08:12', recipient: 'emarsh', subject: 'Shared: Q3 portfolio review', action: 'delivered, link clicked 08:14' },
        { _time: 'Aug 27 08:12', recipient: 'jbaptiste', subject: 'Shared: Q3 portfolio review', action: 'delivered, link clicked 08:31' },
        { _time: 'Aug 27 08:12', recipient: 'mgreer', subject: 'Shared: Q3 portfolio review', action: 'delivered, not opened' },
        { _time: 'Aug 27 08:12', recipient: '4 other advisors', subject: 'Shared: Q3 portfolio review', action: 'delivered, not opened' },
      ],
      note: 'Seven advisors got it and two clicked. A click is not a compromise on its own: what matters is who then signed in from the phishing infrastructure.',
    },
    {
      id: 'i1-signin-user',
      label: 'sign-ins for emarsh',
      match: { index: 'signin', terms: ['emarsh'] },
      needsWindow: 10080,
      columns: ['_time', 'ip', 'location', 'mfa', 'result'],
      events: [
        { _time: 'Aug 27 08:15', ip: '45.141.215.88', location: 'Amsterdam, NL (hosting)', mfa: 'satisfied — token from the proxy page', result: 'success' },
        { _time: 'Aug 27 08:19', ip: '45.141.215.88', location: 'Amsterdam, NL (hosting)', mfa: 'satisfied', result: 'success (security info page)' },
        { _time: 'Aug 28–30', ip: '45.141.215.88', location: 'Amsterdam, NL (hosting)', mfa: 'satisfied (new authenticator)', result: '23 successful sign-ins' },
        { _time: 'Aug 31 10:05', ip: '—', location: '—', mfa: '—', result: 'password reset and sessions revoked by aokoro' },
        { _time: 'Aug 31 10:22', ip: '45.141.215.88', location: 'Amsterdam, NL (hosting)', mfa: '—', result: 'failure — wrong password' },
      ],
      note: 'The attacker signed in a minute after the click, came back for four days, and is still trying. The reset worked on the password. Whatever they set up inside the mailbox while they were there is a different question.',
    },
    {
      id: 'i1-signin-ip',
      label: 'every account that signed in from 45.141.215.88',
      match: { index: 'signin', terms: ['45.141.215.88'] },
      needsWindow: 10080,
      columns: ['_time', 'account', 'result'],
      events: [
        { _time: 'Aug 27 08:15 → Aug 31', account: 'emarsh', result: '25 successes, 1 failure' },
      ],
      note: 'Only one account. jbaptiste clicked too, but nothing signed in as jbaptiste from here; his own sign-ins that day are from the usual VPN address. Scope is one mailbox, not two.',
    },
    {
      id: 'i1-audit-user',
      label: 'mailbox and account changes for emarsh',
      match: { index: 'audit', terms: ['emarsh'] },
      needsWindow: 10080,
      columns: ['_time', 'actor', 'operation', 'detail'],
      events: [
        { _time: 'Aug 27 08:19', actor: 'emarsh (45.141.215.88)', operation: 'User registered security info', detail: 'Authenticator app "iPhone" added as a second MFA method' },
        { _time: 'Aug 27 08:22', actor: 'emarsh (45.141.215.88)', operation: 'New-InboxRule', detail: 'Name ".", moves mail containing "wire", "transfer" or "Hollis" to RSS Feeds, marks read' },
        { _time: 'Aug 27 08:24', actor: 'emarsh (45.141.215.88)', operation: 'Set-Mailbox', detail: 'ForwardingSmtpAddress = archive.emarsh@mailbox-relay.example, keep a copy' },
        { _time: 'Aug 30 14:02', actor: 'emarsh (45.141.215.88)', operation: 'Send', detail: 'To wealth.operations: "Hollis Family Trust: please wire $480,000 to the new escrow account, client confirmed by phone"' },
        { _time: 'Aug 30 14:09', actor: 'emarsh (45.141.215.88)', operation: 'Send', detail: 'To the Hollis client contact: "the transfer you asked about is delayed until Tuesday"' },
      ],
      note: 'Three things survive a password reset: the authenticator they registered, the inbox rule that hides replies about the wire, and the forwarding that copies every new message to them. As of now all three are still live.',
    },
    {
      id: 'i1-wire',
      label: 'wires for the Hollis Family Trust',
      match: { index: 'wire', terms: ['hollis'] },
      needsWindow: 10080,
      columns: ['_time', 'wire', 'amount', 'beneficiary', 'verification'],
      events: [
        { _time: 'Aug 30 15:40', wire: 'WIR-88412', amount: '$480,000.00', beneficiary: 'Meridian Escrow Services LLC (new beneficiary, out of state)', verification: 'Callback to 704-555-0182, the number in the email signature' },
        { _time: 'Aug 12 11:05', wire: 'WIR-86120', amount: '$25,000.00', beneficiary: 'Hollis Family Trust (own account at another bank)', verification: 'Callback to the client number on file' },
      ],
      note: 'The callback went to a number the attacker supplied, so it verified nothing. The wire left yesterday afternoon. Recalls are time-sensitive: every hour makes it less likely the money is still at the receiving bank.',
    },
    {
      id: 'i1-edr-host',
      label: 'endpoint activity for emarsh',
      match: { index: 'edr', terms: ['emarsh'] },
      needsWindow: 10080,
      columns: ['_time', 'host', 'process', 'detail'],
      events: [
        { _time: 'Aug 27 08:14', host: 'WM-LT-22', process: 'msedge.exe', detail: 'Visited docs-share-notice.net/s/q3-review (sign-in page)' },
        { _time: 'Aug 27 → Aug 31', host: 'WM-LT-22', process: '—', detail: 'No new processes, persistence or downloads after the visit' },
      ],
      note: 'The laptop just showed the page. This was a cloud-side theft of a session, so wiping the laptop would fix nothing.',
    },
  ],
  intel: {
    'docs-share-notice.net': {
      verdict: 'malicious',
      summary: 'Adversary-in-the-middle phishing kit imitating a Microsoft 365 document share; relays the real sign-in and steals the session token.',
      firstSeen: '2026-08-25',
      sources: ['Commercial threat feed', 'Financial-sector ISAC alert'],
      context: 'The ISAC alert describes the same kit going after wealth advisors at regional banks, followed by fraudulent wire instructions within a week.',
    },
    '45.141.215.88': {
      verdict: 'malicious',
      summary: 'Hosting-provider address used as the relay for an adversary-in-the-middle phishing kit.',
      firstSeen: '2026-08-24',
      sources: ['Commercial threat feed'],
      context: 'Seen signing in to Microsoft 365 tenants with stolen session tokens.',
    },
  },
  actions: [
    {
      id: 'recall-wire',
      label: 'Call Payments Operations to start a recall of WIR-88412 with the receiving bank',
      verdict: 'required',
      result: 'Owen Barrett starts the recall at 10:58 and the receiving bank freezes $412,000 still in the account. The rest is gone.',
    },
    {
      id: 'remove-mailbox-persistence',
      label: 'Remove the inbox rule and the external forwarding on emarsh\'s mailbox',
      verdict: 'required',
      result: 'Rule and forwarding removed and logged. New mail stops leaving the bank and the client\'s replies stop being hidden.',
    },
    {
      id: 'remove-mfa-method',
      label: 'Delete the authenticator registered on Aug 27 and require emarsh to re-register in person',
      verdict: 'required',
      result: 'The attacker\'s authenticator is gone. With the new password and only his own phone registered, the stolen access is fully closed.',
    },
    {
      id: 'purge-campaign',
      label: 'Purge the phishing email from all seven mailboxes and block the sender domain',
      verdict: 'required',
      result: 'Messages purged, domain blocked. The five advisors who never opened it never will.',
    },
    {
      id: 'close-as-contained',
      label: 'Close the incident: the password was reset and sessions revoked',
      verdict: 'harmful',
      result: 'Closed. The forwarding keeps copying every new message to the attacker, including the bank\'s own questions about the wire.',
      consequence: {
        from: 'Marcus Bell',
        role: 'IR Lead',
        tone: 'concerned',
        message: 'A password reset closes the door they came in through. It does nothing about the rule, the forwarding and the extra authenticator they left inside, and it certainly does not bring back $480,000.',
      },
    },
    {
      id: 'reply-to-client-from-mailbox',
      label: 'Email the Hollis client contact from emarsh\'s mailbox to warn them',
      verdict: 'harmful',
      result: 'The warning goes out, and a copy goes straight to the attacker through the forwarding. They now know the bank is onto them.',
      consequence: {
        from: 'Owen Barrett',
        role: 'Payments Operations Manager',
        tone: 'concerned',
        message: 'That mailbox is still being forwarded. We call the client on the number in our records, from a line the attacker can\'t see.',
      },
    },
    {
      id: 'wipe-laptop',
      label: 'Reimage emarsh\'s laptop WM-LT-22',
      verdict: 'unnecessary',
      result: 'The laptop is reimaged. Nothing was ever on it; he loses a day of work.',
    },
    {
      id: 'notify-privacy',
      label: 'Tell Privacy Counsel that client mail was forwarded outside the bank for four days',
      verdict: 'acceptable',
      result: 'Renata Kowalski opens an assessment of what client information was in the forwarded mail.',
    },
  ],
  scope: {
    prompt: 'Which accounts, objects and parties does the evidence show the attacker touched?',
    candidates: [
      { id: 'acct-emarsh', label: 'emarsh (mailbox and account)', kind: 'Accounts' },
      { id: 'acct-jbaptiste', label: 'jbaptiste (clicked the link)', kind: 'Accounts' },
      { id: 'acct-mgreer', label: 'mgreer (received the email)', kind: 'Accounts' },
      { id: 'host-wm-lt-22', label: 'WM-LT-22 (emarsh\'s laptop)', kind: 'Hosts' },
      { id: 'obj-inbox-rule', label: 'Inbox rule "." on emarsh\'s mailbox', kind: 'Persistence' },
      { id: 'obj-forwarding', label: 'Forwarding to archive.emarsh@mailbox-relay.example', kind: 'Persistence' },
      { id: 'obj-authenticator', label: 'Authenticator "iPhone" registered Aug 27', kind: 'Persistence' },
      { id: 'money-wire', label: 'WIR-88412, $480,000', kind: 'Money and parties' },
      { id: 'money-old-wire', label: 'WIR-86120, $25,000', kind: 'Money and parties' },
      { id: 'party-hollis', label: 'Hollis Family Trust (client)', kind: 'Money and parties' },
    ],
  },
  timeline: {
    prompt: 'Put what happened in order, from the first event to the last. The searches have the times.',
    events: [
      { id: 'tl-phish', text: 'The phishing email lands in seven advisors\' inboxes' },
      { id: 'tl-signin', text: 'The attacker signs in as emarsh from 45.141.215.88' },
      { id: 'tl-mfa', text: 'A second authenticator is registered on emarsh\'s account' },
      { id: 'tl-rule', text: 'Mail about wires is hidden and everything is forwarded outside the bank' },
      { id: 'tl-instruction', text: 'A wire instruction "from emarsh" reaches Wealth Operations' },
      { id: 'tl-wire', text: 'WIR-88412 is released after a callback to the number in the email' },
      { id: 'tl-reset', text: 'Tier 1 resets the password and revokes sessions' },
    ],
  },
  truth: {
    classification: 'true_positive',
    severity: 'CRITICAL',
    mitreTechnique: 'T1657',
    mitreTactic: 'Impact',
    escalation: 'escalate_ir',
    responseTargetMinutes: 45,
    requiredSearches: ['i1-signin-user', 'i1-signin-ip', 'i1-audit-user', 'i1-wire'],
    requiredIntel: ['45.141.215.88'],
    requiredActions: ['recall-wire', 'remove-mailbox-persistence', 'remove-mfa-method', 'purge-campaign'],
    scope: ['acct-emarsh', 'obj-inbox-rule', 'obj-forwarding', 'obj-authenticator', 'money-wire', 'party-hollis'],
    timeline: ['tl-phish', 'tl-signin', 'tl-mfa', 'tl-rule', 'tl-instruction', 'tl-wire', 'tl-reset'],
    requiredReportPoints: [
      {
        point: 'names what survived the password reset: the inbox rule, the forwarding and the extra authenticator',
        any: ['forwarding', 'forward*', 'inbox rule', 'authenticator', 'mfa method', 'persistence'],
      },
      {
        point: 'states the loss: WIR-88412 for $480,000, released on a callback to the attacker\'s number, and that a recall was started',
        any: ['480', 'wir-88412', 'recall*', 'wire'],
      },
      {
        point: 'scopes it to one compromised account, and says why jbaptiste is not in scope',
        any: ['jbaptiste', 'one account', 'only emarsh', 'single account', 'no sign-in', 'did not sign in'],
      },
      {
        point: 'flags that client mail left the bank for four days, for Privacy',
        any: ['privacy', 'client data', 'client information', 'forwarded mail', 'notif*'],
      },
      {
        point: 'does not call the incident contained by the reset',
        none: ['contained by the reset', 'reset contained', 'already contained', 'fully contained'],
      },
    ],
  },
  walkthrough: [
    'Tier 1 did the textbook part. Your job is the part after: what did the attacker do while they were in, and is any of it still there?',
    '`index=signin emarsh` over 7 days shows the attacker signing in a minute after the click and coming back for four days. `index=signin 45.141.215.88` shows it was only his account, even though jbaptiste clicked too.',
    '`index=audit emarsh` is the heart of it: a new authenticator, a rule hiding anything about wires, and forwarding to an outside address, all set up within ten minutes of the first sign-in, then the fake instruction on Saturday.',
    '`index=wire hollis` shows $480,000 left on a callback to the attacker\'s own number. Calling Payments Operations for a recall comes first: that money is moving.',
    'Then remove the three things that survive a reset, purge the campaign, and hand it to IR: real money is gone and client mail left the bank, which brings in Privacy and possibly a regulator.',
  ],
  debrief:
`The Tier 1 handling was right as far as it went, and that is exactly why this is a Tier 2 case. A password reset and a session revoke close the way in. They do nothing about what the attacker built while inside: an extra authenticator, an inbox rule that hides the client's replies, and forwarding that copies every new message out. Business email compromise is rarely about the first sign-in; it is about the days of quiet reading that come after, until the attacker knows enough to ask for money in the right voice.

Scoping is what separates the two clicks. jbaptiste and emarsh both clicked, but only emarsh's account signed in from the attacker's relay, so only one mailbox is compromised. The timeline then tells the story the bank will have to tell regulators and the client: four days of access, one fraudulent instruction, one wire verified by calling a number the attacker supplied. The recall is the most time-critical action in the whole case, which is why it comes before cleaning up the mailbox.`,
};
