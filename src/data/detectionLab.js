// Detection lab: one rule-writing exercise per scenario
// The events are the case's own search results (every search with a _time column), plus:
//   targets       [searchId, row] the rule has to catch
//   related       [searchId, row] other incident activity: neither credit nor penalty
//   extraTargets  authored events the rule has to catch (for tuning exercises)
//   noise         authored normal activity; matching it is a false positive
//   reference     a rule that scores 100; trap is the obvious first try, which must not
// Every event not listed as a target or related counts as normal activity.
// Values that a shift re-rolls (hosts, IPs, users) are written as the scenario's defaults and swapped at runtime.

export const DETECTION_LABS = {
  'ssh-brute-success': {
    goal: 'Write a rule that fires on a successful login to a database server that did not come through the approved jump host.',
    targets: [['s1-auth-root', 0]],
    related: [
      ['s1-auth-ip', 0], ['s1-auth-ip', 1], ['s1-auth-ip', 2], ['s1-auth-ip', 3], ['s1-auth-ip', 4],
      ['s1-auth-ip', 5], ['s1-auth-ip', 6], ['s1-auth-ip', 7], ['s1-auth-ip', 8],
      ['s1-edr-host', 0], ['s1-edr-host', 1], ['s1-edr-host', 2], ['s1-net-ip', 0], ['s1-net-ip', 1],
    ],
    noise: [
      { index: 'auth', _time: '13:20:07', host: 'db-prod-02', source: '10.20.4.11 (jump host)', result: 'Accepted — publickey (jsmith)' },
      { index: 'auth', _time: '14:02:55', host: 'db-prod-01', source: '10.20.4.11 (jump host)', result: 'Failed — publickey (mchen), retried' },
      { index: 'auth', _time: '16:41:30', host: 'app-prod-07', source: '10.20.4.11 (jump host)', result: 'Accepted — publickey (mchen)' },
    ],
    reference: 'index=auth result=accepted* source!="*jump host*"',
    trap: 'index=auth result=accepted*',
    why: 'The approved path is the jump host, so the useful signal is any accepted login that arrives from anywhere else. Matching on "Failed password" would page on every internet scan; matching on root alone misses the next account they try.',
  },

  'vuln-scan-false-positive': {
    goal: 'Tune the port-scan rule: the scheduled Qualys scanner should stop paging, but a scan from any other internal host must still fire.',
    targets: [],
    extraTargets: [
      { index: 'ids', _time: 'Aug 21 13:41', src: '10.20.31.7', count: '187', disposition: 'open' },
    ],
    noise: [
      { index: 'ids', _time: 'Aug 21 13:55', src: '10.20.12.40', count: '6', disposition: 'closed — benign, printer discovery' },
    ],
    reference: 'index=ids count>100 src!=10.20.9.14',
    trap: 'index=ids count>100',
    why: 'Suppress the one known-good source, not the behavior. Raising the threshold or excluding the whole subnet would also hide a real scan; an exception for one documented scanner keeps the rule honest.',
  },

  'phishing-bec-ambiguous': {
    goal: 'Write a rule that fires on sign-ins where a session token was replayed without any MFA prompt.',
    targets: [['s3-signin-user', 2], ['s3-signin-ip', 0], ['s3-signin-ip', 1]],
    related: [
      ['s3-signin-ip', 2], ['s3-signin-ip', 3], ['s3-signin-ip', 4],
      ['s3-mailbox-rules', 0], ['s3-mailbox-rules', 1], ['s3-mailbox-rules', 2], ['s3-finance-payment', 0],
    ],
    noise: [
      { index: 'signin', _time: '09:02', result: 'success', ip: '73.42.19.6', location: 'Wilmington, NC', mfa: 'token' },
      { index: 'signin', _time: '10:15', account: 'kboyd', result: 'success', mfa: 'prompted, approved' },
      { index: 'signin', _time: '11:48', account: 'apinvoices', result: 'success', mfa: 'token' },
    ],
    reference: 'index=signin mfa="token replay*"',
    trap: 'index=signin mfa=token*',
    why: 'A normal day is full of token sign-ins, because that is how a session stays alive. The tell is a replayed token with no prompt at all, which is what an adversary-in-the-middle proxy leaves behind.',
  },

  'malicious-powershell-precursor': {
    goal: 'Write a rule that fires on PowerShell launched with an encoded command.',
    targets: [['s4-edr-host', 1]],
    related: [
      ['s4-edr-host', 0], ['s4-edr-host', 2], ['s4-edr-host', 3], ['s4-edr-host', 4], ['s4-edr-host', 5],
      ['s4-edr-host', 6], ['s4-edr-host', 7],
      ['s4-proxy-c2', 0], ['s4-proxy-c2', 1], ['s4-proxy-c2', 2],
      ['s4-proxy-host', 1], ['s4-proxy-host', 2], ['s4-proxy-host', 3], ['s4-proxy-host', 4], ['s4-proxy-host', 5],
      ['s4-email-campaign', 0], ['s4-email-campaign', 1], ['s4-email-campaign', 2], ['s4-email-campaign', 3],
    ],
    noise: [
      { index: 'edr', _time: '09:15:02', process: 'powershell.exe', detail: '-NoProfile -File C:\\Program Files\\CCM\\Inventory.ps1 (SCCM inventory)' },
      { index: 'edr', _time: '08:01:44', process: 'powershell.exe', detail: '-ExecutionPolicy Bypass -File \\\\fs-it-01\\scripts\\map-drives.ps1 (logon script)' },
      { index: 'edr', _time: '10:30:19', process: 'WINWORD.EXE', detail: 'Opened Q3_budget.docx from \\\\fs-fin-01\\statements' },
    ],
    reference: 'index=edr process=powershell.exe detail=*-EncodedCommand*',
    trap: 'index=edr process=powershell.exe',
    why: 'PowerShell alone is everywhere, and -ExecutionPolicy Bypass is in half the bank\'s own logon scripts. An encoded command hides what is being run, and legitimate tooling here never needs to.',
  },

  'insider-after-hours-ambiguous': {
    goal: 'Write a rule that fires on a large export of regulated records to USB with no ticket behind it.',
    targets: [['s5-dlp-history', 0]],
    related: [],
    noise: [
      { index: 'dlp', _time: 'Aug 14 15:30', records: '2,140', destination: 'approved network share', hours: 'business hours', ticket: 'REQ-8790' },
      { index: 'dlp', _time: 'Aug 12 10:02', records: '12', destination: 'USB (encrypted, corporate)', hours: 'business hours', ticket: 'REQ-8755' },
      { index: 'dlp', _time: 'Aug 09 16:44', records: '1,960', destination: 'USB (encrypted, corporate)', hours: 'business hours', ticket: 'REQ-8731' },
    ],
    reference: 'index=dlp destination=usb* ticket=none records>1000',
    trap: 'index=dlp destination=usb*',
    why: 'Size, destination and paperwork together. Big exports happen with tickets, and USB is permitted for this role, so any one of these alone pages on normal work.',
  },

  'aws-key-leak': {
    goal: 'Write a rule that fires on API calls made with the ETL key from outside the bank\'s own AWS network.',
    targets: [
      ['s6-cloudtrail-key', 0], ['s6-cloudtrail-key', 1], ['s6-cloudtrail-key', 2], ['s6-cloudtrail-key', 3],
      ['s6-cloudtrail-key', 4], ['s6-cloudtrail-key', 5], ['s6-cloudtrail-key', 6], ['s6-cloudtrail-key', 7],
      ['s6-cloudtrail-key', 8],
    ],
    related: [
      ['s6-vcs-secret', 0], ['s6-vcs-secret', 1], ['s6-vcs-secret', 2], ['s6-s3-access', 0], ['s6-s3-access', 1],
    ],
    noise: [
      { index: 'cloudtrail', _time: '02:00:01', event: 'GetObject (ctb-customer-data/staging/nightly_batch.parquet)', source_ip: '10.30.12.40', result: 'Success — 512 MB' },
      { index: 'cloudtrail', _time: '01:59:40', event: 'ListObjectsV2 (ctb-customer-data)', source_ip: '10.30.12.40', result: 'Success — 12,904 keys' },
      { index: 'cloudtrail', _time: '01:59:38', event: 'GetCallerIdentity', source_ip: '10.30.18.7', result: 'Success' },
    ],
    reference: 'index=cloudtrail NOT source_ip=10.30.*',
    trap: 'index=cloudtrail event=GetObject*',
    why: 'The key only ever works from two EC2 instances in 10.30.0.0/16. Every call it makes, however harmless it looks on its own, is a finding once it comes from somewhere else, so the rule is about where, not what.',
  },

  'edr-quarantine-dual-use': {
    goal: 'Write a rule that fires where the credential-dumping tool ran without being blocked.',
    targets: [['s7-edr-hash', 1], ['s7-edr-hash', 2]],
    related: [
      ['s7-edr-hash', 0], ['s7-edr-host', 0], ['s7-edr-host', 1],
      ['s7-device-usb', 0], ['s7-device-usb', 1], ['s7-device-usb', 2],
    ],
    noise: [
      { index: 'edr', _time: 'Aug 20 09:12', host: 'IT-WKSTN-12', user: 'kwalsh', sensor: '7.18', disposition: 'EXECUTED — signed IT tool on the approved list' },
      { index: 'edr', _time: 'Aug 18 13:40', host: 'FIN-WKSTN-04', user: 'tnguyen', sensor: '7.18', disposition: 'QUARANTINED — execution blocked' },
    ],
    reference: 'index=edr disposition=executed* sensor=6.*',
    trap: 'index=edr disposition=executed*',
    why: 'The block on the current sensor is the alert everyone saw. The exposure is the two older, detect-only sensors where the same file simply ran, and that sensor-version gap is the thing worth alerting on.',
  },

  'mfa-push-fatigue': {
    goal: 'Write a rule that fires on accounts hit with a burst of MFA prompts.',
    targets: [['s8-signin-ip', 0], ['s8-signin-ip', 1], ['s8-signin-ip', 2], ['s8-signin-ip', 3]],
    related: [
      ['s8-signin-user', 1], ['s8-signin-user', 2], ['s8-signin-user', 3], ['s8-signin-user', 4], ['s8-signin-user', 5],
      ['s8-audit-mfa', 0], ['s8-audit-mfa', 1], ['s8-audit-mfa', 2],
      ['s8-cloud-activity', 0], ['s8-cloud-activity', 1], ['s8-cloud-activity', 2], ['s8-ticket-user', 0],
    ],
    noise: [
      { index: 'signin', _time: '08:10–08:12', user: 'tnguyen', attempts: '2', result: 'denied once, then approved (prompt re-sent)' },
      { index: 'signin', _time: '09:31–09:31', user: 'kboyd', attempts: '1', result: 'approved' },
      { index: 'signin', _time: '12:04–12:09', user: 'sgarcia', attempts: '3', result: 'approved after a phone change' },
    ],
    reference: 'index=signin attempts>5',
    trap: 'index=signin attempts>1',
    why: 'Real people miss a prompt or two. Nine to fifteen in twenty minutes is someone else holding the password, and it caught three accounts that never approved as well as the one that did.',
  },

  'impossible-travel-vpn': {
    goal: 'Tune impossible travel: the bank\'s own EU VPN egress should stop paging, but a foreign sign-in from anywhere else must still fire.',
    targets: [],
    extraTargets: [
      { index: 'signin', _time: '09:40:12', ip: '102.89.34.10', location: 'Lagos, NG', device_id: 'unregistered', compliant: 'no', mfa: 'satisfied', result: 'success' },
    ],
    noise: [
      { index: 'signin', _time: '10:02:31', ip: '194.36.108.22', location: 'Frankfurt, DE', device_id: '4c1e-AAD-2210', compliant: 'yes', mfa: 'satisfied', result: 'success' },
    ],
    reference: 'index=signin location!="Wilmington, NC" NOT ip=194.36.108.*',
    trap: 'index=signin location!="Wilmington, NC"',
    why: 'The fix is to name the egress range, which is what registering it as a named location does in the real console. Excluding Germany or all compliant devices would also hide a real attacker on a stolen laptop.',
  },

  'web-shell-upload': {
    goal: 'Write a rule that fires when the web application\'s own identity runs command-line tools.',
    targets: [['s10-edr-tree', 0], ['s10-edr-tree', 1], ['s10-edr-tree', 2], ['s10-edr-tree', 3]],
    related: [
      ['s10-edr-tree', 4],
      ['s10-web-access', 0], ['s10-web-access', 1], ['s10-web-access', 2], ['s10-web-access', 3],
      ['s10-net-egress', 0], ['s10-net-egress', 1], ['s10-net-egress', 2],
    ],
    noise: [
      { index: 'edr', _time: '10:02:11', user: 'IIS APPPOOL\\DocPortal', process: 'w3wp.exe', command_line: 'w3wp.exe -ap "DocPortal"' },
      { index: 'edr', _time: '03:00:05', user: 'svc-deploy', process: 'cmd.exe', command_line: 'cmd /c iisreset /noforce (scheduled deploy)' },
    ],
    reference: 'index=edr user="IIS APPPOOL*" process IN (cmd.exe, powershell.exe, certutil.exe)',
    trap: 'index=edr process=cmd.exe',
    why: 'An app pool serves pages; it has no reason to open a shell. cmd.exe on its own is everywhere (the deploy job uses it), so the rule keys on who is running it.',
  },

  'crypto-mining-build-agent': {
    goal: 'Write a rule that fires on build agents connecting to a mining pool.',
    targets: [['s11-net-pool', 0], ['s11-net-pool', 1]],
    related: [
      ['s11-edr-proc', 0], ['s11-edr-proc', 1], ['s11-edr-proc', 2], ['s11-edr-proc', 3], ['s11-edr-proc', 4],
      ['s11-ci-job', 0], ['s11-ci-job', 1], ['s11-ci-job', 2],
    ],
    noise: [
      { index: 'net', _time: 'Aug 21 02:57', src: 'BUILD-AGENT-11', dest: 'registry.internal:443', state: 'closed' },
      { index: 'net', _time: 'Aug 21 02:57', src: 'BUILD-AGENT-11', dest: 'registry.npmjs.org:443', state: 'closed' },
    ],
    reference: 'index=net dest=*:3333',
    trap: 'index=net src=BUILD-AGENT*',
    why: 'Build agents talk to registries over 443. Port 3333 is the usual Stratum port, and it caught a second agent nobody had looked at yet.',
  },

  'oauth-consent-grant': {
    goal: 'Write a rule that fires when a user consents to an app that can read mail and stay connected offline.',
    targets: [['s12-audit-consent', 0]],
    related: [
      ['s12-audit-consent', 1], ['s12-audit-consent', 2], ['s12-audit-user', 0],
      ['s12-mail-campaign', 0], ['s12-mail-campaign', 1], ['s12-sp-signin', 0], ['s12-sp-signin', 1],
      ['s12-cloud-access', 0], ['s12-cloud-access', 1], ['s12-cloud-access', 2],
    ],
    noise: [
      { index: 'audit', _time: '08:40:12', user: 'tnguyen', activity: 'Consent to application', detail: 'User.Read — delegated, user consent (meeting scheduler)' },
      { index: 'audit', _time: '11:05:47', user: 'admin-jsmith', activity: 'Consent to application', detail: 'Mail.Read — admin consent, verified publisher (mail security gateway)' },
    ],
    reference: 'index=audit activity="Consent to application" detail=*Mail.Read* detail=*offline_access*',
    trap: 'index=audit activity="Consent to application"',
    why: 'Consent happens all day. Mail access plus offline_access is the combination that lets an app keep reading a mailbox after the user walks away, and users should not be able to grant it alone.',
  },

  'dns-tunnel-suspected': {
    goal: 'Write a rule that fires on heavy TXT query volume with long, unique labels.',
    targets: [['s13-dns-volume', 0], ['s13-dns-volume', 1], ['s13-dns-volume', 2]],
    related: [
      ['s13-edr-process', 0], ['s13-edr-process', 1], ['s13-edr-process', 2],
      ['s13-proxy-vendor', 0], ['s13-proxy-vendor', 1],
    ],
    noise: [
      { index: 'dns', _time: '00:52–06:55', host: 'MAIL-RELAY-01', type: 'TXT', queries: '18,400', unique_labels: '2,310', mean_label_len: '19 chars' },
      { index: 'dns', _time: '00:52–06:55', host: 'IT-LT-03', type: 'A', queries: '22,800', unique_labels: '960', mean_label_len: '11 chars' },
    ],
    reference: 'index=dns type=TXT queries>5000 mean_label_len>40',
    trap: 'index=dns type=TXT queries>5000',
    why: 'The mail relay makes more TXT lookups than anyone (SPF and DKIM), so volume alone pages on it. Long labels that never repeat are data being carried in the name, which normal lookups do not do.',
  },

  'cloud-public-bucket': {
    goal: 'Write a rule that fires when someone removes a bucket\'s Block Public Access settings.',
    targets: [['s7-cloudtrail-change', 0]],
    related: [
      ['s7-cloudtrail-change', 1],
      ['s7-s3-access', 1], ['s7-s3-access', 2], ['s7-s3-access', 3], ['s7-s3-access', 4], ['s7-s3-access', 5], ['s7-s3-access', 6],
      ['s7-change-ticket', 0], ['s7-change-ticket', 1], ['s7-change-ticket', 2], ['s7-change-ticket', 3],
    ],
    noise: [
      { index: 'cloudtrail', _time: '07:40:18', event: 'PutPublicAccessBlock', principal: 'role/terraform-deploy', detail: 'all four settings ON for new bucket ctb-logs-archive' },
      { index: 'cloudtrail', _time: '07:41:02', event: 'PutBucketPolicy', principal: 'role/terraform-deploy', detail: 'Statement: deny requests without TLS' },
    ],
    reference: 'index=cloudtrail event=DeleteBucketPublicAccessBlock',
    trap: 'index=cloudtrail event=*PublicAccessBlock*',
    why: 'Putting the block in place is routine and happens on every new bucket. Deleting it is rare and is the one change that makes a public policy possible, so it deserves its own alert whoever does it.',
  },

  'ddos-origin-bypass': {
    goal: 'Write a rule that fires when request volume at the origin load balancer spikes far past normal.',
    targets: [['s8-lb-origin', 1]],
    related: [
      ['s8-lb-origin', 2], ['s8-lb-origin', 3], ['s8-lb-origin', 4], ['s8-lb-origin', 5],
      ['s8-netflow-sources', 0], ['s8-netflow-sources', 1], ['s8-netflow-sources', 2], ['s8-netflow-sources', 3], ['s8-netflow-sources', 4],
    ],
    noise: [
      { index: 'lb', _time: 'Aug 20 12:05', metric: 'Requests/sec at origin', value: '3,900 (payday peak)' },
      { index: 'lb', _time: 'Aug 20 12:05', metric: 'Healthy backends', value: '4 of 4' },
    ],
    reference: 'index=lb metric="Requests/sec at origin" value>10000',
    trap: 'index=lb metric="Requests/sec at origin"',
    why: 'Normal traffic peaks around 4,000 a second on payday. The origin should see almost nothing extra when the CDN is in front of it, so a jump to tens of thousands means traffic is reaching it directly.',
  },

  'vendor-rmm-compromise': {
    goal: 'Write a rule that fires on domain reconnaissance run through the vendor\'s remote-management agent.',
    targets: [['s9-edr-commands', 0], ['s9-edr-commands', 1]],
    related: [
      ['s9-edr-commands', 2], ['s9-edr-commands', 3], ['s9-edr-commands', 4],
      ['s9-rmm-session', 0], ['s9-rmm-session', 1], ['s9-rmm-session', 2], ['s9-rmm-session', 3], ['s9-rmm-session', 4], ['s9-rmm-session', 5],
      ['s9-rmm-history', 2], ['s9-rmm-history', 3],
    ],
    noise: [
      { index: 'edr', _time: '10:12:40', host: 'APP-SVC-03', process: 'powershell.exe (parent rmmagent.exe)', command: 'Get-HotFix | Sort InstalledOn' },
      { index: 'edr', _time: '10:14:02', host: 'MGMT-JMP-02', process: 'cmd.exe (parent rmmagent.exe)', command: 'wmic qfe list brief' },
      { index: 'edr', _time: '11:30:55', host: 'IT-WKSTN-12', process: 'cmd.exe (parent explorer.exe)', command: 'net group "Domain Admins" /domain (access review REQ-8877)' },
    ],
    reference: 'index=edr process="*parent rmmagent.exe*" command IN ("net group*", "Get-ADComputer*")',
    trap: 'index=edr command="*Domain Admins*"',
    why: 'The vendor patches through this agent every week, and IT runs the same group lookup for access reviews. Who the Domain Admins are is a question patching never asks, so the parent process is what makes it suspicious.',
  },

  'backup-vendor-migration': {
    goal: 'Tune the large-transfer rule: the nightly backup to the vendor\'s new range should stop paging, but a big upload from any other host must still fire.',
    targets: [],
    related: [],
    extraTargets: [
      { index: 'netflow', _time: '01:20:44', source: 'HR-APP-02', destination: '45.95.147.12:443', bytes: '38 GB so far', detail: 'TLS, sustained single stream' },
    ],
    noise: [
      { index: 'netflow', _time: '01:30:10', source: 'BKP-SRV-01', destination: '198.51.100.20:443', bytes: '6 GB so far', detail: 'secondary job, previous range' },
    ],
    reference: 'index=netflow source!=BKP-SRV-01 bytes>1',
    trap: 'index=netflow bytes>100',
    why: 'Allow the documented job by its source, then keep watching everything else. Allow-listing the new destination alone would still be correct, but it waits on a change nobody has applied yet.',
  },

  'github-action-tag-hijack': {
    goal: 'Write a rule that fires when the CI deploy key is used from outside the corporate network.',
    targets: [['s20-cloudtrail-key', 1], ['s20-cloudtrail-key', 2], ['s20-cloudtrail-key', 3]],
    related: [
      ['s20-proxy-egress', 0], ['s20-proxy-egress', 1], ['s20-proxy-egress', 2],
      ['s20-ci-run', 1], ['s20-ci-run', 2], ['s20-ci-run', 3],
    ],
    noise: [
      { index: 'cloudtrail', _time: '13:10:02', event: 'GetCallerIdentity', source: '10.20.33.14 (ci-runner-05)', detail: 'pre-deploy credential check' },
      { index: 'cloudtrail', _time: '13:10:09', event: 'PutObject', source: '10.20.33.14 (ci-runner-05)', detail: 'mobile-api-1182.zip, the normal artifact upload' },
    ],
    reference: 'index=cloudtrail NOT source=10.20.*',
    trap: 'index=cloudtrail event=GetCallerIdentity',
    why: 'The runners only ever use the key from 10.20.33.0/24. The calls from outside look exactly like a deploy, which is why the source is the only part worth keying on.',
  },

  'k8s-break-glass-debug': {
    goal: 'Tune the privileged-pod rule: an approved break-glass debug pod (tagged with an incident) should not page, but an untagged privileged pod must.',
    targets: [],
    related: [],
    extraTargets: [
      { index: 'k8s', _time: '03:12:09', user: 'svc-ci-deployer', verb: 'create', object: 'pods/debug-tools-7f9c', detail: 'privileged, hostPID, hostPath /; no annotation; no ttl' },
    ],
    noise: [
      { index: 'k8s', _time: '01:05:40', user: 'lmorales@coastaltrust.example', verb: 'create', object: 'pods/node-debugger-ip-10-20-41-22-q8w1z', detail: 'privileged, hostPID, hostPath /; annotation reason=INC-5498; ttl=2h' },
      { index: 'k8s', _time: '02:20:15', user: 'svc-ci-deployer', verb: 'create', object: 'pods/payments-api-6d8f-k2', detail: 'standard pod, no host access' },
    ],
    reference: 'index=k8s verb=create detail=*privileged* NOT detail=*reason=INC-*',
    trap: 'index=k8s detail=*privileged*',
    why: 'Break-glass is designed to look alarming, so the rule should trust its paperwork, not ignore the behavior. An incident tag and a time limit separate an approved session from someone quietly creating the same pod.',
  },
};
