import React, { useState } from 'react';
import { Host, CISCheckResult } from '../types';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Search, Filter, Sparkles, ArrowUpRight, Terminal, HelpCircle } from 'lucide-react';

interface CISResultsExplorerProps {
  hosts: Host[];
  onOpenAIRemediation: (check: CISCheckResult, host: Host) => void;
  onSelectHost: (host: Host) => void;
}

export const CISResultsExplorer: React.FC<CISResultsExplorerProps> = ({
  hosts,
  onOpenAIRemediation,
  onSelectHost
}) => {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Flatten all CIS checks with host references
  const allChecks: (CISCheckResult & { hostObj: Host })[] = [];
  hosts.forEach(h => {
    h.cis_checks.forEach(c => {
      allChecks.push({
        ...c,
        hostObj: h
      });
    });
  });

  const categories = Array.from(new Set(allChecks.map(c => c.category)));

  const filteredChecks = allChecks.filter(c => {
    const matchesSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.evidence.toLowerCase().includes(search.toLowerCase()) ||
      c.hostname?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const passCount = allChecks.filter(c => c.status === 'PASS').length;
  const failCount = allChecks.filter(c => c.status === 'FAIL').length;
  const warnCount = allChecks.filter(c => c.status === 'WARN').length;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold text-white tracking-tight">
                CIS Level 1 Security Benchmark Control Standard
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Evaluated against CIS Benchmark standards for Ubuntu 22.04 LTS & RHEL 9 (Level 1). Scans 10+ core security configuration controls on every agent heartbeat.
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-xs">
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="font-bold">{passCount} Pass</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <XCircle className="w-3.5 h-3.5" />
              <span className="font-bold">{failCount} Fail</span>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="font-bold">{warnCount} Warn</span>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search CIS ID, Title, Evidence or Host..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status buttons */}
          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedStatus === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Statuses
            </button>
            <button
              onClick={() => setSelectedStatus('FAIL')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedStatus === 'FAIL' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Failing Only ({failCount})
            </button>
            <button
              onClick={() => setSelectedStatus('PASS')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedStatus === 'PASS' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Passing
            </button>
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/50"
          >
            <option value="all">All CIS Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {filteredChecks.map((check, idx) => (
          <div
            key={`${check.id}-${check.hostObj.id}-${idx}`}
            className={`p-5 rounded-2xl border bg-slate-900 shadow-sm transition-all ${
              check.status === 'PASS'
                ? 'border-slate-800'
                : check.status === 'FAIL'
                ? 'border-rose-500/30 bg-rose-500/[0.02]'
                : 'border-amber-500/30'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start space-x-3.5">
                <div className="mt-0.5">
                  {check.status === 'PASS' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                  {check.status === 'FAIL' && <XCircle className="w-5 h-5 text-rose-400" />}
                  {check.status === 'WARN' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {check.id}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-800 px-2 py-0.5 rounded">
                      {check.category}
                    </span>
                    <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                      {check.benchmark_ref}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-white mt-1.5">{check.title}</h3>

                  <div className="flex items-center space-x-2 text-xs text-slate-400 mt-1">
                    <span>Target Host:</span>
                    <button
                      onClick={() => onSelectHost(check.hostObj)}
                      className="font-bold text-emerald-400 hover:underline flex items-center space-x-1"
                    >
                      <span>{check.hostname}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                    <span>({check.hostObj.os_info.name})</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 shrink-0 self-start md:self-auto">
                {check.status === 'FAIL' && (
                  <button
                    onClick={() => onOpenAIRemediation(check, check.hostObj)}
                    className="flex items-center space-x-2 px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition-all transform hover:scale-105"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
                    <span>Generate AI Bash Script</span>
                  </button>
                )}

                <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase ${
                  check.status === 'PASS'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : check.status === 'FAIL'
                    ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                }`}>
                  {check.status}
                </span>
              </div>
            </div>

            {/* Evidence & Remediation Grid */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1 text-[10px]">
                  Detected Evidence On Endpoint:
                </span>
                <p className="font-mono text-slate-300 text-xs break-all">{check.evidence}</p>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1 text-[10px]">
                  Official Remediation Guide:
                </span>
                <p className="font-mono text-emerald-300/90 text-xs break-all">{check.remediation}</p>
              </div>
            </div>
          </div>
        ))}

        {filteredChecks.length === 0 && (
          <div className="py-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
            <ShieldCheck className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-300">No CIS Findings Match Filters</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Try adjusting your search terms or category/status filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
