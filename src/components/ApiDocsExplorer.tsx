import React, { useState } from 'react';
import { Code2, Copy, Check, Play, Server, Code, Send } from 'lucide-react';
import { safeFetchJson } from '../utils/safeFetch';

export const ApiDocsExplorer: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>('ingest');
  const [copied, setCopied] = useState(false);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const endpoints = [
    {
      id: 'ingest',
      method: 'POST',
      path: '/api/ingest',
      title: 'Agent Telemetry Ingestion API',
      description: 'Receives package listings and CIS Level 1 security audit results from Linux agents in JSON format.',
      curl: `curl -X POST http://localhost:3000/api/ingest \\
  -H "Content-Type: application/json" \\
  -d '{
    "agent_version": "1.0.0",
    "hostname": "prod-ubuntu-web-01",
    "ip_address": "10.240.0.12",
    "os_info": {
      "name": "Ubuntu",
      "version": "22.04.3 LTS",
      "distro_type": "debian",
      "kernel": "5.15.0-88-generic",
      "arch": "x86_64"
    },
    "timestamp": "${new Date().toISOString()}",
    "scan_duration_ms": 380,
    "packages": [
      { "name": "openssh-server", "version": "1:8.9p1-3ubuntu0.4", "arch": "amd64", "manager": "dpkg" },
      { "name": "ufw", "version": "0.36.1-4build1", "arch": "all", "manager": "dpkg" }
    ],
    "cis_checks": [
      {
        "id": "CIS-5.2.10",
        "benchmark_ref": "CIS Ubuntu 22.04 LTS v1.0.0 §5.2.10",
        "title": "Disable Root Login over SSH",
        "category": "5. Access, Authentication & Authorization",
        "level": "1",
        "status": "PASS",
        "severity": "HIGH",
        "evidence": "PermitRootLogin no configured in /etc/ssh/sshd_config",
        "remediation": "Set PermitRootLogin no in /etc/ssh/sshd_config"
      }
    ]
  }'`
    },
    {
      id: 'hosts',
      method: 'GET',
      path: '/api/hosts',
      title: 'Monitored Host Fleet API',
      description: 'Retrieves all active monitored endpoints with their CIS compliance score and package counts.',
      curl: `curl -X GET http://localhost:3000/api/hosts`
    },
    {
      id: 'apps',
      method: 'GET',
      path: '/api/apps',
      title: 'Package Inventory Query API',
      description: 'Queries installed Linux software packages across all managed servers with filter query parameter `q`.',
      curl: `curl -X GET "http://localhost:3000/api/apps?q=openssh"`
    },
    {
      id: 'cis',
      method: 'GET',
      path: '/api/cis-results',
      title: 'CIS Level 1 Audit Results API',
      description: 'Retrieves CIS check findings filtered by `status=FAIL` or `status=PASS`.',
      curl: `curl -X GET "http://localhost:3000/api/cis-results?status=FAIL"`
    }
  ];

  const currentEp = endpoints.find(e => e.id === activeEndpoint) || endpoints[0];

  const copyCurl = () => {
    navigator.clipboard.writeText(currentEp.curl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const testEndpoint = async () => {
    setLoading(true);
    setApiResponse(null);

    try {
      if (currentEp.method === 'GET') {
        const { data, error, status } = await safeFetchJson<any>(currentEp.path);
        if (data) {
          setApiResponse(JSON.stringify(data, null, 2));
        } else {
          setApiResponse(JSON.stringify({ status, error: error || 'Non-JSON response' }, null, 2));
        }
      } else {
        const { data, error, status } = await safeFetchJson<any>(currentEp.path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            agent_version: '1.0.0',
            hostname: 'api-test-host',
            ip_address: '192.168.1.99',
            os_info: { name: 'Ubuntu', version: '22.04 LTS', distro_type: 'debian', kernel: '5.15.0', arch: 'x86_64' },
            timestamp: new Date().toISOString(),
            scan_duration_ms: 210,
            packages: [{ name: 'curl', version: '7.81.0', arch: 'amd64', manager: 'dpkg' }],
            cis_checks: [{ id: 'CIS-5.2.10', benchmark_ref: 'CIS', title: 'SSH Root Login', category: '5. SSH', level: '1', status: 'PASS', severity: 'HIGH', evidence: 'no', remediation: 'none' }]
          })
        });
        if (data) {
          setApiResponse(JSON.stringify(data, null, 2));
        } else {
          setApiResponse(JSON.stringify({ status, error: error || 'Non-JSON response' }, null, 2));
        }
      }
    } catch (err: any) {
      setApiResponse(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Backend REST API Documentation & Swagger Explorer
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Complete specification for agent telemetry ingestion, host fleet queries, package inventory inspection, and CIS audit findings.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar Endpoints */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-2 h-fit">
          <div className="text-[11px] font-bold text-slate-400 uppercase px-3 py-2">
            Exposed Ingestion & Query APIs
          </div>
          {endpoints.map((ep) => (
            <button
              key={ep.id}
              onClick={() => {
                setActiveEndpoint(ep.id);
                setApiResponse(null);
              }}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between ${
                activeEndpoint === ep.id
                  ? 'bg-slate-800 border border-slate-700 text-white font-semibold'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <div>
                <span className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded mr-2 ${
                  ep.method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'
                }`}>
                  {ep.method}
                </span>
                <span className="text-xs font-mono">{ep.path}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Main Endpoint Specification */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-mono font-bold uppercase px-2 py-0.5 rounded ${
                    currentEp.method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'
                  }`}>
                    {currentEp.method}
                  </span>
                  <h3 className="font-mono text-base font-bold text-white">{currentEp.path}</h3>
                </div>
                <p className="text-xs text-slate-300 mt-1">{currentEp.description}</p>
              </div>

              <button
                onClick={testEndpoint}
                disabled={loading}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Test API Request</span>
              </button>
            </div>

            {/* Curl Sample */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase">cURL Example</span>
                <button
                  onClick={copyCurl}
                  className="text-xs font-semibold text-emerald-400 hover:underline flex items-center space-x-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy cURL'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto whitespace-pre">
                {currentEp.curl}
              </pre>
            </div>

            {/* Live Test Response Output */}
            {apiResponse && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase">Live Server Response</span>
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-cyan-300 font-mono text-xs overflow-x-auto max-h-80">
                  {apiResponse}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
