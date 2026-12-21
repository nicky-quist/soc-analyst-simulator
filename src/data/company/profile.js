// Coastal Trust Bank: who the SOC protects (fictional)

export const PROFILE = {
  name: 'Coastal Trust Bank',
  legal: 'Coastal Trust Bank, N.A. (fictional)',
  domain: 'coastaltrustbank.com',
  tagline: 'Regional bank for the Carolinas and Virginia since 1911',
  hq: 'Wilmington, NC',
  employees: 3900,
  customers: '1.2 million retail and 41,000 business customers',
  assets: '$18.4B in assets',
  branches: 74,
  description:
    'A regional bank with retail branches, commercial lending, wealth management and a fast-growing digital bank. '
    + 'Core banking still runs on premises in two data centers; statements, the data platform and the mobile API run in AWS. '
    + 'The bank is regulated as a national bank, takes card payments, and is listed on the stock exchange, so a bad night in the SOC '
    + 'can become a regulator notification, a card-brand report and an 8-K.',
};

export const SITES = [
  { id: 'hq', name: 'Headquarters', city: 'Wilmington, NC', people: 1450, notes: 'Executive team, Finance, Legal, HR, Commercial Lending, the SEA SOC (Security Engineering & Analysis), DC1 next door' },
  { id: 'ops', name: 'Operations Center', city: 'Charlotte, NC', people: 980, notes: 'Payments operations, wires, card operations, the contact center, IT service desk' },
  { id: 'dc1', name: 'DC1 (primary data center)', city: 'Wilmington, NC', people: 22, notes: 'Core banking, the wire system, file servers, domain controllers, backups' },
  { id: 'dc2', name: 'DC2 (disaster recovery)', city: 'Raleigh, NC', people: 9, notes: 'Warm standby for core banking and the wire system; replicated every 15 minutes' },
  { id: 'aws', name: 'AWS us-east-1', city: 'Cloud', people: 0, notes: 'Statements, the data platform, the mobile banking API, the Kubernetes platform' },
  { id: 'branches', name: 'Branch network', city: 'NC, SC and VA', people: 1380, notes: '74 branches, each on its own small network behind an SD-WAN appliance' },
  { id: 'remote', name: 'Remote and hybrid', city: 'Anywhere, mostly the Southeast', people: 640, notes: 'On the corporate VPN. The US-East concentrator fails over to an EU point of presence when it is overloaded.' },
];

// Headcount by department (rounded)
export const DEPARTMENTS = [
  { id: 'retail', name: 'Retail Banking & Branches', head: 'Grace Whitaker', people: 1420, prefix: 'BR', systems: 'Teller platform, branch workstations, the core banking client' },
  { id: 'ops', name: 'Payments & Operations', head: 'Owen Barrett', people: 610, prefix: 'OPS', systems: 'Wire system, ACH, card operations, reconciliation' },
  { id: 'lending', name: 'Commercial Lending', head: 'Carla Jennings', people: 340, prefix: 'LEND', systems: 'Loan origination, the loan document share, credit models' },
  { id: 'wealth', name: 'Wealth Management', head: 'Martin Greer', people: 180, prefix: 'WM', systems: 'Portfolio platform, client reporting' },
  { id: 'digital', name: 'Digital Banking', head: 'Aisha Rahman', people: 160, prefix: 'DIG', systems: 'Online banking, the mobile app and API, the CDN' },
  { id: 'finance', name: 'Finance & Treasury', head: 'Helen Park', people: 150, prefix: 'FIN', systems: 'General ledger, treasury, accounts payable, statements' },
  { id: 'it', name: 'IT Operations & Service Delivery', head: 'Kenji Watanabe', people: 290, prefix: 'IT', systems: 'Endpoints, servers, the service desk, backups, the RMM vendor' },
  { id: 'eng', name: 'Platform & Data Engineering', head: 'Dev Malhotra', people: 210, prefix: 'ENG', systems: 'AWS, Kubernetes, CI/CD, the data platform' },
  { id: 'security', name: 'Information Security', head: 'Sarah Okafor', people: 48, prefix: 'SEC', systems: 'The SOC, detection engineering, IR, security engineering, GRC' },
  { id: 'marketing', name: 'Marketing', head: 'Leah Donovan', people: 95, prefix: 'MKT', systems: 'Web content, campaign tools, agencies' },
  { id: 'sales', name: 'Business Development', head: 'Ray Castillo', people: 120, prefix: 'SALES', systems: 'CRM, proposal tools' },
  { id: 'hr', name: 'People (HR)', head: 'Nadia Flores', people: 70, prefix: 'HR', systems: 'HR system, payroll, the employee file share' },
  { id: 'legal', name: 'Legal, Privacy & Compliance', head: 'Victor Shaw', people: 85, prefix: 'LGL', systems: 'Case management, regulatory reporting' },
];

