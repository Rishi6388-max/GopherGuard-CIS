import React from 'react';
import { ShieldCheck, Server, Package, FileCode, Terminal, Code2, RefreshCw, PlusCircle, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onlineCount: number;
  totalHosts: number;
  avgCompliance: number;
  onRefresh: () => void;
  onOpenDeployModal: () => void;
  onOpenSimulator: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onlineCount,
  totalHosts,
  avgCompliance,
  onRefresh,
  onOpenDeployModal,
  onOpenSimulator
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Server },
    { id: 'hosts', label: 'Endpoints', icon: Server, badge: totalHosts },
    { id: 'packages', label: 'Packages', icon: Package },
    { id: 'cis', label: 'CIS Benchmark', icon: ShieldCheck },
    { id: 'simulator', label: 'Simulator', icon: Terminal, highlight: true },
    { id: 'agent-code', label: 'Go Source', icon: FileCode },
    { id: 'api-docs', label: 'APIs', icon: Code2 },
  ];

  return (
    <header className="border-b border-[#27272a] bg-[#09090b] text-[#fafafa] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center font-bold text-white italic text-base shadow-sm">
              G
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-white">GopherGuard</span>
              <span className="text-indigo-400 text-xs font-mono">v1.2.0</span>
            </div>
          </div>

          {/* Center Nav Links */}
          <div className="hidden md:flex items-center gap-1 text-sm font-medium text-zinc-400">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? 'text-indigo-400 bg-indigo-500/10 font-bold border border-indigo-500/20'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-zinc-800 text-zinc-300 font-mono">
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Right Status & Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-green-400 font-mono uppercase tracking-wide">
                {onlineCount}/{totalHosts} Active
              </span>
            </div>

            <button
              onClick={onRefresh}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
              title="Refresh Telemetry"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenSimulator}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-300 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 rounded-lg transition-all"
            >
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Simulator</span>
            </button>

            <button
              onClick={onOpenDeployModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-all shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Deploy</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <nav className="flex md:hidden space-x-1 overflow-x-auto pb-2 scrollbar-none border-t border-zinc-800/60 pt-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-indigo-400 bg-indigo-500/10 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
