import React, { useState, useEffect, useCallback } from 'react';
import { Host, CISCheckResult } from './types';
import { INITIAL_HOSTS } from './data/defaultHosts';
import { safeFetchJson } from './utils/safeFetch';
import { Navbar } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { HostsList } from './components/HostsList';
import { PackagesInventory } from './components/PackagesInventory';
import { CISResultsExplorer } from './components/CISResultsExplorer';
import { AgentLiveSimulator } from './components/AgentLiveSimulator';
import { GoAgentHub } from './components/GoAgentHub';
import { ApiDocsExplorer } from './components/ApiDocsExplorer';
import { HostDetailModal } from './components/HostDetailModal';
import { AIRemediationModal } from './components/AIRemediationModal';
import { DeployModal } from './components/DeployModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedHost, setSelectedHost] = useState<Host | null>(null);
  const [aiRemediationItem, setAiRemediationItem] = useState<{ check: CISCheckResult; host: Host } | null>(null);
  const [isDeployOpen, setIsDeployOpen] = useState<boolean>(false);
  const [simulatorHostname, setSimulatorHostname] = useState<string | undefined>(undefined);

  // Fetch full host details with fallback to INITIAL_HOSTS
  const fetchHosts = useCallback(async () => {
    try {
      setLoading(true);
      const { data: summaries, error } = await safeFetchJson<any[]>('/api/hosts');

      if (summaries && Array.isArray(summaries) && summaries.length > 0) {
        // Fetch details for each host to get full package and CIS arrays
        const fullHostsPromises = summaries.map(async (s: any) => {
          const { data: detailData } = await safeFetchJson<Host>(`/api/hosts/${s.id}`);
          return detailData || INITIAL_HOSTS.find(h => h.id === s.id) || s;
        });

        const fullHosts = await Promise.all(fullHostsPromises);
        setHosts(fullHosts.filter(Boolean));
      } else {
        // Fallback to default in-memory hosts if API server is un-routed or returns error
        setHosts((prev) => (prev.length > 0 ? prev : INITIAL_HOSTS));
      }
    } catch (err) {
      console.error('Failed to fetch hosts:', err);
      setHosts((prev) => (prev.length > 0 ? prev : INITIAL_HOSTS));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHosts();
  }, [fetchHosts]);

  const handleDeleteHost = async (hostId: string) => {
    try {
      await fetch(`/api/hosts/${hostId}`, { method: 'DELETE' });
      setHosts((prev) => prev.filter((h) => h.id !== hostId));
      if (selectedHost?.id === hostId) {
        setSelectedHost(null);
      }
    } catch (err) {
      console.error('Failed to delete host:', err);
    }
  };

  const handleOpenSimulator = (hostname?: string) => {
    setSimulatorHostname(hostname);
    setActiveTab('simulator');
  };

  const onlineCount = hosts.filter((h) => h.status === 'ONLINE').length;
  const totalChecks = hosts.reduce((sum, h) => sum + h.cis_checks.length, 0);
  const passChecks = hosts.reduce((sum, h) => sum + h.pass_count, 0);
  const avgCompliance = totalChecks > 0 ? Math.round((passChecks / totalChecks) * 100) : 100;

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] font-sans antialiased selection:bg-indigo-600 selection:text-white flex flex-col">
      {/* Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onlineCount={onlineCount}
        totalHosts={hosts.length}
        avgCompliance={avgCompliance}
        onRefresh={fetchHosts}
        onOpenDeployModal={() => setIsDeployOpen(true)}
        onOpenSimulator={() => handleOpenSimulator()}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {loading && hosts.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-zinc-400">Loading GopherGuard Telemetry Engine...</p>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <OverviewDashboard
                hosts={hosts}
                onSelectHost={setSelectedHost}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'hosts' && (
              <HostsList
                hosts={hosts}
                onSelectHost={setSelectedHost}
                onDeleteHost={handleDeleteHost}
                onOpenSimulator={handleOpenSimulator}
              />
            )}

            {activeTab === 'packages' && (
              <PackagesInventory
                hosts={hosts}
                onSelectHost={setSelectedHost}
              />
            )}

            {activeTab === 'cis' && (
              <CISResultsExplorer
                hosts={hosts}
                onOpenAIRemediation={(check, host) => setAiRemediationItem({ check, host })}
                onSelectHost={setSelectedHost}
              />
            )}

            {activeTab === 'simulator' && (
              <AgentLiveSimulator
                defaultHostname={simulatorHostname}
                onSimulationComplete={fetchHosts}
              />
            )}

            {activeTab === 'agent-code' && <GoAgentHub />}

            {activeTab === 'api-docs' && <ApiDocsExplorer />}
          </>
        )}
      </main>

      {/* Modals */}
      {selectedHost && (
        <HostDetailModal
          host={selectedHost}
          onClose={() => setSelectedHost(null)}
          onOpenAIRemediation={(check, host) => setAiRemediationItem({ check, host })}
        />
      )}

      {aiRemediationItem && (
        <AIRemediationModal
          check={aiRemediationItem.check}
          host={aiRemediationItem.host}
          onClose={() => setAiRemediationItem(null)}
        />
      )}

      {isDeployOpen && <DeployModal onClose={() => setIsDeployOpen(false)} />}

      {/* Footer */}
      <footer className="border-t border-[#27272a] bg-[#09090b] text-[10px] text-zinc-500 py-4 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <span className="font-bold text-zinc-300">GopherGuard CIS Agent</span>
            <span>•</span>
            <span>UPTIME: 14d 02h 44m</span>
            <span>•</span>
            <span>LAST SCAN: 4m ago</span>
          </div>
          <div>
            API: <span className="text-zinc-300 font-mono">{window.location.origin}/api/v1</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
