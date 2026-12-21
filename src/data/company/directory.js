// Staff directory: the people and accounts the cases mention, and the ones the SOC calls
// flags: vip (executive or high-risk target), privileged (admin rights), service, shared, vendor, contractor

export const PEOPLE = [
  // Information Security
  { user: 'sokafor', name: 'Sarah Okafor', title: 'CISO', dept: 'security', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'panand', name: 'Priya Anand', title: 'SOC Team Lead', dept: 'security', manager: 'sokafor', site: 'hq' },
  { user: 'jreyes', name: 'Jordan Reyes', title: 'Senior Analyst (Tier 2)', dept: 'security', manager: 'panand', site: 'hq', flags: ['privileged'] },
  { user: 'mbell', name: 'Marcus Bell', title: 'IR Lead', dept: 'security', manager: 'sokafor', site: 'hq', flags: ['privileged'] },
  { user: 'mibe', name: 'Marcus Ibe', title: 'Detection Engineering Lead', dept: 'security', manager: 'sokafor', site: 'hq' },
  { user: 'talvarez', name: 'Tom Alvarez', title: 'Security Engineering Manager', dept: 'security', manager: 'sokafor', site: 'hq', flags: ['privileged'] },
  { user: 'aokoro', name: 'Ada Okoro', title: 'Tier 1 Analyst (nights)', dept: 'security', manager: 'panand', site: 'hq' },
  { user: 'bnguyen', name: 'Ben Nguyen', title: 'Tier 1 Analyst (days)', dept: 'security', manager: 'panand', site: 'hq' },
  { user: 'clamb', name: 'Chloe Lamb', title: 'Threat Intelligence Analyst', dept: 'security', manager: 'mibe', site: 'hq' },
  { user: 'dlindqvist', name: 'Dmitri Lindqvist', title: 'Deputy CISO', dept: 'security', manager: 'sokafor', site: 'hq', notes: 'Takes the duty CISO rotation' },
  { user: 'rokonkwo', name: 'Rita Okonkwo', title: 'Incident Responder', dept: 'security', manager: 'mbell', site: 'hq', flags: ['privileged'], notes: 'IR on-call rotation' },
  { user: 'tvasquez', name: 'Teo Vasquez', title: 'Incident Responder', dept: 'security', manager: 'mbell', site: 'remote', flags: ['privileged'], notes: 'IR on-call rotation' },
  { user: 'jhale', name: 'Jamie Hale', title: 'Incident Responder', dept: 'security', manager: 'mbell', site: 'hq', flags: ['privileged'], notes: 'IR on-call rotation' },
  { user: 'aduarte', name: 'Ana Duarte', title: 'Forensic Analyst', dept: 'security', manager: 'mbell', site: 'hq', flags: ['privileged'], notes: 'IR on-call rotation; owns evidence handling' },
  { user: 'rkim', name: 'Ryan Kim', title: 'GRC Manager', dept: 'security', manager: 'sokafor', site: 'hq', notes: 'Owns the regulator notification clock' },

  // Executives and the business
  { user: 'dreyes', name: 'David Reyes', title: 'Chief Executive Officer', dept: 'legal', manager: null, site: 'hq', flags: ['vip'], notes: 'Top phishing target; executive assistant screens his mail' },
  { user: 'hpark', name: 'Helen Park', title: 'Chief Financial Officer', dept: 'finance', manager: 'dreyes', site: 'hq', flags: ['vip'], notes: 'Approves wires over $5M' },
  { user: 'vshaw', name: 'Victor Shaw', title: 'General Counsel', dept: 'legal', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'dwhitfield', name: 'Dana Whitfield', title: 'Employment Counsel', dept: 'legal', manager: 'vshaw', site: 'hq', notes: 'Call before acting on any insider case' },
  { user: 'rkowalski', name: 'Renata Kowalski', title: 'Privacy Counsel', dept: 'legal', manager: 'vshaw', site: 'hq', notes: 'Decides whether exposed data is a notifiable breach' },
  { user: 'arahman', name: 'Aisha Rahman', title: 'Head of Digital Banking', dept: 'digital', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'obarrett', name: 'Owen Barrett', title: 'Payments Operations Manager', dept: 'ops', manager: 'hpark', site: 'ops', notes: 'Can hold or recall a wire' },
  { user: 'kwatanabe', name: 'Kenji Watanabe', title: 'IT Operations Lead', dept: 'it', manager: 'hpark', site: 'hq', flags: ['privileged'] },
  { user: 'praghavan', name: 'Priya Raghavan', title: 'Data Platform Lead', dept: 'eng', manager: 'dmalhotra', site: 'hq', notes: 'Also covers IT service delivery escalations this quarter' },
  { user: 'dmalhotra', name: 'Dev Malhotra', title: 'Platform Engineering Lead', dept: 'eng', manager: 'hpark', site: 'hq', flags: ['privileged'] },
  { user: 'trivera', name: 'Tomás Rivera', title: 'Network Engineering Lead', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'] },
  { user: 'nflores', name: 'Nadia Flores', title: 'Chief People Officer', dept: 'hr', manager: 'dreyes', site: 'hq', flags: ['vip'] },

  // People the cases are about
  { user: 'khughes', name: 'Kara Hughes', title: 'Payment Operations Analyst', dept: 'finance', manager: 'hpark', site: 'hq', notes: 'Maps the \\\\payments and \\\\statements shares on FS-FIN-01' },
  { user: 'jmartinez', name: 'Julia Martinez', title: 'Accounts Payable Specialist', dept: 'finance', manager: 'kboyd', site: 'hq', notes: 'Delegate on the apinvoices mailbox; may approve wires under $10,000 alone' },
  { user: 'bmoore', name: 'Brian Moore', title: 'Accounts Payable Specialist', dept: 'finance', manager: 'kboyd', site: 'hq', notes: 'Delegate on the apinvoices mailbox' },
  { user: 'kboyd', name: 'Kevin Boyd', title: 'Controller', dept: 'finance', manager: 'hpark', site: 'hq', notes: 'Manages accounts payable' },
  { user: 'apinvoices', name: 'AP Invoices (shared mailbox)', title: 'Vendor invoices and remittance', dept: 'finance', manager: 'hpark', site: 'hq', flags: ['shared'], notes: 'Vendors email bank-detail changes here' },
  { user: 'hstern', name: 'Hannah Stern', title: 'Treasury Wire Supervisor', dept: 'finance', manager: 'hpark', site: 'hq', flags: ['privileged'], notes: 'Can approve outgoing wires' },
  { user: 'sgarcia', name: 'Sofia Garcia', title: 'Card Operations Analyst', dept: 'ops', manager: 'obarrett', site: 'ops' },
  { user: 'rpatterson', name: 'Ruth Patterson', title: 'Senior Underwriter, Commercial Lending', dept: 'lending', manager: 'cjennings', site: 'hq', notes: 'Access to the full commercial loan book' },
  { user: 'cjennings', name: 'Carla Jennings', title: 'Head of Commercial Lending', dept: 'lending', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'mlowery', name: 'Mia Lowery', title: 'Loan Processor', dept: 'lending', manager: 'cjennings', site: 'hq' },
  { user: 'lstreet', name: 'Liam Street', title: 'Marketing Designer', dept: 'marketing', manager: 'ldonovan', site: 'hq', notes: 'Installs creative tools often; has a standing software request' },
  { user: 'ldonovan', name: 'Leah Donovan', title: 'Head of Marketing', dept: 'marketing', manager: 'dreyes', site: 'hq' },
  { user: 'jbaptiste', name: 'Jean Baptiste', title: 'Relationship Manager', dept: 'wealth', manager: 'mgreer', site: 'remote', notes: 'Works remotely on the corporate VPN' },
  { user: 'mgreer', name: 'Martin Greer', title: 'Head of Wealth Management', dept: 'wealth', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'dkraft', name: 'Derek Kraft', title: 'Systems Administrator', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'], notes: 'Member of Domain Admins. Also maintains the statement PDF tooling.' },
  { user: 'kwalsh', name: 'Kelly Walsh', title: 'Desktop Engineer', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'] },
  { user: 'tnguyen', name: 'Tran Nguyen', title: 'Finance Analyst', dept: 'finance', manager: 'hpark', site: 'hq' },
  { user: 'lmorales', name: 'Luis Morales', title: 'Site Reliability Engineer (on call)', dept: 'eng', manager: 'dmalhotra', site: 'remote', flags: ['privileged'], notes: 'Holds the Kubernetes break-glass role during on-call weeks' },
  { user: 'jsmith', name: 'Jason Smith', title: 'Database Administrator', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'], notes: 'Separate admin account admin-jsmith' },
  { user: 'mchen', name: 'Michelle Chen', title: 'Linux Administrator', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'] },
  { user: 'gwhitaker', name: 'Grace Whitaker', title: 'Head of Retail Banking', dept: 'retail', manager: 'dreyes', site: 'hq', flags: ['vip'] },
  { user: 'rcastillo', name: 'Ray Castillo', title: 'Head of Business Development', dept: 'sales', manager: 'dreyes', site: 'hq' },

  // Names a shift can deal into a case
  { user: 'tward', name: 'Tessa Ward', title: 'Operations Analyst', dept: 'ops', manager: 'obarrett', site: 'ops' },
  { user: 'ncole', name: 'Nathan Cole', title: 'Credit Analyst', dept: 'lending', manager: 'cjennings', site: 'hq' },
  { user: 'bhaas', name: 'Bianca Haas', title: 'HR Business Partner', dept: 'hr', manager: 'nflores', site: 'hq' },
  { user: 'vquinn', name: 'Victor Quinn', title: 'Software Engineer', dept: 'eng', manager: 'dmalhotra', site: 'remote', flags: ['privileged'] },
  { user: 'rfoster', name: 'Rachel Foster', title: 'Sales Associate', dept: 'sales', manager: 'rcastillo', site: 'hq' },
  { user: 'emarsh', name: 'Evan Marsh', title: 'Financial Advisor', dept: 'wealth', manager: 'mgreer', site: 'remote' },

  // Service and vendor accounts
  { user: 'admin-jsmith', name: 'Jason Smith (admin account)', title: 'Database administration', dept: 'it', manager: 'kwatanabe', site: 'hq', flags: ['privileged'], notes: 'Checked out through the PAM vault' },
  { user: 'svc-build', name: 'Build service', title: 'Runs CI builds on the build agents', dept: 'eng', manager: 'dmalhotra', site: 'hq', flags: ['service'], notes: 'Holds the registry deploy token and a signing service key' },
  { user: 'svc-etl-loader', name: 'ETL loader (AWS IAM user)', title: 'Nightly customer-data loads', dept: 'eng', manager: 'praghavan', site: 'aws', flags: ['service'], notes: 'Long-lived access key; only ever used from two EC2 instances in 10.30.0.0/16' },
  { user: 'svc-reporting-sync', name: 'Reporting sync', title: 'Copies ledger data to the reporting warehouse', dept: 'eng', manager: 'praghavan', site: 'aws', flags: ['service'] },
  { user: 'svc-backup', name: 'Backup service', title: 'Runs backups from BKP-SRV-01', dept: 'it', manager: 'kwatanabe', site: 'dc1', flags: ['service', 'privileged'], notes: 'Domain admin rights on file servers. Should never log on interactively.' },
  { user: 'svc-sccm', name: 'Configuration Manager', title: 'Software inventory and deployment', dept: 'it', manager: 'kwatanabe', site: 'dc1', flags: ['service', 'privileged'] },
  { user: 'svc-deploy', name: 'Deploy service', title: 'Scheduled IIS deployments', dept: 'it', manager: 'kwatanabe', site: 'dc1', flags: ['service'] },
  { user: 'svc-ci-deployer', name: 'CI deployer (Kubernetes)', title: 'Creates workloads from the pipeline', dept: 'eng', manager: 'dmalhotra', site: 'aws', flags: ['service'], notes: 'Should only ever create standard pods' },
  { user: 'np-tech01..np-tech07', name: 'NorthPoint technicians', title: 'Vendor RMM operators', dept: 'it', manager: 'kwatanabe', site: 'remote', flags: ['vendor', 'privileged'], notes: 'Seven named technician accounts, sessions brokered through the PAM vault from 203.0.113.25' },
];

// Who to call, by situation
export const ESCALATION_MATRIX = [
  { when: 'Confirmed compromise, contained, no spread', who: 'Tier 2 (Jordan Reyes)', within: '30 minutes', how: 'Handoff note in the case' },
  { when: 'Active attacker, spread, ransomware, or a crown jewel involved', who: 'IR on call (Marcus Bell)', within: '15 minutes', how: 'Page, then the handoff note' },
  { when: 'Customer data or PII may be exposed', who: 'Privacy Counsel (Renata Kowalski), through IR', within: 'Same day', how: 'IR opens the privacy assessment' },
  { when: 'An employee is the suspect', who: 'Employment Counsel (Dana Whitfield), through Tier 2', within: 'Before any action that tips them off', how: 'Never contact the employee or their manager first' },
  { when: 'A payment or wire may be fraudulent', who: 'Payments Operations (Owen Barrett)', within: 'Immediately: recalls get harder by the hour', how: 'Phone, then email' },
  { when: 'The detection itself is wrong or noisy', who: 'Detection Engineering (Marcus Ibe)', within: 'Next business day', how: 'Tuning request with the evidence' },
  { when: 'A tool, scanner or integration misbehaves', who: 'Security Engineering (Tom Alvarez)', within: 'Next business day', how: 'Ticket' },
  { when: 'Benign and fully explained', who: 'Nobody: close it with the reason', within: '—', how: 'Close with notes a reviewer can follow' },
];
