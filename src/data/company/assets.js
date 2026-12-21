// Asset inventory (the CMDB view): what each host is, who owns it, how much it matters
// tier: 0 identity and control planes, 1 crown jewels and money movement, 2 business systems, 3 standard endpoints

export const ASSET_TIERS = {
  0: 'Tier 0: controls everything else',
  1: 'Tier 1: crown jewel or money movement',
  2: 'Tier 2: business system',
  3: 'Tier 3: standard endpoint',
};

export const ASSETS = [
  // Identity and control
  { host: 'DC1-AD-01', ip: '10.20.8.10', type: 'Domain controller', os: 'Windows Server 2022', owner: 'IT Operations', tier: 0, function: 'Active Directory, DNS for the corporate domain' },
  { host: 'DC1-AD-02', ip: '10.20.8.11', type: 'Domain controller', os: 'Windows Server 2022', owner: 'IT Operations', tier: 0, function: 'Active Directory, DNS for the corporate domain' },
  { host: 'ENTRA-SYNC-01', ip: '10.20.8.20', type: 'Server', os: 'Windows Server 2022', owner: 'IT Operations', tier: 0, function: 'Syncs on-prem accounts to Entra ID' },
  { host: 'PAM-VAULT-01', ip: '10.20.9.30', type: 'Appliance', os: 'Vendor appliance', owner: 'Security Engineering', tier: 0, function: 'Brokers and records admin and vendor sessions' },
  { host: 'MGMT-JMP-02', ip: '10.20.4.12', type: 'Jump server', os: 'Windows Server 2019', owner: 'IT Operations', tier: 0, function: 'Windows admin jump server; the RMM vendor lands here' },
  { host: 'jump-01', ip: '10.20.4.11', type: 'Jump host', os: 'Ubuntu 22.04', owner: 'IT Operations', tier: 0, function: 'The only approved SSH path into Linux servers (admins jsmith, mchen)' },

  // Crown jewels and money movement
  { host: 'CORE-LEDGER-01', ip: '10.20.6.40', type: 'Server cluster', os: 'AIX', owner: 'IT Operations', tier: 1, function: 'Core banking (CoreLedger): balances and transactions', data: 'Every customer account' },
  { host: 'WIRE-APP-01', ip: '10.50.4.20', type: 'Server', os: 'Windows Server 2019', owner: 'Payments & Operations', tier: 1, function: 'Wire transfer system', data: 'Outgoing and incoming wires, up to $2.1B a day' },
  { host: 'FS-FIN-01', ip: '10.20.6.21', type: 'File server', os: 'Windows Server 2019', owner: 'Finance & Treasury', tier: 1, function: 'Finance shares: \\\\payments and \\\\statements', data: 'Payment files, statement batches' },
  { host: 'FS-LOAN-01', ip: '10.20.6.22', type: 'File server', os: 'Windows Server 2019', owner: 'Commercial Lending', tier: 1, function: 'Loan-servicing file server', data: 'Loan documents with customer PII' },
  { host: 'db-prod-03', ip: '10.20.5.13', type: 'Database server', os: 'RHEL 9', owner: 'Data Platform', tier: 1, function: 'Primary customer loan database (PCI in scope)', data: 'Loan and card data' },
  { host: 'db-prod-01', ip: '10.20.5.11', type: 'Database server', os: 'RHEL 9', owner: 'Data Platform', tier: 1, function: 'Online banking database', data: 'Customer profiles and sessions' },
  { host: 'db-prod-02', ip: '10.20.5.12', type: 'Database server', os: 'RHEL 9', owner: 'Data Platform', tier: 1, function: 'Online banking database replica' },
  { host: 'db-prod-05', ip: '10.20.5.15', type: 'Database server', os: 'RHEL 9', owner: 'Data Platform', tier: 1, function: 'Wealth portfolio database', data: 'Client holdings' },
  { host: 'db-prod-08', ip: '10.20.5.18', type: 'Database server', os: 'RHEL 9', owner: 'Data Platform', tier: 2, function: 'Reporting warehouse' },
  { host: 'ctb-customer-data', ip: 'AWS S3', type: 'S3 bucket', os: '—', owner: 'Data Platform', tier: 1, function: 'Customer data platform landing bucket', data: 'Names, SSNs, account data' },
  { host: 'ctb-statements-archive', ip: 'AWS S3', type: 'S3 bucket', os: '—', owner: 'Statements Platform', tier: 1, function: 'Customer statement PDFs, 2019 to present', data: 'Customer PII in every object' },

  // Business systems
  { host: 'WEB-PROD-02', ip: '10.20.2.12', type: 'Web server', os: 'Windows Server 2019 (IIS)', owner: 'Lending Technology', tier: 2, function: 'Customer document upload portal (DocPortal), internet-facing', data: 'Uploaded loan documents (PII)' },
  { host: 'WEB-PROD-05', ip: '10.20.2.15', type: 'Web server', os: 'Windows Server 2019 (IIS)', owner: 'Digital Banking', tier: 2, function: 'Marketing website, internet-facing' },
  { host: 'WEB-PROD-08', ip: '10.20.2.18', type: 'Web server', os: 'Windows Server 2022 (IIS)', owner: 'Digital Banking', tier: 2, function: 'Branch locator and rates pages' },
  { host: 'WEB-PROD-11', ip: '10.20.2.21', type: 'Web server', os: 'Windows Server 2022 (IIS)', owner: 'Wealth Management', tier: 2, function: 'Client reporting portal', data: 'Portfolio statements' },
  { host: 'MAIL-RELAY-01', ip: '10.20.2.30', type: 'Mail relay', os: 'Linux appliance', owner: 'IT Operations', tier: 2, function: 'Outbound mail relay; very heavy SPF and DKIM DNS lookups' },
  { host: 'app-prod-04', ip: '10.20.5.24', type: 'App server', os: 'RHEL 9', owner: 'Digital Banking', tier: 2, function: 'Online banking API tier' },
  { host: 'app-prod-07', ip: '10.20.5.27', type: 'App server', os: 'RHEL 9', owner: 'Digital Banking', tier: 2, function: 'Online banking API tier' },
  { host: 'app-prod-11', ip: '10.20.5.31', type: 'App server', os: 'RHEL 9', owner: 'Data Platform', tier: 2, function: 'ETL scheduler' },
  { host: 'APP-SVC-07', ip: '10.20.6.37', type: 'App server', os: 'Windows Server 2019', owner: 'Commercial Lending', tier: 2, function: 'Loan servicing application; RMM-managed' },
  { host: 'FS-HR-01', ip: '10.20.6.23', type: 'File server', os: 'Windows Server 2019', owner: 'People (HR)', tier: 1, function: 'HR file server: the employees share', data: 'Payroll, benefits, I-9 and background-check files (employee SSNs and bank details)' },
  { host: 'HR-APP-01', ip: '10.20.6.41', type: 'App server', os: 'Windows Server 2022', owner: 'People (HR)', tier: 1, function: 'Payroll application server', notes: 'Remote logon limited to payroll admins' },
  { host: 'rpt-sync-ec2', ip: '10.30.14.22', type: 'EC2 instance', os: 'Amazon Linux 2023', owner: 'Data Platform', tier: 2, function: 'Runs the nightly ledger sync as svc-reporting-sync' },
  { host: 'APP-SVC-03', ip: '10.20.6.33', type: 'App server', os: 'Windows Server 2019', owner: 'IT Operations', tier: 2, function: 'Print and scan services; RMM-managed' },
  { host: 'FS-UTIL-02', ip: '10.20.6.25', type: 'Utility server', os: 'Windows Server 2016', owner: 'IT Operations', tier: 2, function: 'Scheduled jobs and scripts', notes: 'Legacy EDR sensor (6.x), detect-only' },
  { host: 'BKP-SRV-01', ip: '10.20.30.12', type: 'Backup server', os: 'Windows Server 2022', owner: 'Infrastructure Services', tier: 1, function: 'Runs every backup, and the nightly off-site copy to Riverbend Data', notes: 'svc-backup runs here' },
  { host: 'vulnscan-01', ip: '10.20.9.14', type: 'Scanner', os: 'Qualys appliance', owner: 'Security Engineering', tier: 2, function: 'Internal vulnerability scanner, Tuesdays and Fridays 09:00–11:00' },
  { host: 'BUILD-AGENT-02', ip: '10.20.31.12', type: 'Build agent', os: 'Windows Server 2022', owner: 'Platform Engineering', tier: 2, function: 'CI build agent for statements and document services', notes: 'Holds the registry deploy token and a signing key' },
  { host: 'BUILD-AGENT-04', ip: '10.20.31.18', type: 'Build agent', os: 'Windows Server 2022', owner: 'Platform Engineering', tier: 2, function: 'CI build agent for statements and document services', notes: 'Holds the registry deploy token and a signing key' },
  { host: 'BUILD-AGENT-06', ip: '10.20.31.20', type: 'Build agent', os: 'Windows Server 2022', owner: 'Platform Engineering', tier: 2, function: 'CI build agent' },
  { host: 'BUILD-AGENT-09', ip: '10.20.31.23', type: 'Build agent', os: 'Windows Server 2022', owner: 'Platform Engineering', tier: 2, function: 'CI build agent' },
  { host: 'BUILD-AGENT-13', ip: '10.20.31.27', type: 'Build agent', os: 'Windows Server 2022', owner: 'Platform Engineering', tier: 2, function: 'CI build agent' },
  { host: 'ci-runner-02', ip: '10.20.33.12', type: 'CI runner', os: 'Ubuntu 22.04', owner: 'Platform Engineering', tier: 2, function: 'Self-hosted GitHub Actions runner with the AWS deploy role' },
  { host: 'ci-runner-07', ip: '10.20.33.41', type: 'CI runner', os: 'Ubuntu 22.04', owner: 'Platform Engineering', tier: 2, function: 'Self-hosted GitHub Actions runner with the AWS deploy role' },
  { host: 'eks-payments', ip: '10.20.41.0/24', type: 'Kubernetes cluster', os: 'EKS', owner: 'Platform Engineering', tier: 1, function: 'Payments API and card authorization', notes: 'Break-glass role held by the on-call SRE' },

  // Endpoints
  { host: 'FIN-WKSTN-22', ip: '10.20.13.22', type: 'Workstation', os: 'Windows 11', owner: 'Finance & Treasury', user: 'khughes', tier: 2, function: 'Payment operations workstation', notes: 'Maps the finance payment shares' },
  { host: 'LEND-LT-14', ip: '10.20.18.14', type: 'Laptop', os: 'Windows 11', owner: 'Commercial Lending', user: 'rpatterson', tier: 3, function: 'Underwriter laptop, often on VPN', notes: 'USB mass storage allowed for the role' },
  { host: 'IT-LT-07', ip: '10.20.17.7', type: 'Laptop', os: 'Windows 11', owner: 'IT Operations', user: 'dkraft', tier: 2, function: 'Admin laptop (Domain Admins user)' },
  { host: 'IT-WKSTN-31', ip: '10.20.17.31', type: 'Workstation', os: 'Windows 10', owner: 'IT Operations', user: 'dkraft', tier: 2, function: 'Admin desktop', notes: 'Legacy EDR sensor (6.x), detect-only' },
  { host: 'IT-WKSTN-12', ip: '10.20.17.12', type: 'Workstation', os: 'Windows 11', owner: 'IT Operations', user: 'kwalsh', tier: 2, function: 'Desktop engineering workstation' },
  { host: 'MKT-LT-19', ip: '10.20.14.61', type: 'Laptop', os: 'Windows 11', owner: 'Marketing', user: 'lstreet', tier: 3, function: 'Design laptop', notes: 'No customer data; users may install to their own profile' },
  { host: 'FIN-LT-08', ip: '10.20.13.48', type: 'Laptop', os: 'Windows 11', owner: 'Finance & Treasury', user: 'hstern', tier: 2, function: 'Treasury wire supervisor laptop' },
  { host: 'FIN-WKSTN-04', ip: '10.20.13.4', type: 'Workstation', os: 'Windows 11', owner: 'Finance & Treasury', user: 'tnguyen', tier: 3, function: 'Finance analyst workstation' },
  { host: 'HR-WKSTN-09', ip: '10.20.15.9', type: 'Workstation', os: 'Windows 11', owner: 'People (HR)', user: 'bhaas', tier: 3, function: 'HR workstation', notes: 'Access to the employee file share' },
  { host: 'OPS-WKSTN-14', ip: '10.50.12.14', type: 'Workstation', os: 'Windows 11', owner: 'Payments & Operations', user: 'tward', tier: 2, function: 'Operations workstation in Charlotte' },
  { host: 'SALES-LT-31', ip: '10.20.19.31', type: 'Laptop', os: 'Windows 11', owner: 'Business Development', user: 'rfoster', tier: 3, function: 'Sales laptop, often travelling' },
  { host: 'ENG-WKSTN-06', ip: '10.20.20.6', type: 'Workstation', os: 'Ubuntu 22.04', owner: 'Platform & Data Engineering', user: 'vquinn', tier: 2, function: 'Engineering workstation with AWS console access' },
  { host: 'WM-LT-22', ip: '10.20.16.122', type: 'Laptop', os: 'Windows 11', owner: 'Wealth Management', user: 'emarsh', tier: 3, function: 'Financial advisor laptop, mostly on VPN' },
  { host: 'BR-112-TLR-03', ip: '10.41.12.23', type: 'Teller workstation', os: 'Windows 10 IoT', owner: 'Retail Banking', tier: 3, function: 'Branch 112 teller station, locked down' },
];
