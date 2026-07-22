import { Host } from '../types';

export const INITIAL_HOSTS: Host[] = [
  {
    id: 'host-ubuntu-01',
    hostname: 'prod-ubnt-app-01.infra.internal',
    ip_address: '10.240.0.12',
    mac_address: '02:42:ac:11:00:02',
    agent_version: '1.0.0',
    status: 'ONLINE',
    os_info: {
      name: 'Ubuntu',
      version: '22.04.3 LTS (Jammy Jellyfish)',
      distro_type: 'debian',
      kernel: '5.15.0-88-generic',
      arch: 'x86_64'
    },
    last_checkin: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    scan_duration_ms: 385,
    package_count: 8,
    compliance_score: 83, // 10 pass out of 12
    pass_count: 10,
    fail_count: 2,
    warn_count: 0,
    packages: [
      { id: 'p1', name: 'openssh-server', version: '1:8.9p1-3ubuntu0.4', arch: 'amd64', manager: 'dpkg', description: 'secure shell (SSH) server' },
      { id: 'p2', name: 'ufw', version: '0.36.1-4build1', arch: 'all', manager: 'dpkg', description: 'program for managing a netfilter firewall' },
      { id: 'p3', name: 'auditd', version: '1:3.0.7-1ubuntu1', arch: 'amd64', manager: 'dpkg', description: 'User space tools for Linux audit framework' },
      { id: 'p4', name: 'chrony', version: '4.2-2ubuntu1', arch: 'amd64', manager: 'dpkg', description: 'NTP client and server' },
      { id: 'p5', name: 'apparmor', version: '3.0.4-2ubuntu2.2', arch: 'amd64', manager: 'dpkg', description: 'user-space parser utility for AppArmor' },
      { id: 'p6', name: 'nginx', version: '1.18.0-6ubuntu14.4', arch: 'amd64', manager: 'dpkg', description: 'small, powerful, scalable web/proxy server' },
      { id: 'p7', name: 'libssl3', version: '3.0.2-0ubuntu1.12', arch: 'amd64', manager: 'dpkg', description: 'Secure Sockets Layer toolkit - shared libraries' },
      { id: 'p8', name: 'gopherguard-agent', version: '1.0.0', arch: 'amd64', manager: 'dpkg', description: 'GopherGuard Linux Security Agent & CIS Auditor' }
    ],
    cis_checks: [
      {
        id: 'CIS-5.3.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §5.3.1',
        title: 'Ensure password expiration and maximum age policy enforced (<= 90 days)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'PASS_MAX_DAYS set to 90 in /etc/login.defs',
        remediation: 'Compliant. PASS_MAX_DAYS is within recommended <= 90 days threshold.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.10',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §5.2.10',
        title: 'Disable Root Login over SSH (PermitRootLogin no)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'FAIL',
        severity: 'HIGH',
        evidence: 'Found PermitRootLogin yes on line 34 of /etc/ssh/sshd_config',
        remediation: 'Edit /etc/ssh/sshd_config, change "PermitRootLogin yes" to "PermitRootLogin no", and run "systemctl reload sshd".',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.1.1.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §1.1.1.1',
        title: 'Ensure mounting of unused cramfs filesystem is disabled',
        category: '1. Initial Setup - Filesystems',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'cramfs module disabled via /etc/modprobe.d/cramfs.conf: "install cramfs /bin/true"',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-3.5.1.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §3.5.1.1',
        title: 'Ensure host firewall is installed and active (UFW or Firewalld)',
        category: '3. Network Configuration - Firewall',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'UFW status is active with active rules for port 22/tcp and 443/tcp',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-2.2.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §2.2.1',
        title: 'Ensure NTP or chrony time synchronization is configured and active',
        category: '2. Services - Time Sync',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'Chrony service active, synchronized to pool.ntp.org (stratum 2)',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-4.1.1.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §4.1.1.1',
        title: 'Ensure auditd audit daemon service is running and enabled',
        category: '4. Logging, Auditing & Accounting',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'systemctl is-active auditd returned "active"',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.6.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §1.6.1',
        title: 'Ensure AppArmor Mandatory Access Control is enabled',
        category: '1. Initial Setup - Access Control',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'aa-status: 48 profiles loaded, 48 profiles in enforce mode',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-6.1.10',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §6.1.10',
        title: 'Ensure no world-writable files exist on system partitions',
        category: '6. System Maintenance & File Permissions',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'find scan completed with 0 world-writable files identified',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.7.1.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §1.7.1.1',
        title: 'Ensure GDM / Desktop automatic login is disabled',
        category: '1. Initial Setup - User Interface',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'No automatic login directives present in /etc/gdm3/custom.conf',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.4.1',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §1.4.1',
        title: 'Ensure bootloader password protection is configured in GRUB2',
        category: '1. Initial Setup - Bootloader',
        level: '1',
        status: 'FAIL',
        severity: 'HIGH',
        evidence: 'grub.cfg lacks password_pbkdf2 hash directive',
        remediation: 'Generate password hash using grub-mkpasswd-pbkdf2 and configure superusers in /etc/grub.d/40_custom.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.2',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §5.2.2',
        title: 'Ensure SSH Protocol 2 and strong modern Ciphers configured',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'Explicit Ciphers chacha20-poly1305@openssh.com set in sshd_config',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.1.21',
        benchmark_ref: 'CIS Ubuntu 22.04 LTS v1.0.0 §1.1.21',
        title: 'Ensure /tmp is mounted with nodev, nosuid, and noexec options',
        category: '1. Initial Setup - Filesystems',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'mount | grep /tmp: rw,nosuid,nodev,noexec',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      }
    ]
  },
  {
    id: 'host-rhel-02',
    hostname: 'db-rhel9-node-02.cloud.internal',
    ip_address: '10.240.4.88',
    mac_address: '52:54:00:12:34:56',
    agent_version: '1.0.0',
    status: 'ONLINE',
    os_info: {
      name: 'Red Hat Enterprise Linux',
      version: '9.2 (Plow)',
      distro_type: 'rhel',
      kernel: '5.14.0-284.11.1.el9_2.x86_64',
      arch: 'x86_64'
    },
    last_checkin: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    scan_duration_ms: 410,
    package_count: 7,
    compliance_score: 92, // 11 pass out of 12
    pass_count: 11,
    fail_count: 1,
    warn_count: 0,
    packages: [
      { id: 'r1', name: 'openssh-server', version: '8.7p1-29.el9_2', arch: 'x86_64', manager: 'rpm', description: 'An open source implementation of SSH protocol version 2' },
      { id: 'r2', name: 'firewalld', version: '1.2.5-1.el9', arch: 'noarch', manager: 'rpm', description: 'A firewall daemon with D-BUS interface' },
      { id: 'r3', name: 'audit', version: '3.0.7-103.el9', arch: 'x86_64', manager: 'rpm', description: 'User space tools for Linux audit framework' },
      { id: 'r4', name: 'chrony', version: '4.3-1.el9', arch: 'x86_64', manager: 'rpm', description: 'An NTP client/server daemon' },
      { id: 'r5', name: 'selinux-policy', version: '38.1.11-2.el9', arch: 'noarch', manager: 'rpm', description: 'SELinux policy configuration' },
      { id: 'r6', name: 'postgresql-server', version: '13.10-1.el9', arch: 'x86_64', manager: 'rpm', description: 'The programs needed to create and run a PostgreSQL server' },
      { id: 'r7', name: 'gopherguard-agent', version: '1.0.0-1', arch: 'x86_64', manager: 'rpm', description: 'GopherGuard Linux Security Agent & CIS Auditor' }
    ],
    cis_checks: [
      {
        id: 'CIS-5.3.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §5.3.1',
        title: 'Ensure password expiration and maximum age policy enforced (<= 90 days)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'PASS_MAX_DAYS set to 60 in /etc/login.defs',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.10',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §5.2.10',
        title: 'Disable Root Login over SSH (PermitRootLogin no)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'PermitRootLogin no explicitly set in /etc/ssh/sshd_config.d/01-hardened.conf',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.1.1.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §1.1.1.1',
        title: 'Ensure mounting of unused cramfs filesystem is disabled',
        category: '1. Initial Setup - Filesystems',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'modprobe cramfs returned "install /bin/true"',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-3.5.1.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §3.5.1.1',
        title: 'Ensure host firewall is installed and active (UFW or Firewalld)',
        category: '3. Network Configuration - Firewall',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'firewall-cmd --state returned "running" with drop zone enforced',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-2.2.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §2.2.1',
        title: 'Ensure NTP or chrony time synchronization is configured and active',
        category: '2. Services - Time Sync',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'chronyd active, 4 NTP servers configured in /etc/chrony.conf',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-4.1.1.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §4.1.1.1',
        title: 'Ensure auditd audit daemon service is running and enabled',
        category: '4. Logging, Auditing & Accounting',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'auditd running (PID 842)',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.6.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §1.6.1',
        title: 'Ensure SELinux Mandatory Access Control is enabled in enforcing mode',
        category: '1. Initial Setup - Access Control',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'sestatus: SELinux status enabled, Current mode: enforcing',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-6.1.10',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §6.1.10',
        title: 'Ensure no world-writable files exist on system partitions',
        category: '6. System Maintenance & File Permissions',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'No world-writable files found across /var, /usr, /etc',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.7.1.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §1.7.1.1',
        title: 'Ensure GDM / Desktop automatic login is disabled',
        category: '1. Initial Setup - User Interface',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'Headless server installation - no GDM display manager installed',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.4.1',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §1.4.1',
        title: 'Ensure bootloader password protection is configured in GRUB2',
        category: '1. Initial Setup - Bootloader',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'GRUB superusers set and password_pbkdf2 hash validated in /boot/grub2/grub.cfg',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.2',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §5.2.2',
        title: 'Ensure SSH Protocol 2 and strong modern Ciphers configured',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'Crypto-policy set to DEFAULT with modern TLS/SSH ciphers',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.1.21',
        benchmark_ref: 'CIS RHEL 9 Benchmark v1.0.0 §1.1.21',
        title: 'Ensure /tmp is mounted with nodev, nosuid, and noexec options',
        category: '1. Initial Setup - Filesystems',
        level: '1',
        status: 'FAIL',
        severity: 'MEDIUM',
        evidence: '/tmp mounted with defaults, missing noexec flag',
        remediation: 'Edit /etc/fstab, append noexec to /tmp mount options, and remount via "mount -o remount,noexec /tmp".',
        tested_at: new Date().toISOString()
      }
    ]
  }
];
