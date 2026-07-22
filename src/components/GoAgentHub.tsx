import React, { useState } from 'react';
import { GO_AGENT_FILES } from '../data/goAgentSource';
import { FileCode, Download, Copy, Check, Terminal, ShieldCheck, Server, ArrowRight, ExternalLink } from 'lucide-react';

export const GoAgentHub: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<string>('main.go');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedInstallCmd, setCopiedInstallCmd] = useState(false);
  const [serverUrlInput, setServerUrlInput] = useState('http://localhost:3000/api/ingest');

  const activeFileObj = GO_AGENT_FILES.find(f => f.path === selectedFile) || GO_AGENT_FILES[0];

  const installCmd = `curl -sSL ${window.location.origin}/api/agent/download/install.sh | sudo bash -s -- --server "${serverUrlInput}"`;

  const copyCode = () => {
    navigator.clipboard.writeText(activeFileObj.content);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const copyInstallCmd = () => {
    navigator.clipboard.writeText(installCmd);
    setCopiedInstallCmd(true);
    setTimeout(() => setCopiedInstallCmd(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <FileCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Go Agent Source Code & Linux Package Hub
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Idiomatic Golang source code, native package manager builds (`.deb` / `.rpm`), systemd unit files, and curl installation scripts.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/agent/download/install.sh"
              download="install.sh"
              className="px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md shadow-emerald-600/20 flex items-center space-x-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>install.sh</span>
            </a>

            <a
              href="/api/agent/download/deb"
              download="gopherguard-agent_1.0.0_amd64.deb"
              className="px-3.5 py-2 text-xs font-semibold bg-purple-600/30 hover:bg-purple-600/40 text-purple-200 border border-purple-500/30 rounded-xl flex items-center space-x-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-purple-400" />
              <span>.DEB (Ubuntu/Debian)</span>
            </a>

            <a
              href="/api/agent/download/rpm"
              download="gopherguard-agent-1.0.0.x86_64.rpm"
              className="px-3.5 py-2 text-xs font-semibold bg-red-600/30 hover:bg-red-600/40 text-red-200 border border-red-500/30 rounded-xl flex items-center space-x-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-red-400" />
              <span>.RPM (RHEL/CentOS)</span>
            </a>
          </div>
        </div>
      </div>

      {/* One-Line Installer Command Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>One-Line Agent Automated Installation Script</span>
          </span>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">Server Ingestion URL:</span>
            <input
              type="text"
              value={serverUrlInput}
              onChange={(e) => setServerUrlInput(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-mono w-64 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between font-mono text-xs text-emerald-300">
          <span className="truncate pr-4">{installCmd}</span>
          <button
            onClick={copyInstallCmd}
            className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center space-x-1 shrink-0"
          >
            {copiedInstallCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedInstallCmd ? 'Copied Command' : 'Copy Command'}</span>
          </button>
        </div>
      </div>

      {/* Code Repository Browser */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row min-h-[520px]">
        {/* File Tree Sidebar */}
        <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-3 space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase px-3 py-2">
            Agent Repository Source Tree
          </div>
          {GO_AGENT_FILES.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelectedFile(file.path)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono transition-all flex items-center space-x-2 ${
                selectedFile === file.path
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <FileCode className="w-4 h-4 shrink-0" />
              <span className="truncate">{file.path}</span>
            </button>
          ))}
        </div>

        {/* Code Content View */}
        <div className="flex-1 bg-slate-950 flex flex-col">
          {/* File Header Bar */}
          <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-mono text-sm font-bold text-white">{activeFileObj.path}</span>
              <p className="text-xs text-slate-400 mt-0.5">{activeFileObj.description}</p>
            </div>
            <button
              onClick={copyCode}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center space-x-1"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy File'}</span>
            </button>
          </div>

          {/* Code Viewer */}
          <div className="p-4 overflow-auto font-mono text-xs text-slate-300 flex-1 leading-relaxed bg-slate-950">
            <pre className="whitespace-pre">{activeFileObj.content}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
