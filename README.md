# GopherGuard — Linux Endpoint Security Agent & CIS Benchmark Platform

> **Version:** 1.2.0  
> **Engine:** Golang Security Telemetry & CIS Compliance Engine  
> **Target OS:** Ubuntu 22.04/24.04 LTS, Debian 11/12, RHEL 8/9, CentOS, Alpine Linux  

---

## 📋 Executive Summary

**GopherGuard** is an open-source, full-stack Linux Endpoint Security & Compliance Platform designed for modern cloud infrastructure and SecOps engineering teams. It combines a lightweight, native **Golang telemetry agent** deployed on target Linux hosts with a real-time **Express / Node.js ingestion backend** and a high-density **React dashboard**.

GopherGuard provides automated, continuous auditing against the **Center for Internet Security (CIS) Level 1 Benchmarks**, deep software package inventory scanning across package managers (`dpkg`, `rpm`, `apk`), real-time host telemetry reporting, and **Gemini 2.5 Flash AI-powered bash remediation script generation** for security vulnerabilities.

---

## 🏗️ Architecture Overview

GopherGuard operates on a **Pull-or-Push Agent Telemetry Architecture**:

```
 ┌─────────────────────────────────────────────────────────┐
 │                   TARGET LINUX HOST                     │
 │                                                         │
 │   ┌─────────────────────────────────────────────────┐   │
 │   │            GopherGuard Agent (Go)               │   │
 │   │  • System Info Collector (/etc/os-release)      │   │
 │   │  • Package Collector (dpkg-query, rpm, apk)     │   │
 │   │  • CIS Benchmark Auditor (File/Sysctl/SSH)      │   │
 │   └────────────────────────┬────────────────────────┘   │
 └────────────────────────────┼────────────────────────────┘
                              │
                    JSON Telemetry over HTTP/S
                       POST /api/ingest
                              │
                              ▼
 ┌─────────────────────────────────────────────────────────┐
 │                 GOPHERGUARD CENTRAL HUB                 │
 │                                                         │
 │   ┌─────────────────────────────────────────────────┐   │
 │   │         Express Node.js Ingestion Server        │   │
 │   │  • Ingestion Endpoint (/api/ingest)             │   │
 │   │  • Fleet Compliance Metric Engine               │   │
 │   │  • Gemini 2.5 Flash AI Remediation Service      │   │
 │   │  • Live Agent Sandbox Simulator                 │   │
 │   └────────────────────────┬────────────────────────┘   │
 │                            │                            │
 │   ┌────────────────────────▼────────────────────────┐   │
 │   │         React + Vite Telemetry Dashboard        │   │
 │   │  • Bento Grid Fleet Analytics & Host Identity   │   │
 │   │  • Package Explorer & Global Software Audit     │   │
 │   │  • CIS Compliance Suite & AI Remediation        │   │
 │   │  • Virtual Terminal Agent Simulator             │   │
 │   └─────────────────────────────────────────────────┘   │
 └─────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

- **⚡ Native Golang Security Agent:** Compiled binary with zero runtime dependencies. Runs as a systemd background service with minimal CPU and memory overhead (~8MB RAM).
- **🛡️ CIS Level 1 Benchmark Auditing:** Continuous, automated validation of kernel hardening parameters, SSH configuration (`/etc/ssh/sshd_config`), password policies (`/etc/login.defs`), system audit logs (`auditd`), host firewalls (`ufw`, `firewalld`), and mandatory access controls (`AppArmor`, `SELinux`).
- **📦 Multi-Distro Package Inventory:** Queries system package databases natively using `dpkg-query` (Ubuntu/Debian), `rpm -qa` (RHEL/CentOS), and `apk info` (Alpine) to collect full software inventory and versions.
- **🤖 Gemini 2.5 Flash AI CIS Remediation:** Integration with the Google Gemini API to analyze non-compliant CIS benchmark findings, generate production-safe, idempotent Bash fix scripts, provide risk assessments, and output post-remediation verification commands.
- **💻 Live Agent Virtual Terminal Simulator:** Built-in web terminal simulator executing full virtual Go agent scans for testing distros (Ubuntu, RHEL, Debian, Alpine) and posture profiles (Healthy, Typical, Vulnerable) without touching live servers.
- **📊 Bento Grid Dashboard:** Dark-mode dashboard featuring host identity metrics, circular SVG compliance gauges, package manager statistics, security check feeds, and 24-hour ingestion timeline graphs.
- **🔌 RESTful API Suite:** Full API exposure for health checks, telemetry ingestion, host management, package searching, CIS rule queries, Go source code inspection, and artifact downloads.

---

## 🛠️ Deep Component Breakdown & Working Mechanism

### 1. Golang Security Telemetry Agent (`/src/data/goAgentSource.ts`)

The Go agent is structured into four core modules:
- **`main.go`**: Entry point and command-line interface. Configures execution flags (`--server`, `--interval`, `--once`, `--config`), spawns time tickers for daemon mode, and traps OS signals (`SIGINT`, `SIGTERM`) for graceful shutdown.
- **`collector/`**: System discovery engine.
  - Parses `/etc/os-release` to detect distro name, version, architecture (`x86_64`, `arm64`), and distro family (`debian`, `rhel`, `alpine`).
  - Reads network interface sockets to extract primary IP and MAC addresses.
  - Executes native package manager commands (`dpkg-query -W`, `rpm -qa`, `apk info -v`) and parses stdout into structured package models.
- **`cis/`**: Benchmark auditor module.
  - Implements check functions targeting specific system configuration files (`/etc/login.defs`, `/etc/ssh/sshd_config`, `/etc/sysctl.conf`).
  - Audits running systemd services via `systemctl is-active` (e.g. `ufw`, `firewalld`, `auditd`, `chrony`).
  - Evaluates security posture against strict Level 1 CIS expectations and returns `PASS`, `FAIL`, or `WARN` states with supporting evidence string.
- **`client/`**: Transporter module.
  - Serializes system info, package inventory, and CIS audit results into a unified JSON telemetry payload.
  - Dispatches `POST` requests to the configured central ingestion server endpoint.

### 2. Express Telemetry Ingestion Backend (`server.ts`)

The Express server handles data persistence, metric recalculation, artifact serving, and AI integration:
- **Telemetry Ingestion (`POST /api/ingest`)**: Validates payload structure, formats package records, recalculates overall compliance scores (`pass_count / total_checks * 100`), and upserts host state in the telemetry database.
- **Fleet Metrics Calculation**: Dynamically computes fleet-wide health scores, package distribution across distro families, and active host check-ins.
- **Gemini AI Remediation Engine (`POST /api/ai/remediate`)**:
  - Connects via `@google/genai` using the `gemini-2.5-flash` model.
  - Contextualizes failing CIS checks with detected non-compliant evidence and distro target.
  - Generates JSON response containing executable Bash scripts (with `set -e` safety and `.bak` file backups), risk evaluations, and verification commands.
- **Virtual Agent Sandbox (`POST /api/simulate`)**: Spawns synthetic agent scans with configurable distro distributions and security postures to simulate real-world fleet telemetry directly into the dashboard.

### 3. React Telemetry Dashboard (`/src/components/`)

- **`OverviewDashboard.tsx`**: High-level telemetry control center with host identity stats, radial compliance gauge, live security check result feed, and 24h data ingestion visualizer.
- **`HostsList.tsx` & `HostDetailModal.tsx`**: Endpoints list with search and filter controls by OS distribution and compliance level. Clicking a host opens a modal displaying installed software packages and individual CIS check breakdowns.
- **`PackageInventory.tsx`**: Global searchable package inventory across all monitored hosts with package manager filters.
- **`CISBenchmarkSuite.tsx`**: Interactive rule browser for Level 1 CIS Benchmarks, with inline AI Fix modal triggering Gemini-generated remediation scripts.
- **`AgentSimulatorModal.tsx`**: In-browser terminal running simulated Go agent scans in real-time.
- **`GoAgentCode.tsx`**: Embedded IDE for inspecting Go source code files (`main.go`, `collector.go`, `cis.go`, `client.go`, `install.sh`, `security-agent.service`) with direct download capabilities.
- **`ApiDocs.tsx`**: REST API documentation with sample request/response payloads and copyable `curl` commands.

---

## 📡 REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server health status, version, and active monitored host count. |
| `POST` | `/api/ingest` | Ingests telemetry payload from a Go agent or simulator. |
| `GET` | `/api/hosts` | Lists all monitored Linux host endpoints and compliance summaries. |
| `GET` | `/api/hosts/:id` | Returns complete host details, package list, and CIS audit results. |
| `DELETE` | `/api/hosts/:id` | Purges telemetry record for a specific host ID. |
| `GET` | `/api/apps` | Queries installed packages across hosts (supports `?q=`, `?host_id=`, `?manager=`). |
| `GET` | `/api/cis-results` | Queries CIS audit findings across hosts (supports `?status=`, `?category=`). |
| `GET` | `/api/agent/code` | Retrieves Go agent source code files and configuration templates. |
| `GET` | `/api/agent/download/:type` | Downloads installer scripts (`install.sh`), systemd unit files, or Go code. |
| `POST` | `/api/simulate` | Triggers a virtual agent simulation run for testing. |
| `POST` | `/api/ai/remediate` | Generates Gemini AI bash remediation scripts for failing CIS checks. |

---

## 🚀 Deployment & Installation

### Option A: One-Line Agent Installer (Target Linux Endpoint)

Run the following command on any Ubuntu, Debian, RHEL, or Alpine Linux host as root or sudo:

```bash
curl -sSL http://<your-gopherguard-server>/api/agent/download/install.sh | sudo bash -s -- --server http://<your-gopherguard-server>/api/ingest
```

The script automatically:
1. Detects OS distribution and CPU architecture.
2. Creates system directory `/etc/gopherguard`.
3. Downloads or builds the `gopherguard-agent` binary to `/usr/local/bin/`.
4. Installs and registers the systemd service `/etc/systemd/system/gopherguard-agent.service`.
5. Enables and starts the background daemon.

### Option B: Manual Systemd Service Setup

1. **Create Configuration File (`/etc/gopherguard/config.json`):**
   ```json
   {
     "server_url": "http://your-server-ip:3000/api/ingest",
     "interval_sec": 300,
     "enable_cis_audit": true,
     "enable_pkg_scan": true
   }
   ```

2. **Create Systemd Unit (`/etc/systemd/system/gopherguard-agent.service`):**
   ```ini
   [Unit]
   Description=GopherGuard Linux Security Agent & CIS Auditor
   After=network.target network-online.target
   Wants=network-online.target

   [Service]
   Type=simple
   ExecStart=/usr/local/bin/gopherguard-agent --config /etc/gopherguard/config.json
   Restart=always
   RestartSec=10s
   User=root

   [Install]
   WantedBy=multi-user.target
   ```

3. **Start Service:**
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now gopherguard-agent
   ```

