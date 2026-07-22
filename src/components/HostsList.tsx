import React, { useState } from 'react';
import { Host } from '../types';
import { Server, Search, Filter, ShieldCheck, Terminal, Trash2, ArrowUpRight, Cpu, HardDrive } from 'lucide-react';

interface HostsListProps {
  hosts: Host[];
  onSelectHost: (host: Host) => void;
  onDeleteHost: (id: string) => void;
  onOpenSimulator: (hostname?: string) => void;
}

export const HostsList: React.FC<HostsListProps> = ({
  hosts,
  onSelectHost,
  onDeleteHost,
  onOpenSimulator
}) => {
  const [search, setSearch] = useState('');
  const [selectedDistro, setSelectedDistro] = useState<string>('all');
  const [filterScore, setFilterScore] = useState<string>('all');

  const filteredHosts = hosts.filter(h => {
    const matchesSearch =
      h.hostname.toLowerCase().includes(search.toLowerCase()) ||
      h.ip_address.toLowerCase().includes(search.toLowerCase()) ||
      h.os_info.name.toLowerCase().includes(search.toLowerCase()) ||
      h.os_info.version.toLowerCase().includes(search.toLowerCase());

    const matchesDistro =
      selectedDistro === 'all' ||
      h.os_info.distro_type === selectedDistro;

    const matchesScore =
      filterScore === 'all' ||
      (filterScore === 'failing' && h.compliance_score < 85) ||
      (filterScore === 'passing' && h.compliance_score >= 85);

    return matchesSearch && matchesDistro && matchesScore;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filters Toolbar */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search hostname, IP address, OS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Distro Filter */}
          <div className="flex items-center space-x-1 bg-zinc-950 border border-zinc-800 rounded-lg p-1">
            <button
              onClick={() => setSelectedDistro('all')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                selectedDistro === 'all' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              All Distros
            </button>
            <button
              onClick={() => setSelectedDistro('debian')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                selectedDistro === 'debian' ? 'bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Ubuntu/Debian
            </button>
            <button
              onClick={() => setSelectedDistro('rhel')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                selectedDistro === 'rhel' ? 'bg-red-500/20 text-red-300 font-bold border border-red-500/30' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              RHEL/CentOS
            </button>
          </div>

          {/* Compliance Filter */}
          <select
            value={filterScore}
            onChange={(e) => setFilterScore(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500/50 font-mono"
          >
            <option value="all">All Compliance Levels</option>
            <option value="passing">Compliant (≥85%)</option>
            <option value="failing">Non-Compliant (&lt;85%)</option>
          </select>
        </div>
      </div>

      {/* Host Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredHosts.map((host) => (
          <div
            key={host.id}
            className="bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 rounded-xl p-5 transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center font-mono font-bold text-xs uppercase text-indigo-400">
                    {host.os_info.distro_type.substring(0, 3)}
                  </div>
                  <div>
                    <h3 className="font-bold font-mono text-sm text-white group-hover:text-indigo-400 transition-colors">
                      {host.hostname}
                    </h3>
                    <p className="font-mono text-xs text-zinc-500 mt-0.5">{host.ip_address}</p>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteHost(host.id)}
                  className="p-1.5 text-zinc-600 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                  title="Purge Host Telemetry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* System Info Badges */}
              <div className="mt-4 pt-3 border-t border-zinc-800/60 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">OS Release</span>
                  <span className="font-medium text-zinc-300">{host.os_info.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">Kernel</span>
                  <span className="font-mono text-[11px] text-zinc-400">{host.os_info.kernel}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 text-[10px] uppercase font-mono tracking-wider">Packages</span>
                  <span className="font-mono text-xs text-indigo-400 font-bold">{host.package_count} pkgs</span>
                </div>
              </div>

              {/* CIS Score Meter */}
              <div className="mt-4 p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 font-bold uppercase text-[10px] tracking-wider">CIS Score</span>
                  <span className={`font-mono font-bold ${
                    host.compliance_score >= 85 ? 'text-indigo-400' : 'text-amber-400'
                  }`}>
                    {host.compliance_score}%
                  </span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      host.compliance_score >= 85 ? 'bg-indigo-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${host.compliance_score}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1">
                  <span className="text-green-400">{host.pass_count} Pass</span>
                  <span className="text-red-400">{host.fail_count} Fail</span>
                  <span className="text-amber-400">{host.warn_count} Warn</span>
                </div>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="mt-5 pt-3 border-t border-zinc-800/80 flex items-center justify-between">
              <button
                onClick={() => onOpenSimulator(host.hostname)}
                className="text-xs font-mono font-semibold text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Simulate</span>
              </button>

              <button
                onClick={() => onSelectHost(host)}
                className="px-3 py-1 text-xs font-semibold bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 border border-indigo-500/30 rounded-lg flex items-center gap-1 transition-all"
              >
                <span>Details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {filteredHosts.length === 0 && (
          <div className="col-span-full py-12 text-center bg-zinc-900/50 border border-zinc-800 rounded-xl">
            <Server className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-zinc-300">No Linux Hosts Found</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
              No endpoints match search filter. Deploy an agent or run the simulator.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
