// SOC runbooks: the steps a shift follows for each kind of alert, split by tier
// They say what to check, never what the answer is.

export const RUNBOOKS = [
  {
    id: 'phishing',
    title: 'Phishing and business email compromise',
    covers: ['phishing-bec-ambiguous', 'oauth-consent-grant'],
    tier1: [
      'Pull the message: sender, reply-to, links, attachments, who else received it.',
      'Search sign-ins for every recipient who clicked or replied, from the time the mail landed.',
      'Look for new inbox rules, forwarding or mailbox delegation on those accounts.',
      'If money could move, call Payments Operations before you finish the report.',
    ],
    tier2: [
      'Scope the campaign: every recipient, every sign-in from the attacker\'s infrastructure.',
      'Check for app consents and refresh tokens that outlive a password reset.',
      'Decide whether a vendor or customer was defrauded, and who has to tell them.',
    ],
    mistakes: ['Resetting the password and stopping there: a stolen session or token survives it.', 'Treating one account as the whole incident.'],
  },
  {
    id: 'endpoint',
    title: 'Malware and suspicious processes on an endpoint',
    covers: ['malicious-powershell-precursor', 'edr-quarantine-dual-use', 'dns-tunnel-suspected'],
    tier1: [
      'Read the process tree: what launched it, what it launched, which user.',
      'Check the host record: who uses it, what shares it maps, how critical it is.',
      'Look for network connections from the process, and the same file hash elsewhere.',
      'Isolate the host if code is running that should not be. Do not reboot or wipe it.',
    ],
    tier2: [
      'Find patient zero and how it arrived (mail, download, USB, a vendor tool).',
      'Check every host with the same hash, domain or parent process, including ones on old sensors.',
      'Look for persistence and credential access before you call it contained.',
    ],
    mistakes: ['Rebooting or reimaging before evidence is collected.', 'Trusting a "quarantined" verdict on one host to mean it was blocked on all of them.'],
  },
  {
    id: 'identity',
    title: 'Identity: MFA, impossible travel, risky sign-ins',
    covers: ['mfa-push-fatigue', 'impossible-travel-vpn', 'ssh-brute-success'],
    tier1: [
      'Read the sign-in log around the alert: source IP, device, MFA result, what was accessed after.',
      'Check whether the source is one of the bank\'s own ranges before you call it foreign.',
      'Look at the user\'s role: can this account move money or administer anything?',
      'Revoke sessions and reset only when you have evidence the account is in someone else\'s hands.',
    ],
    tier2: [
      'Check every account the same source touched, not only the one that alerted.',
      'Review MFA method changes, new devices and registered apps since the first bad sign-in.',
      'Feed known-good ranges back to Detection Engineering so the next one does not page.',
    ],
    mistakes: ['Disabling a user over a VPN egress the bank owns.', 'Missing the accounts that were attacked but did not approve the prompt.'],
  },
  {
    id: 'cloud',
    title: 'Cloud: access keys, buckets, cloud configuration',
    covers: ['aws-key-leak', 'cloud-public-bucket', 'github-action-tag-hijack'],
    tier1: [
      'Pull CloudTrail for the principal or resource: every call, source IP and result.',
      'Compare the source with where the identity normally works from.',
      'Check what the identity is allowed to do, not just what it did.',
      'Disable or deactivate the key or setting; keep the evidence (trail, access logs).',
    ],
    tier2: [
      'Build the exposure window and list every object read or written in it.',
      'Look for persistence: new users, keys, roles or trust policies the attacker created.',
      'Bring in Privacy Counsel when customer data was readable.',
    ],
    mistakes: ['Deleting the data or the bucket to "fix" exposure: that destroys the evidence of what was read.', 'Rotating a key without checking for the second identity the attacker made.'],
  },
  {
    id: 'web',
    title: 'Web application and internet-facing servers',
    covers: ['web-shell-upload', 'ddos-origin-bypass'],
    tier1: [
      'Read the web logs for the path and source in the alert, then the process tree on the server.',
      'Check whether the app pool or web user is starting shells or tools.',
      'Check what the server can reach on the inside.',
    ],
    tier2: [
      'Find the first request that worked and every file the attacker wrote.',
      'Check outbound connections and every internal host the server reached.',
      'For availability attacks, find how traffic reaches the origin and fix that path, not just the source IPs.',
    ],
    mistakes: ['Blocking the attacking IP and closing while the shell is still on disk.', 'Blackholing your own origin.'],
  },
  {
    id: 'insider',
    title: 'Data loss and insider risk',
    covers: ['insider-after-hours-ambiguous'],
    tier1: [
      'Read the DLP event: what data, how much, where it went, whether there was a ticket.',
      'Check the employee\'s role and whether the access is normal for it.',
      'Escalate to Tier 2, who brings in Employment Counsel. Do not contact the employee or their manager.',
    ],
    tier2: [
      'Compare with the employee\'s own history and their team\'s normal behavior.',
      'Work with Employment Counsel and HR on what can be done and when.',
    ],
    mistakes: ['Confronting the employee or disabling the account before Legal is involved.', 'Assuming intent from one event.'],
  },
  {
    id: 'vendor',
    title: 'Vendors and third-party access',
    covers: ['vendor-rmm-compromise', 'backup-vendor-migration'],
    tier1: [
      'Check the vendor record: contracted addresses, maintenance window, approved hosts.',
      'Compare the session or transfer with that record and with open change tickets.',
      'Call the vendor on the number in the contract, never one from an email.',
    ],
    tier2: [
      'Scope every host the vendor session touched and every command it ran.',
      'Decide with IT Operations whether to cut the vendor off entirely while you investigate.',
    ],
    mistakes: ['Trusting a vendor session because MFA was satisfied.', 'Blocking a documented, approved change because nobody read the ticket.'],
  },
  {
    id: 'pipeline',
    title: 'CI/CD, build agents and containers',
    covers: ['crypto-mining-build-agent', 'k8s-break-glass-debug', 'github-action-tag-hijack'],
    tier1: [
      'Find the job or workload that started it and who or what triggered it.',
      'Check the credentials on the agent or in the pipeline: those are the real target.',
      'Check for an approved change or break-glass record before you call it malicious.',
    ],
    tier2: [
      'Trace the dependency, action or image back to where it changed.',
      'Rotate every secret the job could read, and check the artifacts it published.',
    ],
    mistakes: ['Rebuilding the agent and calling it done.', 'Killing an approved debug session in the middle of a production incident.'],
  },
  {
    id: 'tooling',
    title: 'Noisy or expected activity',
    covers: ['vuln-scan-false-positive', 'backup-vendor-migration', 'k8s-break-glass-debug', 'impossible-travel-vpn'],
    tier1: [
      'Find the owner of the source before you contain anything.',
      'Look for the schedule, change ticket or break-glass record that explains it.',
      'Close it with the reason and the evidence, and send a tuning request if it will happen again.',
    ],
    tier2: [
      'Make sure the exception is narrow: one source, one window, not the whole behavior.',
    ],
    mistakes: ['Isolating the bank\'s own scanner or backup server.', 'Closing as benign without writing down why.'],
  },
];