### Option C: Vercel Deployment

GopherGuard includes native Vercel Serverless Function routing configured via `vercel.json` and `api/index.ts`:

1. Import or connect your repository to Vercel.
2. In the Vercel Project Settings, add `GEMINI_API_KEY` under **Environment Variables** (for AI Bash Remediation).
3. Deploy! Vercel automatically routes `/api/*` endpoint requests to `api/index.ts` serverless function and serves static frontend assets.

---

## 💻 Local Development Setup

To run GopherGuard locally in development mode:

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/gopherguard/gopherguard.git
   cd gopherguard
   ```

2. **Configure Environment Variables:**
   Create `.env` or `.env.example`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   NODE_ENV=development
   ```

3. **Install Dependencies:**
   ```bash
   npm install
   ```

4. **Start Development Server:**
   ```bash
   npm run dev
   ```
   The backend server and Vite frontend will start concurrently on `http://localhost:3000`.

5. **Build for Production:**
   ```bash
   npm run build
   npm start
   ```

---

## 📂 Project Directory Structure

```
gopherguard/
├── .env.example              # Environment variable definitions (GEMINI_API_KEY)
├── index.html                # Vite HTML entrypoint
├── package.json              # Dependencies and build scripts
├── server.ts                 # Express Node.js ingestion backend & REST API
├── tsconfig.json             # TypeScript compiler settings
├── vite.config.ts            # Vite bundler configuration
└── src/
    ├── App.tsx               # Main application component & navigation router
    ├── index.css             # Tailwind CSS imports & custom styles
    ├── main.tsx              # React entry point
    ├── types.ts              # TypeScript interfaces (Host, CISCheckResult, InstalledPackage, etc.)
    ├── components/
    │   ├── AgentSimulatorModal.tsx # In-browser virtual agent simulation terminal
    │   ├── ApiDocs.tsx             # Interactive REST API documentation component
    │   ├── CISBenchmarkSuite.tsx   # CIS audit findings browser & AI remediation modal
    │   ├── DeployModal.tsx         # Agent quick-deploy installer modal
    │   ├── GoAgentCode.tsx         # Go source code viewer & downloader component
    │   ├── HostDetailModal.tsx     # Comprehensive single-host inspect view
    │   ├── HostsList.tsx           # Monitored host fleet list view
    │   ├── Navbar.tsx              # App header & navigation tabs
    │   ├── OverviewDashboard.tsx   # Bento-grid dashboard view
    │   └── PackageInventory.tsx    # Global package inventory search view
    └── data/
        ├── defaultHosts.ts         # Pre-populated telemetry sample data
        └── goAgentSource.ts        # Embedded Go agent source files & install scripts
```

---

## 🔒 Security & Compliance Disclaimer

GopherGuard CIS Benchmarks are mapped against official **CIS Level 1 Guidelines for Linux**. AI-generated bash remediation scripts produced via Gemini should be tested in non-production staging environments prior to production deployment.

---

## 📄 License

GopherGuard is released under the [MIT License](LICENSE).
