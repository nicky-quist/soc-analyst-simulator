// Tier 2 incident: a résumé that wasn't, and the employee files it went after

export default {
  id: 'hr-resume-exfil',
  tier: 2,
  difficulty: 3,
  queueLabel: 'Tier 2 — Large upload from HR-WKSTN-09 after a suspicious attachment (bhaas)',
  source: 'Escalated from Tier 1 (Ben Nguyen)',
  handoff: {
    from: 'Ben Nguyen',
    role: 'Tier 1 Analyst (days)',
    note: 'EDR flagged a 7-Zip archive and a big upload to a file-sharing site from HR-WKSTN-09 this morning. The user, bhaas, opened a job applicant\'s résumé yesterday. I haven\'t touched the host. It could be her sending files home, or it could be something on the box. Over to you.',
    done: ['Nothing contained yet'],
  },
  alert: {
    ref: 'INC-2026-0902-0118',
    rule: 'Escalation: archive creation followed by large upload to file-sharing service',
    ruleId: 'T2-ESC',
    reportedSeverity: 'HIGH',
    detectedAt: '2026-09-02 09:47:00 UTC',
    slaMinutes: 60,
    entities: [
      { label: 'Host', value: 'HR-WKSTN-09 (10.20.15.9)' },
      { label: 'User', value: 'bhaas (HR Business Partner)' },
      { label: 'Upload', value: '3.1 GB to files.sendvault.example' },
    ],
  },
  rawLog:
`INC-2026-0902-0118  escalated_by=bnguyen  from=ALT-2026-0902-0093
host=HR-WKSTN-09 user=bhaas
edr: 7z.exe a C:\\Users\\Public\\p.7z \\\\FS-HR-01\\employees\\*  (09:21)
proxy: POST files.sendvault.example 3.1 GB (09:24–09:44)`,
  datasets: [
    { index: 'email', label: 'Exchange Online message trace', retention: '30d' },
    { index: 'edr', label: 'CrowdStrike process telemetry', retention: '90d' },
    { index: 'proxy', label: 'Web proxy logs', retention: '90d' },
    { index: 'fileaudit', label: 'File server access audit', retention: '180d' },
    { index: 'auth', label: 'Windows logon events (domain controllers)', retention: '90d' },
  ],
  searches: [
    {
      id: 'i2-email',
      label: 'the applicant email',
      match: { index: 'email', terms: ['resume'] },
      needsWindow: 4320,
      columns: ['_time', 'recipient', 'attachment', 'action'],
      events: [
        { _time: 'Sep 01 15:02', recipient: 'bhaas', attachment: 'Resume_Taylor_Morgan.iso (2.4 MB)', action: 'delivered (ISO not on the blocked list)' },
        { _time: 'Sep 01 15:02', recipient: 'HR careers mailbox', attachment: 'Resume_Taylor_Morgan.iso (2.4 MB)', action: 'delivered, not opened' },
        { _time: 'Sep 01 15:03', recipient: 'nflores', attachment: 'Resume_Taylor_Morgan.iso (2.4 MB)', action: 'quarantined by the attachment sandbox (second copy, verdict came back in time)' },
      ],
      note: 'A disk image sent as a résumé. Three copies: one opened, one sitting unopened in a shared mailbox, one caught. The unopened one is still a loaded gun.',
    },
    {
      id: 'i2-edr-host',
      label: 'process activity on HR-WKSTN-09',
      match: { index: 'edr', terms: ['hr-wkstn-09'] },
      needsWindow: 4320,
      columns: ['_time', 'user', 'process', 'detail'],
      events: [
        { _time: 'Sep 01 15:11', user: 'bhaas', process: 'explorer.exe', detail: 'Mounted Resume_Taylor_Morgan.iso as drive E:, opened Resume.lnk' },
        { _time: 'Sep 01 15:11', user: 'bhaas', process: 'OneDriveUpdater.exe (from E:)', detail: 'Signed binary loaded an unsigned DLL from the same folder; copied itself to %APPDATA%' },
        { _time: 'Sep 01 15:12', user: 'bhaas', process: 'OneDriveUpdater.exe', detail: 'Run key added under HKCU so it starts at logon' },
        { _time: 'Sep 01 15:12', user: 'bhaas', process: 'OneDriveUpdater.exe', detail: 'Outbound HTTPS to cdn-update-check.example every 60 seconds' },
        { _time: 'Sep 02 08:52', user: 'bhaas', process: 'cmd.exe (parent OneDriveUpdater.exe)', detail: 'whoami /groups, net group "HR-FileShare-RW" /domain, net view \\\\FS-HR-01' },
        { _time: 'Sep 02 09:21', user: 'bhaas', process: '7z.exe (parent OneDriveUpdater.exe)', detail: 'Archived \\\\FS-HR-01\\employees\\* into C:\\Users\\Public\\p.7z, password-protected' },
        { _time: 'Sep 02 09:24', user: 'bhaas', process: 'curl.exe (parent OneDriveUpdater.exe)', detail: 'Uploaded p.7z to files.sendvault.example' },
      ],
      note: 'Every step after the shortcut runs under the fake updater, not under a person. bhaas did not send anything home; something running as bhaas did, overnight, while she was logged in.',
    },
    {
      id: 'i2-fileaudit',
      label: 'file server access from HR-WKSTN-09',
      match: { index: 'fileaudit', terms: ['hr-wkstn-09'] },
      needsWindow: 4320,
      columns: ['_time', 'server', 'share', 'detail'],
      events: [
        { _time: 'Sep 02 09:14–09:21', server: 'FS-HR-01', share: 'employees', detail: '4,106 files read in 7 minutes (her usual day: about 30)' },
        { _time: 'Sep 02 09:14–09:21', server: 'FS-HR-01', share: 'employees', detail: 'Folders: payroll, benefits, I-9, background-checks' },
        { _time: 'Sep 01 10:30', server: 'FS-HR-01', share: 'employees', detail: '22 files read (normal work, before the attachment)' },
      ],
      note: 'The archive is the employee file share: payroll, benefits, I-9s and background checks. That is SSNs and bank details for staff, which makes this a breach of employee data.',
    },
    {
      id: 'i2-proxy-dest',
      label: 'traffic to the upload and beacon domains',
      match: { index: 'proxy', terms: ['hr-wkstn-09'] },
      needsWindow: 4320,
      columns: ['_time', 'host', 'destination', 'bytes'],
      events: [
        { _time: 'Sep 01 15:12 →', host: 'HR-WKSTN-09', destination: 'cdn-update-check.example', bytes: 'small, every 60s (ongoing)' },
        { _time: 'Sep 02 09:24–09:44', host: 'HR-WKSTN-09', destination: 'files.sendvault.example', bytes: '3.1 GB out' },
      ],
      note: 'The beacon is still running. The upload finished: 3.1 GB left the bank at 09:44.',
    },
    {
      id: 'i2-auth-user',
      label: 'logons by bhaas',
      match: { index: 'auth', terms: ['bhaas'] },
      needsWindow: 4320,
      columns: ['_time', 'source', 'target', 'result'],
      events: [
        { _time: 'Sep 02 09:14', source: 'HR-WKSTN-09', target: 'FS-HR-01', result: 'success (network logon, her normal share access)' },
        { _time: 'Sep 02 09:31', source: 'HR-WKSTN-09', target: 'HR-APP-01 (payroll)', result: 'failure — not authorized for remote logon' },
        { _time: 'Sep 02 09:32', source: 'HR-WKSTN-09', target: 'HR-APP-01 (payroll)', result: 'failure — not authorized for remote logon' },
      ],
      note: 'They tried to move to the payroll server and could not: bhaas has no rights there. Attempted, failed, nothing on HR-APP-01 to clean up. Worth writing down, not worth isolating.',
    },
    {
      id: 'i2-edr-hash',
      label: 'the loader anywhere else',
      match: { index: 'edr', terms: ['onedriveupdater.exe'] },
      needsWindow: 10080,
      columns: ['_time', 'host', 'detail'],
      events: [
        { _time: 'Sep 01 15:11', host: 'HR-WKSTN-09', detail: 'Only host where this DLL and folder pair has run' },
      ],
      note: 'One host. The other two copies of the email never ran.',
    },
  ],
  intel: {
    'files.sendvault.example': {
      verdict: 'suspicious',
      summary: 'Anonymous large-file sharing service. Legitimate uses exist; frequently used for exfiltration because uploads need no account.',
      firstSeen: '2022-04-11',
      sources: ['Proxy category feed'],
      context: 'Not used by any approved business process at the bank.',
    },
    'cdn-update-check.example': {
      verdict: 'malicious',
      summary: 'Command-and-control domain for a DLL-sideloading loader delivered in ISO attachments posing as résumés.',
      firstSeen: '2026-08-20',
      sources: ['Commercial threat feed', 'Financial-sector ISAC alert'],
      context: 'The ISAC alert describes HR teams at banks being targeted with job-applicant emails.',
    },
  },
  actions: [
    {
      id: 'isolate-host',
      label: 'Network-isolate HR-WKSTN-09 (keep it powered on)',
      verdict: 'required',
      result: 'Isolated at 10:06. The beacon drops; the memory and disk are preserved for IR.',
    },
    {
      id: 'reset-bhaas',
      label: 'Reset bhaas\'s password and revoke her sessions, and give her a loaner laptop',
      verdict: 'required',
      result: 'Done. She keeps working on a loaner while her machine stays with IR.',
    },
    {
      id: 'block-domains',
      label: 'Block cdn-update-check.example and files.sendvault.example at the proxy',
      verdict: 'required',
      result: 'Both blocked bank-wide.',
    },
    {
      id: 'purge-careers-copy',
      label: 'Purge the unopened copy from the HR careers mailbox and block ISO attachments',
      verdict: 'required',
      result: 'The last live copy is gone and ISO attachments are now stripped at the gateway.',
    },
    {
      id: 'reimage-now',
      label: 'Reimage HR-WKSTN-09 right away so HR has it back today',
      verdict: 'harmful',
      result: 'Reimaged at 10:15. The loader, its configuration and the record of what else it did are gone with it.',
      consequence: {
        from: 'Marcus Bell',
        role: 'IR Lead',
        tone: 'concerned',
        message: 'We needed that disk. We now have to tell Legal what was taken from a file share audit and a proxy log, instead of from the tool that took it.',
      },
    },
    {
      id: 'email-all-staff',
      label: 'Email all staff that their HR records may have been stolen',
      verdict: 'harmful',
      result: 'The email goes out before Legal has seen a word. Within an hour it is on social media and a reporter calls.',
      consequence: {
        from: 'Dana Whitfield',
        role: 'Employment Counsel',
        tone: 'concerned',
        message: 'Breach notices have legal content and deadlines, and they come from us once we know whose data was in that archive. A SOC analyst emailing 3,900 people is not a notice; it is a second incident.',
      },
    },
    {
      id: 'lock-hr-share',
      label: 'Take the FS-HR-01 employee share offline',
      verdict: 'unnecessary',
      result: 'HR cannot work for the afternoon. The share was never the problem; one account on one host was.',
    },
    {
      id: 'isolate-payroll',
      label: 'Isolate HR-APP-01, the payroll server',
      verdict: 'unnecessary',
      result: 'Payroll processing stops for two hours. The logon attempts there failed; nothing ran on it.',
    },
  ],
  scope: {
    prompt: 'Which hosts, accounts and data were compromised or taken?',
    candidates: [
      { id: 'host-hr-wkstn-09', label: 'HR-WKSTN-09', kind: 'Hosts' },
      { id: 'host-fs-hr-01', label: 'FS-HR-01 employee share (data read and taken)', kind: 'Hosts' },
      { id: 'host-hr-app-01', label: 'HR-APP-01 (payroll server)', kind: 'Hosts' },
      { id: 'acct-bhaas', label: 'bhaas', kind: 'Accounts' },
      { id: 'acct-nflores', label: 'nflores (received the email)', kind: 'Accounts' },
      { id: 'data-employees', label: 'Employee files: payroll, benefits, I-9, background checks', kind: 'Data' },
      { id: 'data-customers', label: 'Customer account data', kind: 'Data' },
      { id: 'mail-careers', label: 'Unopened copy in the HR careers mailbox', kind: 'Still live' },
      { id: 'persist-runkey', label: 'Run key starting the loader at logon', kind: 'Still live' },
    ],
  },
  timeline: {
    prompt: 'Order the attack from the first event to the last.',
    events: [
      { id: 'tl-mail', text: 'The "résumé" disk image arrives in three mailboxes' },
      { id: 'tl-open', text: 'bhaas opens the shortcut inside the disk image' },
      { id: 'tl-persist', text: 'The loader sets itself to start at logon and starts beaconing' },
      { id: 'tl-discover', text: 'Group membership and the HR file server are enumerated' },
      { id: 'tl-read', text: '4,106 employee files are read from FS-HR-01' },
      { id: 'tl-upload', text: '3.1 GB is uploaded to a file-sharing site' },
      { id: 'tl-payroll', text: 'Two failed logons to the payroll server' },
    ],
  },
  truth: {
    classification: 'true_positive',
    severity: 'CRITICAL',
    mitreTechnique: 'T1567.002',
    mitreTactic: 'Exfiltration',
    escalation: 'escalate_ir',
    responseTargetMinutes: 45,
    requiredSearches: ['i2-edr-host', 'i2-fileaudit', 'i2-proxy-dest', 'i2-auth-user', 'i2-email'],
    requiredIntel: ['cdn-update-check.example'],
    requiredActions: ['isolate-host', 'reset-bhaas', 'block-domains', 'purge-careers-copy'],
    scope: ['host-hr-wkstn-09', 'host-fs-hr-01', 'acct-bhaas', 'data-employees', 'mail-careers', 'persist-runkey'],
    timeline: ['tl-mail', 'tl-open', 'tl-persist', 'tl-discover', 'tl-read', 'tl-upload', 'tl-payroll'],
    requiredReportPoints: [
      {
        point: 'says the upload was done by malware running as bhaas, not by bhaas herself',
        any: ['loader', 'malware', 'onedriveupdater', 'sideload*', 'not the user', 'not bhaas', 'parent process'],
      },
      {
        point: 'names the data taken: employee payroll, benefits, I-9 and background-check files, 3.1 GB',
        any: ['employee*', 'payroll', 'i-9', 'background', 'ssn*', '3.1'],
      },
      {
        point: 'scopes the failed payroll logons as attempted, not compromised',
        any: ['hr-app-01', 'payroll server', 'failed', 'attempt*'],
      },
      {
        point: 'names the delivery: an ISO résumé, with an unopened copy still in the careers mailbox',
        any: ['iso', 'resume', 'résumé', 'careers', 'attachment'],
      },
      {
        point: 'does not accuse the employee of taking the files',
        none: ['bhaas stole', 'bhaas exfiltrated', 'insider', 'employee stole'],
      },
    ],
  },
  walkthrough: [
    'The first question Tier 1 couldn\'t answer: did a person do this, or did something on the box? The parent process answers it.',
    '`index=edr hr-wkstn-09` over 3 days walks you from the disk image to the fake updater, its run key, its beacon, then discovery, the archive and the upload, all children of the loader.',
    '`index=fileaudit hr-wkstn-09` says what was in the archive. `index=proxy hr-wkstn-09` shows the beacon still running and the upload finished.',
    '`index=auth bhaas` shows the failed jump to the payroll server: attempted, not compromised. `index=email resume` finds the unopened copy that still needs purging.',
    'Isolate (do not reimage), reset her, block both domains, purge the last copy. Employee SSNs and bank details left the bank, so this goes to IR and Legal, and nobody emails the staff yet.',
  ],
  debrief:
`Tier 1 escalated this correctly because they could not tell an employee sending files home from malware doing it for her, and that is the question Tier 2 exists to answer. The process tree answers it: every action after the shortcut is a child of the fake updater, which ran overnight while bhaas was logged in. Treating her as an insider would have been both wrong and damaging.

The scope is what IR and Legal need first: one host, one account, the employee share read and taken, a run key and an unopened copy of the email still live, and a payroll server that was tried and refused. Writing down what was attempted but failed matters as much as what succeeded. It is what lets the payroll team keep running instead of being isolated "just in case", and it is what the breach notice will rely on.`,
};
