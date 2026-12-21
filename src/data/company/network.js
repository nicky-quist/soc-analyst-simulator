// Network map: segments, what lives there, what may talk to what

export const SEGMENTS = [
  { cidr: '10.20.2.0/24', name: 'DMZ', site: 'DC1', holds: 'Internet-facing web servers (WEB-PROD-*), the mail relay, the document portal', reach: 'Inbound from the CDN only; outbound to named app servers' },
  { cidr: '10.20.4.0/24', name: 'Server management', site: 'DC1', holds: 'The admin jump host (10.20.4.11) and out-of-band management', reach: 'The only path for SSH and RDP into servers' },
  { cidr: '10.20.5.0/24', name: 'Linux production', site: 'DC1', holds: 'Database and application servers (db-prod-*, app-prod-*)', reach: 'SSH only from the jump host' },
  { cidr: '10.20.6.0/24', name: 'Windows servers', site: 'DC1', holds: 'File servers (FS-*), app servers (APP-SVC-*), the RMM-managed estate', reach: 'SMB from user networks to named shares only' },
  { cidr: '10.20.8.0/24', name: 'Identity core', site: 'DC1', holds: 'Domain controllers DC1-AD-01/02, the Entra Connect server, the PKI', reach: 'Tier 0: admins through the PAM vault only' },
  { cidr: '10.20.9.0/24', name: 'Security tools', site: 'DC1', holds: 'The Qualys scanner (vulnscan-01, 10.20.9.14), Splunk forwarders, the PAM vault', reach: 'Allowed to reach everything it scans or collects from' },
  { cidr: '10.20.12.0/22', name: 'HQ users, floors 1–4', site: 'HQ', holds: 'Workstations and laptops for Finance, Marketing, Legal and HR', reach: 'Internet through the proxy; no direct server admin' },
  { cidr: '10.20.16.0/21', name: 'HQ users, floors 5–9', site: 'HQ', holds: 'Workstations and laptops for IT, Lending, Sales and Engineering', reach: 'Internet through the proxy; no direct server admin' },
  { cidr: '10.20.30.0/24', name: 'Backup', site: 'DC1', holds: 'BKP-SRV-01 (10.20.30.12) and the backup proxies', reach: 'Pulls from every server; sends nightly to the backup vendor' },
  { cidr: '10.20.31.0/24', name: 'Build agents', site: 'DC1', holds: 'BUILD-AGENT-* for the statements and document services', reach: 'The internal package registry, the signing service, staging' },
  { cidr: '10.20.33.0/24', name: 'CI runners', site: 'DC1', holds: 'Self-hosted GitHub Actions runners (ci-runner-*)', reach: 'GitHub, the artifact store, the AWS deploy role' },
  { cidr: '10.20.41.0/24', name: 'Kubernetes nodes', site: 'AWS (peered)', holds: 'EKS worker nodes for the payments and mobile APIs', reach: 'Peered to DC1 for the core banking adapter' },
  { cidr: '10.30.0.0/16', name: 'AWS production VPC', site: 'AWS', holds: 'The data platform, the ETL instances, statements processing', reach: 'Private endpoints to S3; NAT for outbound' },
  { cidr: '10.40.0.0/14', name: 'Branches', site: 'Branches', holds: 'One /24 per branch: teller workstations, printers, the SD-WAN appliance', reach: 'Back to DC1 over SD-WAN only' },
  { cidr: '10.50.0.0/16', name: 'Operations Center', site: 'Charlotte', holds: 'Payments, wires, cards, the contact center, the service desk', reach: 'Wire system users sit on their own VLAN' },
  { cidr: '10.60.0.0/16', name: 'DC2 (disaster recovery)', site: 'Raleigh', holds: 'Warm standby copies of DC1', reach: 'Replication from DC1 only' },
  { cidr: '172.16.0.0/16', name: 'VPN clients', site: 'Remote', holds: 'Addresses handed to remote users', reach: 'Same as the user networks' },
  { cidr: '192.168.200.0/22', name: 'Guest Wi-Fi', site: 'HQ and branches', holds: 'Visitors and personal phones', reach: 'Internet only, isolated from everything above' },
];

// Public addresses the SOC should recognize
export const KNOWN_EXTERNAL = [
  { range: '194.36.108.0/26', owner: 'Coastal Trust Bank', what: 'Corporate VPN egress, EU point of presence (failover for US-East)' },
  { range: '203.0.113.25, 203.0.113.26', owner: 'NorthPoint IT Services', what: 'The only contracted addresses for the vendor\'s RMM sessions' },
];
