export type HostStatus = 'ONLINE' | 'OFFLINE' | 'WARNING';

export interface OSInfo {
  name: string;          // e.g. "Ubuntu", "Red Hat Enterprise Linux"
  version: string;       // e.g. "22.04.3 LTS", "9.2"
  distro_type: 'debian' | 'rhel' | 'alpine' | 'arch'; // package manager family
  kernel: string;        // e.g. "5.15.0-88-generic"
  arch: string;          // e.g. "x86_64", "aarch64"
}

export interface InstalledPackage {
  id?: string;
  name: string;
  version: string;
  arch: string;
  manager: 'dpkg' | 'rpm' | 'apk' | 'pacman';
  description?: string;
  install_date?: string;
  host_id?: string;
  hostname?: string;
}

export type CISStatus = 'PASS' | 'FAIL' | 'WARN';
export type CISSeverity = 'HIGH' | 'MEDIUM' | 'LOW';

export interface CISCheckResult {
  id: string;            // e.g. "CIS-5.2.10"
  benchmark_ref: string; // e.g. "CIS Ubuntu 22.04 LTS v1.0.0 §5.2.10"
  title: string;         // e.g. "Disable SSH Root Login"
  category: string;      // e.g. "5. Access, Authentication & Authorization"
  level: '1' | '2';
  status: CISStatus;
  severity: CISSeverity;
  evidence: string;      // e.g. "PermitRootLogin no configured in /etc/ssh/sshd_config"
  remediation: string;   // Command/guide to remediate
  tested_at: string;
  host_id?: string;
  hostname?: string;
}

export interface Host {
  id: string;
  hostname: string;
  ip_address: string;
  mac_address?: string;
  agent_version: string;
  status: HostStatus;
  os_info: OSInfo;
  last_checkin: string;
  scan_duration_ms: number;
  package_count: number;
  compliance_score: number; // 0 - 100%
  pass_count: number;
  fail_count: number;
  warn_count: number;
  packages: InstalledPackage[];
  cis_checks: CISCheckResult[];
}

export interface IngestPayload {
  agent_version: string;
  hostname: string;
  ip_address: string;
  mac_address?: string;
  os_info: OSInfo;
  timestamp: string;
  scan_duration_ms: number;
  packages: InstalledPackage[];
  cis_checks: CISCheckResult[];
}

export interface AgentSourceFile {
  path: string;
  language: string;
  description: string;
  content: string;
}

export interface SimulationRequest {
  hostname: string;
  distro: 'ubuntu-2204' | 'rhel-9' | 'debian-12' | 'alpine-319';
  ip_address?: string;
  preset_posture?: 'hardened' | 'typical' | 'vulnerable';
}

export interface SimulationResult {
  logs: string[];
  payload: IngestPayload;
  host_id: string;
}

export interface AIRemediationRequest {
  cis_id: string;
  title: string;
  evidence: string;
  remediation_guide: string;
  distro_type: string;
  os_version: string;
}

export interface AIRemediationResponse {
  script: string;
  explanation: string;
  risk_assessment: string;
  verification_command: string;
}
