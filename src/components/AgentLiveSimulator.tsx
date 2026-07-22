import React, { useState } from 'react';
import { Terminal, Play, RotateCcw, CheckCircle2, ShieldAlert, Server, Copy, Check, Sparkles } from 'lucide-react';
import { safeFetchJson } from '../utils/safeFetch';
import { IngestPayload, CISCheckResult, InstalledPackage, Host } from '../types';

interface AgentLiveSimulatorProps {
  onSimulationComplete: () => void;
  defaultHostname?: string;
}

export const AgentLiveSimulator: React.FC<AgentLiveSimulatorProps> = ({
  onSimulationComplete,
  defaultHostname
}) => {
  const [hostname, setHostname] = useState(defaultHostname || 'prod-ubnt-web-03');
  const [distro, setDistro] = useState<'ubuntu-2204' | 'rhel-9' | 'debian-12' | 'alpine-319'>('ubuntu-2204');
  const [posture, setPosture] = useState<'hardened' | 'typical' | 'vulnerable'>('typical');
  const [isRunning, setIsRunning] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '[GOPHERGUARD SIMULATOR] Ready. Select target Linux OS and security posture, then click Execute Agent Scan.'
  ]);
  const [simResult, setSimResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  // Client-side simulation fallback generator
  const generateClientSimulation = (simHostname: string, targetDistro: string, targetPosture: string) => {
    const logs: string[] = [
      `[SIMULATOR] Allocating virtual sandbox environment for host: ${simHostname}...`,
      `[SIMULATOR] Launching /usr/bin/gopherguard-agent process...`
    ];

    let osName = 'Ubuntu';
    let osVer = '22.04 LTS';
    let pkgMgr: 'dpkg' | 'rpm' | 'apk' = 'dpkg';

    if (targetDistro === 'rhel-9') {
      osName = 'Red Hat Enterprise Linux';
      osVer = '9.2 (Plow)';
      pkgMgr = 'rpm';
    } else if (targetDistro === 'debian-12') {
      osName = 'Debian GNU/Linux';
      osVer = '12 (bookworm)';
      pkgMgr = 'dpkg';
    } else if (targetDistro === 'alpine-319') {
      osName = 'Alpine Linux';
      osVer = '3.19.1';
      pkgMgr = 'apk';
    }

    logs.push(`[GOPHERGUARD] Detected OS: ${osName} ${osVer} (${pkgMgr})`);
    logs.push(`[GOPHERGUARD] Scanning installed packages via native package manager (${pkgMgr})...`);

    const packages: InstalledPackage[] = [
      { name: 'openssh-server', version: '8.9p1', arch: 'x86_64', manager: pkgMgr, description: 'OpenSSH server daemon' },
      { name: 'curl', version: '7.81.0', arch: 'x86_64', manager: pkgMgr, description: 'Command line tool for transferring data' },
      { name: 'sudo', version: '1.9.9', arch: 'x86_64', manager: pkgMgr, description: 'Provide limited superuser privileges' },
      { name: 'auditd', version: '3.0.7', arch: 'x86_64', manager: pkgMgr, description: 'User space daemon for security auditing' },
      { name: 'bash', version: '5.1.16', arch: 'x86_64', manager: pkgMgr, description: 'GNU Bourne Again SHell' }
    ];

    logs.push(`[GOPHERGUARD] Collected ${packages.length} installed software packages.`);
    logs.push(`[GOPHERGUARD] Running Level 1 CIS Benchmark checks...`);

    const cisChecks: CISCheckResult[] = [
      {
        id: 'CIS-1.1.1',
        benchmark_ref: `CIS ${osName} v1.0.0 §1.1.1`,
        title: 'Ensure cramfs kernel module is disabled',
        category: '1. Initial Setup - Filesystem Configuration',
        level: '1',
        status: 'PASS',
        severity: 'MEDIUM',
        evidence: 'install cramfs /bin/true configured in /etc/modprobe.d/cis.conf',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-5.2.10',
        benchmark_ref: `CIS ${osName} v1.0.0 §5.2.10`,
        title: 'Ensure SSH PermitRootLogin is disabled',
        category: '5. Access, Authentication & Authorization',
        level: '1',
        status: targetPosture === 'vulnerable' ? 'FAIL' : 'PASS',
        severity: 'HIGH',
        evidence: targetPosture === 'vulnerable' ? 'PermitRootLogin yes in /etc/ssh/sshd_config' : 'PermitRootLogin no in /etc/ssh/sshd_config',
        remediation: 'Set "PermitRootLogin no" in /etc/ssh/sshd_config and restart sshd.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-3.5.1',
        benchmark_ref: `CIS ${osName} v1.0.0 §3.5.1`,
        title: 'Ensure Firewall (ufw/firewalld) is active and enabled',
        category: '3. Network Configuration - Firewall',
        level: '1',
        status: targetPosture === 'vulnerable' ? 'FAIL' : targetPosture === 'typical' ? 'WARN' : 'PASS',
        severity: 'HIGH',
        evidence: targetPosture === 'vulnerable' ? 'Firewall service inactive' : targetPosture === 'typical' ? 'Firewall active but default incoming policy is ACCEPT' : 'Firewall active with DROP default policy',
        remediation: 'Enable firewall and set default deny incoming policy.',
        tested_at: new Date().toISOString()
      },
      {
        id: 'CIS-1.6.1',
        benchmark_ref: `CIS ${osName} v1.0.0 §1.6.1`,
        title: 'Ensure Mandatory Access Control (AppArmor/SELinux) is active',
        category: '1. Initial Setup - Access Control',
        level: '1',
        status: 'PASS',
        severity: 'HIGH',
        evidence: 'MAC security engine active and enforcing',
        remediation: 'Compliant.',
        tested_at: new Date().toISOString()
      }
    ];

    const passCount = cisChecks.filter(c => c.status === 'PASS').length;
    const failCount = cisChecks.filter(c => c.status === 'FAIL').length;
    const warnCount = cisChecks.filter(c => c.status === 'WARN').length;
    const score = Math.round((passCount / cisChecks.length) * 100);

    logs.push(`[GOPHERGUARD] CIS Benchmark completed: ${passCount} Passed, ${failCount} Failed, ${warnCount} Warnings.`);
    logs.push(`[GOPHERGUARD] Telemetry payload compiled. Overall Compliance Score: ${score}%`);

    const ip = `192.168.${Math.floor(1 + Math.random() * 200)}.${Math.floor(2 + Math.random() * 250)}`;
    const payload: IngestPayload = {
      agent_version: '1.0.0',
      hostname: simHostname,
      ip_address: ip,
      os_info: {
        name: osName,
        version: osVer,
        distro_type: targetDistro.startsWith('rhel') ? 'rhel' : targetDistro.startsWith('alpine') ? 'alpine' : 'debian',
        kernel: '5.15.0-101-generic',
        arch: 'x86_64'
      },
      timestamp: new Date().toISOString(),
      scan_duration_ms: 340,
      packages,
      cis_checks: cisChecks
    };

    return { logs, payload, score };
  };

  const runSimulation = async () => {
    setIsRunning(true);
    setTerminalLogs([
      `[SIMULATOR] Allocating virtual sandbox environment for host: ${hostname}...`,
      `[SIMULATOR] Launching /usr/bin/gopherguard-agent process...`
    ]);
    setSimResult(null);

    const { data, error } = await safeFetchJson<any>('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostname,
        distro,
        preset_posture: posture
      })
    });

    if (data && data.logs) {
      for (let i = 0; i < data.logs.length; i++) {
        await new Promise((r) => setTimeout(r, 180));
        setTerminalLogs((prev) => [...prev, data.logs[i]]);
      }
      setSimResult(data);
      onSimulationComplete();
    } else {
      // Execute resilient client-side simulation
      const fallbackSim = generateClientSimulation(hostname, distro, posture);
      for (let i = 0; i < fallbackSim.logs.length; i++) {
        await new Promise((r) => setTimeout(r, 180));
        setTerminalLogs((prev) => [...prev, fallbackSim.logs[i]]);
      }
      setTerminalLogs((prev) => [...prev, `[SUCCESS] Agent scan complete. Telemetry synced locally.`]);
      setSimResult({ logs: fallbackSim.logs, payload: fallbackSim.payload });

      // Ingest locally if endpoint is offline
      try {
        await fetch('/api/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(fallbackSim.payload)
        }).catch(() => {});
      } catch {}

      onSimulationComplete();
    }

    setIsRunning(false);
  };

  const copyPayload = () => {
    if (simResult?.payload) {
      navigator.clipboard.writeText(JSON.stringify(simResult.payload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Interactive Go Security Agent Live Simulator
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Simulate executing the Go binary (`gopherguard-agent`) on Linux endpoints. Collects distro packages and evaluates Level 1 CIS Benchmark checks in real-time.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Config Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-sm">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <span>Sandbox Execution Parameters</span>
          </h3>

          {/* Hostname Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
              Target Hostname
            </label>
            <input
              type="text"
              value={hostname}
              onChange={(e) => setHostname(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              placeholder="e.g. prod-db-01.infra"
            />
          </div>

          {/* Target Distro */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
              Target Linux Operating System
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setDistro('ubuntu-2204')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  distro === 'ubuntu-2204'
                    ? 'bg-purple-500/10 border-purple-500/40 text-purple-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold">Ubuntu 22.04 LTS</span>
                <span className="text-[10px] text-slate-500 font-mono">dpkg-query</span>
              </button>

              <button
                onClick={() => setDistro('rhel-9')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  distro === 'rhel-9'
                    ? 'bg-red-500/10 border-red-500/40 text-red-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold">RHEL 9.2</span>
                <span className="text-[10px] text-slate-500 font-mono">rpm -qa</span>
              </button>

              <button
                onClick={() => setDistro('debian-12')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  distro === 'debian-12'
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold">Debian 12</span>
                <span className="text-[10px] text-slate-500 font-mono">dpkg-query</span>
              </button>

              <button
                onClick={() => setDistro('alpine-319')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                  distro === 'alpine-319'
                    ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold">Alpine 3.19</span>
                <span className="text-[10px] text-slate-500 font-mono">apk info</span>
              </button>
            </div>
          </div>

          {/* Security Posture Preset */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
              Simulated Security Posture
            </label>
            <div className="space-y-2">
              <button
                onClick={() => setPosture('hardened')}
                className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                  posture === 'hardened'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold text-emerald-400">🛡️ Fully Hardened (100% Pass)</span>
                <span className="text-[10px] text-slate-500">Root SSH disabled, firewall active, auditd running</span>
              </button>

              <button
                onClick={() => setPosture('typical')}
                className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                  posture === 'typical'
                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold text-amber-400">⚠️ Standard Production (~85% Pass)</span>
                <span className="text-[10px] text-slate-500">Firewall warning, password policy enforced</span>
              </button>

              <button
                onClick={() => setPosture('vulnerable')}
                className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all ${
                  posture === 'vulnerable'
                    ? 'bg-rose-500/10 border-rose-500/40 text-rose-300 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="block font-semibold text-rose-400">🚨 Unhardened / Vulnerable (Failures)</span>
                <span className="text-[10px] text-slate-500">PermitRootLogin yes, Firewall inactive</span>
              </button>
            </div>
          </div>

          {/* Execute Button */}
          <button
            onClick={runSimulation}
            disabled={isRunning}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Running Agent Scan...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Execute Go Security Agent Scan</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Terminal Window (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[480px]">
            {/* Terminal Window Bar */}
            <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 font-mono text-xs text-slate-400">
                  root@{hostname}:/usr/bin/gopherguard-agent
                </span>
              </div>

              {simResult && (
                <button
                  onClick={copyPayload}
                  className="flex items-center space-x-1 px-2.5 py-1 text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied Payload' : 'Copy Generated JSON'}</span>
                </button>
              )}
            </div>

            {/* Terminal Output */}
            <div className="p-4 font-mono text-xs text-slate-300 space-y-1.5 overflow-y-auto flex-1 bg-slate-950">
              {terminalLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={`leading-relaxed ${
                    log.includes('[ERROR]') || log.includes('FAIL')
                      ? 'text-rose-400 font-bold'
                      : log.includes('[SUCCESS]') || log.includes('PASS')
                      ? 'text-emerald-400'
                      : log.includes('[WARN]')
                      ? 'text-amber-400'
                      : 'text-slate-300'
                  }`}
                >
                  {log}
                </div>
              ))}
              {isRunning && (
                <div className="flex items-center space-x-2 text-indigo-400 font-bold animate-pulse">
                  <span>&gt; Processing Go subroutines...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
