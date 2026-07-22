import React, { useState } from 'react';
import { Host, CISCheckResult } from '../types';
import { X, ShieldCheck, Package, Code, CheckCircle2, XCircle, AlertTriangle, Sparkles, Copy, Check, Terminal } from 'lucide-react';

interface HostDetailModalProps {
  host: Host;
  onClose: () => void;
  onOpenAIRemediation: (check: CISCheckResult, host: Host) => void;
}

export const HostDetailModal: React.FC<HostDetailModalProps> = ({
  host,
  onClose,
  onOpenAIRemediation
}) => {
  const [activeTab, setActiveTab] = useState<'cis' | 'packages' | 'json'>('cis');
  const [pkgSearch, setPkgSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredPackages = host.packages.filter(p =>
    p.name.toLowerCase().includes(pkgSearch.toLowerCase()) ||
    p.version.toLowerCase().includes(pkgSearch.toLowerCase())
  );

  const copyTelemetry = () => {
    navigator.clipboard.writeText(JSON.stringify(host, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm uppercase border ${
              host.os_info.distro_type === 'debian'
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                : host.os_info.distro_type === 'rhel'
                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
            }`}>
              {host.os_info.distro_type.substring(0, 3)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-white tracking-tight">{host.hostname}</h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-mono font-semibold bg-slate-800 text-slate-300">
                  {host.ip_address}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {host.os_info.name} {host.os_info.version} • Kernel {host.os_info.kernel} ({host.os_info.arch}) • Agent v{host.agent_version}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-xs text-slate-400 font-semibold uppercase">CIS Compliance</div>
              <div className={`text-xl font-extrabold ${
                host.compliance_score >= 85 ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {host.compliance_score}%
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-900 px-6 pt-3 space-x-2">
          <button
            onClick={() => setActiveTab('cis')}
            className={`flex items-center space-x-2 px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all border-b-2 ${
              activeTab === 'cis'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>CIS Audit Findings ({host.cis_checks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('packages')}
            className={`flex items-center space-x-2 px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all border-b-2 ${
              activeTab === 'packages'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Installed Packages ({host.packages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('json')}
            className={`flex items-center space-x-2 px-4 py-2.5 font-semibold text-xs rounded-t-xl transition-all border-b-2 ${
              activeTab === 'json'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Raw Agent JSON</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {activeTab === 'cis' && (
            <div className="space-y-3">
              {host.cis_checks.map((check) => (
                <div
                  key={check.id}
                  className={`p-4 rounded-xl border transition-all ${
                    check.status === 'PASS'
                      ? 'bg-slate-950/40 border-slate-800'
                      : check.status === 'FAIL'
                      ? 'bg-rose-500/5 border-rose-500/20'
                      : 'bg-amber-500/5 border-amber-500/20'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      {check.status === 'PASS' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                      {check.status === 'FAIL' && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                      {check.status === 'WARN' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}

                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-slate-300">{check.id}</span>
                          <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                            {check.category}
                          </span>
                        </div>
                        <h4 className="font-semibold text-sm text-white mt-0.5">{check.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 self-start md:self-auto">
                      {check.status === 'FAIL' && (
                        <button
                          onClick={() => onOpenAIRemediation(check, host)}
                          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg shadow-md shadow-indigo-600/20 transition-all"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                          <span>Generate AI Fix Script</span>
                        </button>
                      )}
                      <span className={`px-2 py-0.5 rounded text-xs font-extrabold uppercase ${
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

                  {/* Evidence & Remediation text */}
                  <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="font-semibold text-slate-400 block mb-1">Detected Evidence:</span>
                      <p className="font-mono text-slate-300 text-[11px] break-all">{check.evidence}</p>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                      <span className="font-semibold text-slate-400 block mb-1">Manual Remediation Guide:</span>
                      <p className="font-mono text-emerald-300/90 text-[11px] break-all">{check.remediation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Search package name or version..."
                value={pkgSearch}
                onChange={(e) => setPkgSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
              />

              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4">Package Name</th>
                      <th className="py-2.5 px-4">Version</th>
                      <th className="py-2.5 px-4">Architecture</th>
                      <th className="py-2.5 px-4">Package Manager</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredPackages.map((pkg, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/30 transition-colors font-mono text-[11px]">
                        <td className="py-2.5 px-4 font-bold text-white">{pkg.name}</td>
                        <td className="py-2.5 px-4 text-cyan-300">{pkg.version}</td>
                        <td className="py-2.5 px-4 text-slate-400">{pkg.arch}</td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-800 text-slate-300">
                            {pkg.manager}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  onClick={copyTelemetry}
                  className="flex items-center space-x-1 px-3 py-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[400px]">
                {JSON.stringify(host, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