// What would hurt most if it went down or leaked
export const CROWN_JEWELS = [
  { name: 'Core banking (CoreLedger)', where: 'DC1, standby in DC2', why: 'Every balance and transaction. An outage stops branches, cards and online banking at once.', owner: 'IT Operations' },
  { name: 'Wire transfer system', where: 'DC1', why: 'Moves up to $2.1B a day. Fraudulent wires are the single biggest dollar loss the bank can suffer.', owner: 'Payments & Operations' },
  { name: 'Online and mobile banking', where: 'AWS and the CDN', why: 'The front door for 800,000 customers. Downtime is public within minutes.', owner: 'Digital Banking' },
  { name: 'Customer data platform', where: 'AWS (ctb-customer-data)', why: 'Names, SSNs and account data for every customer. A leak triggers state breach laws and GLBA.', owner: 'Platform & Data Engineering' },
  { name: 'Statements archive', where: 'AWS (ctb-statements-archive)', why: 'Ten years of customer statements. Full of PII, and public exposure is a reportable breach.', owner: 'Finance & Treasury' },
  { name: 'Active Directory and Entra ID', where: 'DC1 and Microsoft 365', why: 'Whoever owns identity owns everything else.', owner: 'IT Operations' },
  { name: 'Card processing', where: 'Processor-hosted, links from DC1', why: 'In PCI scope. A compromise means a card-brand forensic investigation.', owner: 'Payments & Operations' },
];

export const REGULATIONS = [
  { name: 'GLBA Safeguards Rule', what: 'Protect customer financial information; notify customers and regulators when it is exposed.' },
  { name: 'Interagency notification rule (OCC)', what: 'Tell the primary regulator within 36 hours of a significant computer-security incident.' },
  { name: 'FFIEC guidance', what: 'What examiners check: access control, logging, incident response, vendor management.' },
  { name: 'PCI DSS', what: 'Card data rules. Logs must be kept a year and reviewed daily.' },
  { name: 'SOX', what: 'Controls over financial reporting, including who can change the systems that produce it.' },
  { name: 'SEC cyber disclosure (8-K Item 1.05)', what: 'Disclose a material incident within four business days of deciding it is material.' },
  { name: 'State breach laws', what: 'NC, SC and VA each require notice to affected residents, and sometimes the state AG.' },
];

// The tools that produce the alerts
export const SECURITY_STACK = [
  { area: 'SIEM', tool: 'Splunk Enterprise Security', notes: 'Every index you search. 1.1 TB a day, 90 days hot.' },
  { area: 'EDR', tool: 'CrowdStrike Falcon', notes: '4,600 endpoints and servers. A few legacy servers still run an older, detect-only sensor.' },
  { area: 'Email', tool: 'Microsoft 365 Defender', notes: 'Plus the Report Phishing button, which sends about 140 reports a day.' },
  { area: 'Identity', tool: 'Entra ID + ID Protection, on-prem Active Directory', notes: 'Number-matching MFA is rolling out; 30% of users still get plain push.' },
  { area: 'Network', tool: 'Palo Alto firewalls, Suricata IDS, NetFlow', notes: 'IDS sits at the internet edge and between the user and server networks.' },
  { area: 'DNS', tool: 'Cisco Umbrella', notes: 'All corporate DNS, on and off the VPN.' },
  { area: 'Cloud', tool: 'AWS GuardDuty, CloudTrail, Config, Security Hub', notes: 'Org-wide trail into Splunk.' },
  { area: 'Containers', tool: 'Runtime sensor on the EKS clusters', notes: 'Flags privileged pods and shells in containers.' },
  { area: 'Web', tool: 'CDN with WAF and DDoS protection', notes: 'In front of online banking and the mobile API.' },
  { area: 'Data loss', tool: 'DLP platform', notes: 'Watches USB, email and cloud uploads for regulated data.' },
  { area: 'Vulnerabilities', tool: 'Qualys', notes: 'Scans internally Tuesdays and Fridays, 09:00–11:00, from 10.20.9.14.' },
  { area: 'Privileged access', tool: 'PAM vault', notes: 'Admin and vendor sessions are brokered and recorded.' },
  { area: 'Ticketing', tool: 'ServiceNow', notes: 'Changes (CHG), requests (REQ) and incidents (INC).' },
];

// Third parties with access or data
export const VENDORS = [
  { name: 'NorthPoint IT Services', access: 'Remote management agent on about 300 servers; one approved maintenance window a week', risk: 'high', contact: 'Security lead Hana Okoye, on the number in the contract (never one from an email)' },
  { name: 'Riverbend Data', access: 'Off-site backup copies over TLS, nightly (vault.riverbend-data.example)', risk: 'high', contact: 'Owned by Infrastructure Services; changes through CHG tickets' },
  { name: 'Brightwater Card Services', access: 'Card processing; holds card data', risk: 'high', contact: 'Security desk, contract SLA 1 hour' },
  { name: 'Harbor & Lane Marketing', access: 'Guest accounts in Microsoft 365, the marketing share', risk: 'medium', contact: 'Agency lead' },
  { name: 'Statement print vendor', access: 'Pulls the monthly statement batch from AWS', risk: 'medium', contact: 'Through Finance' },
  { name: 'CashLinQ Systems', access: 'Cash recyclers and their teller-station agent in every branch; the agent sends a health heartbeat to the vendor cloud', risk: 'medium', contact: 'Owned by Retail Banking IT; changes through CHG tickets' },
  { name: 'Qualys', access: 'Scanner appliance on the internal network', risk: 'low', contact: 'Security Engineering owns it' },
];
