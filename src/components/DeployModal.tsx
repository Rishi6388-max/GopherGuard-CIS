import React, { useState } from 'react';
import { X, Server, Download, Copy, Check, Terminal, ShieldCheck, FileCode } from 'lucide-react';

interface DeployModalProps {
  onClose: () => void;
}

export const DeployModal: React.FC<DeployModalProps> = ({ onClose }) => {
  const [serverUrl, setServerUrl] = useState(window.location.origin + '/api/ingest');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const installCmd = `curl -sSL ${window.location.origin}/api/agent/download/install.sh | sudo bash -s -- --server "${serverUrl}"`;

  const copyCommand = () => {
    navigator.clipboard.writeText(installCmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Deploy GopherGuard Linux Security Agent</h2>
              <p className="text-xs text-slate-400">Install via native package manager (.deb/.rpm) or one-line curl command</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Option 1: One-Line Installer */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              1. Automated One-Line Curl Installation
            </label>

            <div className="space-y-2">
              <span className="text-xs text-slate-400">Ingestion Server Endpoint:</span>
              <input
                type="text"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-emerald-300 flex items-center justify-between">
              <span className="truncate pr-3">{installCmd}</span>
              <button
                onClick={copyCommand}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1 shrink-0"
              >
                {copiedCmd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCmd ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-5 space-y-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              2. Download Pre-Compiled Linux Packages
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="/api/agent/download/deb"
                download="gopherguard-agent_1.0.0_amd64.deb"
                className="p-3.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-200 hover:bg-purple-500/20 flex items-center justify-between transition-all"
              >
                <div>
                  <span className="font-bold text-xs block">Debian / Ubuntu (.deb)</span>
                  <span className="text-[10px] text-purple-300/80 font-mono">sudo dpkg -i gopherguard-agent.deb</span>
                </div>
                <Download className="w-4 h-4 text-purple-400" />
              </a>

              <a
                href="/api/agent/download/rpm"
                download="gopherguard-agent-1.0.0.x86_64.rpm"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 hover:bg-red-500/20 flex items-center justify-between transition-all"
              >
                <div>
                  <span className="font-bold text-xs block">RHEL / CentOS (.rpm)</span>
                  <span className="text-[10px] text-red-300/80 font-mono">sudo rpm -ivh gopherguard-agent.rpm</span>
                </div>
                <Download className="w-4 h-4 text-red-400" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
