import React, { useState } from 'react';
import { Host, InstalledPackage } from '../types';
import { Package, Search, Filter, Server, ArrowUpRight, Cpu } from 'lucide-react';

interface PackagesInventoryProps {
  hosts: Host[];
  onSelectHost: (host: Host) => void;
}

export const PackagesInventory: React.FC<PackagesInventoryProps> = ({
  hosts,
  onSelectHost
}) => {
  const [query, setQuery] = useState('');
  const [selectedHostId, setSelectedHostId] = useState<string>('all');
  const [selectedManager, setSelectedManager] = useState<string>('all');

  // Aggregate packages from all hosts
  const allPackages: (InstalledPackage & { hostObj?: Host })[] = [];
  hosts.forEach(h => {
    h.packages.forEach(pkg => {
      allPackages.push({
        ...pkg,
        host_id: h.id,
        hostname: h.hostname,
        hostObj: h
      });
    });
  });

  const filteredPackages = allPackages.filter(p => {
    const matchesQuery =
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.version.toLowerCase().includes(query.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(query.toLowerCase())) ||
      (p.hostname && p.hostname.toLowerCase().includes(query.toLowerCase()));

    const matchesHost = selectedHostId === 'all' || p.host_id === selectedHostId;
    const matchesManager = selectedManager === 'all' || p.manager === selectedManager;

    return matchesQuery && matchesHost && matchesManager;
  });

  const uniquePackagesCount = new Set(allPackages.map(p => p.name)).size;

  return (
    <div className="space-y-6">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Total Installed Packages</p>
            <p className="text-2xl font-extrabold text-white mt-1">{allPackages.length}</p>
          </div>
          <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Unique Package Names</p>
            <p className="text-2xl font-extrabold text-cyan-400 mt-1">{uniquePackagesCount}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Cpu className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Supported Package Managers</p>
            <p className="text-2xl font-extrabold text-emerald-400 mt-1">dpkg / rpm / apk</p>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Server className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search package name (e.g., openssh, nginx, ufw)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Host Filter */}
          <select
            value={selectedHostId}
            onChange={(e) => setSelectedHostId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">All Endpoints ({hosts.length})</option>
            {hosts.map(h => (
              <option key={h.id} value={h.id}>{h.hostname}</option>
            ))}
          </select>

          {/* Manager Filter */}
          <select
            value={selectedManager}
            onChange={(e) => setSelectedManager(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
          >
            <option value="all">All Package Managers</option>
            <option value="dpkg">dpkg (Debian/Ubuntu)</option>
            <option value="rpm">rpm (RHEL/CentOS)</option>
            <option value="apk">apk (Alpine)</option>
          </select>
        </div>
      </div>

      {/* Package Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
            <tr>
              <th className="py-3 px-4">Package Name</th>
              <th className="py-3 px-4">Version</th>
              <th className="py-3 px-4">Arch</th>
              <th className="py-3 px-4">Manager</th>
              <th className="py-3 px-4">Installed On Host</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-300">
            {filteredPackages.map((pkg, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition-colors font-mono text-[11px]">
                <td className="py-3 px-4 font-bold text-white flex items-center space-x-2">
                  <Package className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{pkg.name}</span>
                </td>
                <td className="py-3 px-4 text-cyan-300">{pkg.version}</td>
                <td className="py-3 px-4 text-slate-400">{pkg.arch}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                    pkg.manager === 'dpkg'
                      ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                      : pkg.manager === 'rpm'
                      ? 'bg-red-500/10 text-red-400 border-red-500/20'
                      : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                  }`}>
                    {pkg.manager}
                  </span>
                </td>
                <td className="py-3 px-4 font-sans text-xs text-slate-300">
                  {pkg.hostname}
                </td>
                <td className="py-3 px-4 text-right">
                  {pkg.hostObj && (
                    <button
                      onClick={() => onSelectHost(pkg.hostObj!)}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-sans font-semibold inline-flex items-center space-x-1"
                    >
                      <span>Host Details</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {filteredPackages.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500 font-sans">
                  No packages matching filter query found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
