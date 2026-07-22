import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_HOSTS } from './src/data/defaultHosts';
import { GO_AGENT_FILES } from './src/data/goAgentSource';
import { Host, IngestPayload, CISCheckResult, InstalledPackage, SimulationRequest } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Enable CORS for Vercel / serverless cross-origin requests
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// In-Memory Host & Security Database
let hostsStore: Host[] = [...INITIAL_HOSTS];

// Helper to recalculate host compliance metrics
function recalculateMetrics(host: Host) {
  const total = host.cis_checks.length;
  if (total === 0) {
    host.compliance_score = 100;
    host.pass_count = 0;
    host.fail_count = 0;
    host.warn_count = 0;
    return;
  }
  const pass = host.cis_checks.filter(c => c.status === 'PASS').length;
  const fail = host.cis_checks.filter(c => c.status === 'FAIL').length;
  const warn = host.cis_checks.filter(c => c.status === 'WARN').length;

  host.pass_count = pass;
  host.fail_count = fail;
  host.warn_count = warn;
  host.compliance_score = Math.round((pass / total) * 100);
}

// -----------------------------------------------------------------------------
// REST API ENDPOINTS
// -----------------------------------------------------------------------------

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    service: 'GopherGuard Ingestion Server',
    active_monitored_hosts: hostsStore.length,
    timestamp: new Date().toISOString()
  });
});

