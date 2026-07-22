import React from 'react';
import { Host } from '../types';
import { Server, ShieldCheck, AlertTriangle, Package, CheckCircle2, XCircle, ArrowUpRight, Terminal, Clock, ShieldAlert, Cpu } from 'lucide-react';

interface OverviewDashboardProps {
  hosts: Host[];
  onSelectHost: (host: Host) => void;
  onNavigateTab: (tab: string) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  hosts,
  onSelectHost,
  onNavigateTab
}) => {
  const totalHosts = hosts.length;
  const primaryHost = hosts[0] || {
    id: '4f92-bd01-9a2c',
    hostname: 'prod-ubnt-web-01',
    ip_address: '10.240.0.12',
    os_info: { name: 'Ubuntu 22.04.3 LTS', version: '22.04', distro_type: 'debian', kernel: '5.15.0', arch: 'x86_64' }
  };

  const totalChecks = hosts.reduce((sum, h) => sum + h.cis_checks.length, 0);
  const passChecks = hosts.reduce((sum, h) => sum + h.pass_count, 0);
  const failChecks = hosts.reduce((sum, h) => sum + h.fail_count, 0);
  const warnChecks = hosts.reduce((sum, h) => sum + h.warn_count, 0);

  const avgCompliance = totalChecks > 0 ? Math.round((passChecks / totalChecks) * 100) : 85;
  const totalPackages = hosts.reduce((sum, h) => sum + h.package_count, 0) || 842;

  // Flatten all CIS checks for the live checklist feed
  const sampleChecks = hosts.flatMap(h => h.cis_checks).slice(0, 6);

  // SVG Circumference calculation for 80px ring radius
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.2
  const strokeDashoffset = circumference - (avgCompliance / 100) * circumference;

  return (
    <div className="space-y-4">
      {/* Top Banner Hero */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-[11px] font-bold uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>GopherGuard Fleet Telemetry Engine</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Linux Security Agent & CIS Benchmark Control
          </h1>
          <p className="text-zinc-400 text-xs mt-1 max-w-2xl">
            Real-time package inventory & Level 1 CIS Benchmark security auditing for Ubuntu, RHEL, Debian, and Alpine servers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('simulator')}
            className="px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Agent Simulator</span>
          </button>

          <button
            onClick={() => onNavigateTab('cis')}
            className="px-3.5 py-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 rounded-lg flex items-center gap-2 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>CIS Rules ({totalChecks})</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Cell 1: Host Identity */}
        <div className="md:col-span-3 bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Host Identity</h3>
            <div className="space-y-3">
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">Primary Endpoint</div>
                <div className="text-base font-mono font-bold text-white mt-0.5 truncate">{primaryHost.hostname}</div>
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">OS Distribution</div>
                <div className="text-xs text-zinc-300 font-medium mt-0.5">
                  {primaryHost.os_info.name}
                </div>
              </div>
              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">IP Address</div>
                <div className="text-xs font-mono text-indigo-400 mt-0.5">{primaryHost.ip_address}</div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-zinc-800/50 flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500 tracking-tighter">ID: {primaryHost.id}</span>
            <span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 text-[10px] font-mono rounded">
              {primaryHost.os_info.arch}
            </span>
          </div>
        </div>

        {/* Cell 2: CIS Compliance Gauge */}
        <div className="md:col-span-3 bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col items-center justify-between">
          <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest self-start w-full mb-2">
            CIS Compliance
          </h3>
          <div className="flex-1 flex flex-col items-center justify-center my-2">
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-800" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={avgCompliance >= 85 ? "text-indigo-500 transition-all duration-700" : "text-amber-500 transition-all duration-700"}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-2xl font-bold font-mono text-white">{avgCompliance}%</span>
            </div>
            <p className="mt-3 text-[11px] text-zinc-400 text-center uppercase tracking-wider font-semibold">
              Level 1 Benchmark
            </p>
          </div>
          <div className="w-full flex items-center justify-between text-[11px] pt-3 border-t border-zinc-800/50">
            <span className="text-emerald-400 font-bold">{passChecks} Pass</span>
            <span className="text-red-400 font-bold">{failChecks} Fail</span>
            <span className="text-amber-400 font-bold">{warnChecks} Warn</span>
          </div>
        </div>

        {/* Cell 3: Security Check Results Feed (col-span-6) */}
        <div className="md:col-span-6 bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Security Check Results</h3>
            <span className="text-[10px] font-mono text-zinc-500">CIS Level 1 Standard</span>
          </div>

          <div className="space-y-2 flex-1 overflow-y-auto">
            {sampleChecks.map((check, idx) => (
              <div
                key={idx}
                className={`flex items-center justify-between p-3 rounded border ${
                  check.status === 'PASS'
                    ? 'bg-zinc-950/50 border-zinc-800/50'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center text-[10px] shrink-0 font-bold ${
                      check.status === 'PASS'
                        ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                        : 'bg-red-500/20 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {check.status === 'PASS' ? '✓' : '✕'}
                  </div>
                  <span className="text-xs text-zinc-200 truncate">{check.title}</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-500 shrink-0 truncate max-w-[150px]">
                  {check.id}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cell 4: Package Manager Stats */}
        <div className="md:col-span-4 bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3">Package Manager</h3>
            <div className="flex flex-col gap-1 mb-4">
              <div className="text-3xl font-mono font-bold text-white">{totalPackages}</div>
              <div className="text-zinc-500 text-[10px] uppercase tracking-wider font-mono">
                Scanned via DPKG / RPM / APK
              </div>
            </div>

            <span className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-2 font-bold">
              Core Managed Binaries
            </span>
            <div className="space-y-2">
              <div className="flex flex-col p-2 bg-zinc-800/40 rounded border border-zinc-700/50">
                <span className="text-xs font-mono text-indigo-400 font-bold">gopherguard-agent</span>
                <span className="text-[10px] text-zinc-500">v1.2.0-stable (amd64)</span>
              </div>
              <div className="flex flex-col p-2 bg-zinc-800/40 rounded border border-zinc-700/50">
                <span className="text-xs font-mono text-zinc-300 font-bold">openssh-server</span>
                <span className="text-[10px] text-zinc-500">v1:8.9p1-3ubuntu0.4</span>
              </div>
              <div className="flex flex-col p-2 bg-zinc-800/40 rounded border border-zinc-700/50">
                <span className="text-xs font-mono text-zinc-300 font-bold">curl</span>
                <span className="text-[10px] text-zinc-500">v7.81.0-1ubuntu1.15</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('packages')}
            className="mt-4 text-xs text-indigo-400 hover:underline font-mono flex items-center justify-between"
          >
            <span>Explore All Software Packages</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Cell 5: Cloud Sync / Ingestion Tunnel */}
        <div className="md:col-span-8 bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
              Data Ingestion History (24h)
            </h3>
            <div className="flex gap-4 text-[10px]">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                <span className="text-zinc-400 font-mono">Heartbeats</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-zinc-600 rounded-full" />
                <span className="text-zinc-400 font-mono">CIS Audits</span>
              </div>
            </div>
          </div>

          {/* Graph visualizer bars */}
          <div className="flex items-end justify-between gap-1.5 h-28 mt-4 px-2">
            <div className="w-full h-[30%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[45%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[35%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[65%] bg-indigo-500/80 rounded-t-sm" />
            <div className="w-full h-[40%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[85%] bg-indigo-500/80 rounded-t-sm" />
            <div className="w-full h-[50%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[95%] bg-indigo-500/80 rounded-t-sm" />
            <div className="w-full h-[40%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[60%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[75%] bg-indigo-500/80 rounded-t-sm" />
            <div className="w-full h-[50%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[30%] bg-zinc-800 rounded-t-sm" />
            <div className="w-full h-[100%] bg-indigo-500 rounded-t-sm" />
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono pt-3 border-t border-zinc-800/50">
            <span>Tunnel: SECURE_INGEST_OK</span>
            <span className="text-indigo-400">{hosts.length} Active Servers Transmitting Telemetry</span>
          </div>
        </div>

        {/* Monitored Host Fleet Bento List */}
        <div className="col-span-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Server className="w-4 h-4 text-indigo-400" />
                <span>Monitored Endpoint Fleet</span>
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('hosts')}
              className="text-xs text-indigo-400 hover:underline font-mono flex items-center gap-1"
            >
              <span>View All Endpoints ({hosts.length})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {hosts.map((host) => (
              <div
                key={host.id}
                onClick={() => onSelectHost(host)}
                className="p-3.5 bg-zinc-950/60 border border-zinc-800/80 hover:border-indigo-500/40 rounded-lg transition-all cursor-pointer flex items-center justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-white group-hover:text-indigo-400 transition-colors">
                      {host.hostname}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">{host.ip_address}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    {host.os_info.name} • {host.package_count} pkgs
                  </div>
                </div>

                <div className="text-right">
                  <span className={`text-xs font-mono font-bold block ${
                    host.compliance_score >= 85 ? 'text-indigo-400' : 'text-amber-400'
                  }`}>
                    {host.compliance_score}%
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase font-mono">CIS Score</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