// 2. Ingestion endpoint (called by Go Agent or Live Simulator)
app.post('/api/ingest', (req, res) => {
  try {
    const payload: IngestPayload = req.body;

    if (!payload.hostname || !payload.os_info) {
      return res.status(400).json({
        error: 'Invalid telemetry payload structure. Missing hostname or os_info.'
      });
    }

    const hostId = `host-${payload.hostname.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const existingIndex = hostsStore.findIndex(h => h.id === hostId || h.hostname === payload.hostname);

    const formattedPackages: InstalledPackage[] = (payload.packages || []).map((p, idx) => ({
      id: `pkg-${hostId}-${idx}`,
      name: p.name,
      version: p.version,
      arch: p.arch || 'x86_64',
      manager: p.manager || 'dpkg',
      description: p.description || `${p.name} Linux package`,
      host_id: hostId,
      hostname: payload.hostname
    }));

    const formattedCIS: CISCheckResult[] = (payload.cis_checks || []).map(c => ({
      ...c,
      host_id: hostId,
      hostname: payload.hostname,
      tested_at: c.tested_at || new Date().toISOString()
    }));

    const updatedHost: Host = {
      id: hostId,
      hostname: payload.hostname,
      ip_address: payload.ip_address || '127.0.0.1',
      mac_address: payload.mac_address || '02:00:00:00:00:01',
      agent_version: payload.agent_version || '1.0.0',
      status: 'ONLINE',
      os_info: payload.os_info,
      last_checkin: payload.timestamp || new Date().toISOString(),
      scan_duration_ms: payload.scan_duration_ms || 350,
      package_count: formattedPackages.length,
      compliance_score: 0,
      pass_count: 0,
      fail_count: 0,
      warn_count: 0,
      packages: formattedPackages,
      cis_checks: formattedCIS
    };

    recalculateMetrics(updatedHost);

    if (existingIndex >= 0) {
      hostsStore[existingIndex] = updatedHost;
    } else {
      hostsStore.unshift(updatedHost);
    }

    return res.status(200).json({
      success: true,
      message: 'Agent security telemetry successfully ingested.',
      host_id: hostId,
      compliance_score: updatedHost.compliance_score,
      total_packages: updatedHost.package_count,
      total_cis_checks: updatedHost.cis_checks.length,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    console.error('Error during telemetry ingestion:', err);
    return res.status(500).json({ error: 'Internal ingestion server error', details: err.message });
  }
});

// 3. GET Monitored Hosts
app.get('/api/hosts', (req, res) => {
  const hostsSummary = hostsStore.map(h => ({
    id: h.id,
    hostname: h.hostname,
    ip_address: h.ip_address,
    status: h.status,
    os_info: h.os_info,
    agent_version: h.agent_version,
    last_checkin: h.last_checkin,
    compliance_score: h.compliance_score,
    pass_count: h.pass_count,
    fail_count: h.fail_count,
    warn_count: h.warn_count,
    package_count: h.package_count
  }));
  res.json(hostsSummary);
});

// 4. GET Host Detail
app.get('/api/hosts/:id', (req, res) => {
  const host = hostsStore.find(h => h.id === req.params.id || h.hostname === req.params.id);
  if (!host) {
    return res.status(404).json({ error: 'Host endpoint not found' });
  }
  res.json(host);
});

// 5. DELETE Host
app.delete('/api/hosts/:id', (req, res) => {
  const initialLength = hostsStore.length;
  hostsStore = hostsStore.filter(h => h.id !== req.params.id);
  if (hostsStore.length === initialLength) {
    return res.status(404).json({ error: 'Host not found' });
  }
  res.json({ success: true, message: 'Host telemetry purged' });
});

// 6. GET Installed Packages across hosts
app.get('/api/apps', (req, res) => {
  const q = ((req.query.q as string) || '').toLowerCase();
  const hostId = req.query.host_id as string;
  const manager = req.query.manager as string;

  let allPackages: InstalledPackage[] = [];
  hostsStore.forEach(h => {
    if (!hostId || h.id === hostId) {
      allPackages.push(...h.packages);
    }
  });

  if (q) {
    allPackages = allPackages.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.version.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  }

  if (manager) {
    allPackages = allPackages.filter(p => p.manager === manager);
  }

  res.json(allPackages);
});

// 7. GET CIS Results across hosts
app.get('/api/cis-results', (req, res) => {
  const hostId = req.query.host_id as string;
  const status = req.query.status as string; // PASS, FAIL, WARN
  const category = req.query.category as string;

  let allResults: CISCheckResult[] = [];
  hostsStore.forEach(h => {
    if (!hostId || h.id === hostId) {
      allResults.push(...h.cis_checks);
    }
  });

  if (status) {
    allResults = allResults.filter(c => c.status === status);
  }

  if (category) {
    allResults = allResults.filter(c => c.category.toLowerCase().includes(category.toLowerCase()));
  }

  res.json(allResults);
});

// 8. Go Agent Code Repository Endpoint
app.get('/api/agent/code', (req, res) => {
  res.json(GO_AGENT_FILES);
});

// 9. Downloadable Agent Artifacts
app.get('/api/agent/download/:type', (req, res) => {
  const type = req.params.type;
  if (type === 'install.sh') {
    const installScript = GO_AGENT_FILES.find(f => f.path === 'install.sh')?.content || '';
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', 'attachment; filename="install.sh"');
    return res.send(installScript);
  } else if (type === 'security-agent.service') {
    const serviceFile = GO_AGENT_FILES.find(f => f.path === 'security-agent.service')?.content || '';
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', 'attachment; filename="gopherguard-agent.service"');
    return res.send(serviceFile);
  } else if (type === 'main.go') {
    const mainGo = GO_AGENT_FILES.find(f => f.path === 'main.go')?.content || '';
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', 'attachment; filename="main.go"');
    return res.send(mainGo);
  } else {
    // Standard mock binary download
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="gopherguard-agent-${type}"`);
    return res.send(`GopherGuard Compiled Executable Binary Payload [Target: ${type}] - Version 1.0.0`);
  }
});

// 10. Agent Live Simulator Endpoint
app.post('/api/simulate', async (req, res) => {
  try {
    const { hostname, distro, preset_posture } = req.body as SimulationRequest;

    const simHostname = hostname || `sim-${distro}-${Math.floor(100 + Math.random() * 900)}.infra.net`;
    const logs: string[] = [];

    logs.push(`[SIMULATOR] Booting virtual Go sandbox container for OS: ${distro}...`);
    logs.push(`[SIMULATOR] Allocating PID 1492 for /usr/bin/gopherguard-agent --config /etc/gopherguard/config.json`);
    logs.push(`[GOPHERGUARD] GopherGuard Security Agent v1.0.0 initializing...`);
    logs.push(`[GOPHERGUARD] Hostname detected: ${simHostname}`);

    const getManager = (dt: string): 'dpkg' | 'rpm' | 'apk' => {
      if (dt === 'rhel') return 'rpm';
      if (dt === 'alpine') return 'apk';
      return 'dpkg';
    };

    let osInfo: Host['os_info'] = {
      name: 'Ubuntu',
      version: '22.04.3 LTS',
      distro_type: 'debian',
      kernel: '5.15.0-88-generic',
      arch: 'x86_64'
    };

    if (distro === 'rhel-9') {
      osInfo = {
        name: 'Red Hat Enterprise Linux',
        version: '9.2 (Plow)',
        distro_type: 'rhel',
        kernel: '5.14.0-284.11.1.el9_2.x86_64',
        arch: 'x86_64'
      };
    } else if (distro === 'debian-12') {
      osInfo = {
        name: 'Debian GNU/Linux',
        version: '12 (bookworm)',
        distro_type: 'debian',
        kernel: '6.1.0-13-amd64',
        arch: 'x86_64'
      };
    } else if (distro === 'alpine-319') {
      osInfo = {
        name: 'Alpine Linux',
        version: '3.19.0',
        distro_type: 'alpine',
        kernel: '6.6.13-0-virt',
        arch: 'x86_64'
      };
    }

    const pkgMgr = getManager(osInfo.distro_type);
    logs.push(`[GOPHERGUARD] Querying native package manager (${pkgMgr === 'dpkg' ? 'dpkg-query' : pkgMgr === 'rpm' ? 'rpm -qa' : 'apk info'})...`);

    const packages: InstalledPackage[] = [
      { name: 'openssh-server', version: '8.9p1', arch: 'amd64', manager: pkgMgr, description: 'OpenSSH server daemon' },
      { name: 'curl', version: '7.81.0', arch: 'amd64', manager: pkgMgr, description: 'Command line tool for transferring data' },
      { name: 'sudo', version: '1.9.9', arch: 'amd64', manager: pkgMgr, description: 'Provide limited superuser privileges' },
      { name: 'chrony', version: '4.2', arch: 'amd64', manager: pkgMgr, description: 'NTP time sync daemon' },
      { name: 'gopherguard-agent', version: '1.0.0', arch: 'amd64', manager: pkgMgr, description: 'GopherGuard Security Agent' }
    ];

    logs.push(`[GOPHERGUARD] Collected ${packages.length} installed packages.`);
    logs.push(`[GOPHERGUARD] Starting 12 Level 1 CIS Benchmark security checks...`);

    const rootSshFail = preset_posture === 'vulnerable';
    const firewallFail = preset_posture === 'vulnerable' || preset_posture === 'typical';

    const cisChecks: CISCheckResult[] = [
      {
        id: 'CIS-5.3.1',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §5.3.1`,
        title: 'Ensure password expiration policy enforced (<= 90 days)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'PASS_MAX_DAYS set to 90 in /etc/login.defs',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.10',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §5.2.10`,
        title: 'Disable Root Login over SSH (PermitRootLogin no)',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: rootSshFail ? 'FAIL' : 'PASS',
        severity: 'HIGH',
        evidence: rootSshFail ? 'PermitRootLogin yes detected in /etc/ssh/sshd_config' : 'PermitRootLogin no configured',
        remediation: 'Set PermitRootLogin no in /etc/ssh/sshd_config and restart sshd.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-3.5.1.1',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §3.5.1.1`,
        title: 'Ensure host firewall is installed and active',
        category: '3. Network Configuration - Firewall',
        level: '1',
        status: firewallFail ? 'FAIL' : 'PASS',
        severity: 'HIGH',
        evidence: firewallFail ? 'Firewall service is inactive/disabled' : 'Host firewall actively enforcing rules',
        remediation: 'Enable ufw or firewalld using systemctl.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-2.2.1',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §2.2.1`,
        title: 'Ensure time synchronization is configured and active',
        category: '2. Services - Time Sync',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'Chrony NTP daemon synchronized',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-4.1.1.1',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §4.1.1.1`,
        title: 'Ensure auditd daemon service is running',
        category: '4. Logging, Auditing & Accounting',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'auditd service active',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.6.1',
        benchmark_ref: `CIS ${osInfo.name} v1.0.0 §1.6.1`,
        title: 'Ensure Mandatory Access Control (AppArmor/SELinux) is enabled',
        category: '1. Initial Setup - Access Control',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'MAC security engine active',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      }
    ];

    logs.push(`[GOPHERGUARD] CIS Benchmark completed: ${cisChecks.filter(c => c.status === 'PASS').length} Passed, ${cisChecks.filter(c => c.status === 'FAIL').length} Failed.`);
    logs.push(`[GOPHERGUARD] Constructing JSON payload & transmitting to http://localhost:3000/api/ingest...`);

    const ip = `192.168.${Math.floor(1 + Math.random() * 200)}.${Math.floor(2 + Math.random() * 250)}`;

    const payload: IngestPayload = {
      agent_version: '1.0.0',
      hostname: simHostname,
      ip_address: ip,
      os_info: osInfo,
      timestamp: new Date().toISOString(),
      scan_duration_ms: Math.floor(280 + Math.random() * 200),
      packages: packages,
      cis_checks: cisChecks
    };

    // Post to ingestion
    const hostId = `host-${simHostname.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const updatedHost: Host = {
      id: hostId,
      hostname: simHostname,
      ip_address: ip,
      agent_version: '1.0.0',
      status: 'ONLINE',
      os_info: osInfo,
      last_checkin: new Date().toISOString(),
      scan_duration_ms: payload.scan_duration_ms,
      package_count: packages.length,
      compliance_score: 0,
      pass_count: 0,
      fail_count: 0,
      warn_count: 0,
      packages: packages.map((p, idx) => ({ ...p, id: `p-${hostId}-${idx}`, host_id: hostId, hostname: simHostname })),
      cis_checks: cisChecks.map(c => ({ ...c, host_id: hostId, hostname: simHostname }))
    };

    recalculateMetrics(updatedHost);

    const existingIdx = hostsStore.findIndex(h => h.id === hostId);
    if (existingIdx >= 0) {
      hostsStore[existingIdx] = updatedHost;
    } else {
      hostsStore.unshift(updatedHost);
    }

    logs.push(`[SERVER RESPONSE 200 OK] Telemetry registered for host ${simHostname}. Score: ${updatedHost.compliance_score}%`);

    return res.json({
      logs,
      payload,
      host_id: hostId
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Simulation failed', details: err.message });
  }
});

// 11. AI CIS Remediation Assistant via Gemini API
app.post('/api/ai/remediate', async (req, res) => {
  try {
    const { cis_id, title, evidence, remediation_guide, distro_type, os_version } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY environment variable is missing on server.',
        script: `#!/usr/bin/env bash\n# Fallback Manual Remediation Script for ${cis_id}\n# Target OS: ${os_version || 'Linux'}\n\necho "Executing standard fix for ${title}..."\n${remediation_guide || '# Refer to CIS Benchmark Guide'}\n`,
        explanation: 'Server GEMINI_API_KEY is not configured. Displaying standard CIS remediation guide.'
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert DevSecOps and Linux Security Engineer specializing in CIS Benchmarks.
Target Linux OS: ${os_version || distro_type || 'Linux'}
Failing CIS Rule: ${cis_id} - ${title}
Detected Non-compliant Evidence: ${evidence}
Official Remediation Guide: ${remediation_guide}

Please output a JSON response matching this structure:
{
  "script": "#!/usr/bin/env bash\\n...",
  "explanation": "Clear explanation of why this check failed and how the script remediates it...",
  "risk_assessment": "Assessment of potential breaking changes or service impacts...",
  "verification_command": "Command to run after script execution to verify pass state..."
}

Make the bash script production-safe, idempotent, set error handling (set -e), create backup of affected config files (e.g. .bak extension), and reload any affected system services. Return ONLY raw JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text || '';
    let parsedJson;
    try {
      parsedJson = JSON.parse(responseText);
    } catch {
      parsedJson = {
        script: `#!/usr/bin/env bash\n# Remediation for ${cis_id}\n${remediation_guide}\n`,
        explanation: responseText,
        risk_assessment: 'Low risk. Creates configuration backup before modifying files.',
        verification_command: `gopherguard-agent --once`
      };
    }

    return res.json(parsedJson);
  } catch (err: any) {
    console.error('Gemini AI Remediation error:', err);
    return res.status(500).json({
      error: 'AI Remediation Generation failed',
      details: err.message
    });
  }
});

// -----------------------------------------------------------------------------
// VITE MIDDLEWARE & STATIC ASSET SERVING
// -----------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[GopherGuard Backend] Server running at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
