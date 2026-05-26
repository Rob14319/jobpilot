# JobPilot // Autonomous AI Career Operating System

JobPilot is a production-grade, autonomous career acquisition agent that acts like an "AI Operating System" for job hunters. Designed with hyper-premium, next-generation Tesla/Linear aesthetics, JobPilot automates the entire career search lifecycle: scraping job boards, optimizing ATS-parsed resumes via LLMs, syncing session cookies securely, and executing browser forms (headlessly via Playwright) in real-time, showing live visual updates.

---

## 🌌 System Architecture Design

```
                     +---------------------------------------+
                     |    Next.js Web / React Native Expo    |
                     +---------------------------------------+
                                         |
                                (WebSockets / JSON)
                                         v
                     +---------------------------------------+
                     |    Node.js Express API & WS Gateway   |
                     +---------------------------------------+
                        /                |                \
                       v                 v                 v
           +----------------+  +-------------------+  +--------------+
           |  Redis BullMQ  |  | OpenAI/Claude API |  |  PostgreSQL  |
           +----------------+  +-------------------+  +--------------+
                   |
             (Triggers Job)
                   v
     +---------------------------+
     | Distributed Browser Pool  |
     | - Playwright Stealth      |
     | - Captcha / Evasion Hub   |
     +---------------------------+
```

---

## 📂 Project Structure

```
JobPilot/
├── package.json               # Monorepo task orchestrations
├── docker-compose.yml         # Container coordinator (Postgres, Redis, App Services)
├── backend/                   # Node.js API Gateway & WebSocket Broadcaster
│   ├── src/server.ts          # Express API endpoints & real-time telemetry stream
│   ├── prisma/schema.prisma   # PostgreSQL DB schema blueprint
│   └── Dockerfile             # Multi-stage production container
├── web/                       # Next.js App Router (Tailwind CSS & Framer Motion)
│   ├── src/app/page.tsx       # Breathtaking glassmorphic visual cockpit dashboard
│   ├── src/app/globals.css    # Neon shadows, scanlines & premium visual theme
│   └── Dockerfile             # Production optimized frontend container
├── automation/                # Headless browser automation workers
│   ├── src/worker.ts          # BullMQ worker process queue scanner
│   ├── src/playbooks/         # Playwright form crawlers (Base, Greenhouse, Lever)
│   └── Dockerfile             # Isolated browser runtime containing Chromium
└── mobile/                    # React Native Expo Mobile Application
    └── App.tsx                # Secure biometric-locked mirrored dashboard screen
```

---

## ⚡ Setup & Developer Guide

### Prerequisites
- [Node.js v20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/)

### Standard Local Installation
1. Clone the project and navigate into workspace:
   ```bash
   cd c:/Users/ROBIN/Desktop/JobPilot
   ```
2. Setup package dependencies:
   ```bash
   npm run install:all
   ```
3. Run the complete ecosystem in concurrent developer modes:
   - Start the core backend server (WebSocket and Mock REST gateway):
     ```bash
     npm run dev:backend
     ```
   - Launch the futuristic Next.js Dashboard:
     ```bash
     npm run dev:web
     ```
   - Start the browser automation module:
     ```bash
     npm run dev:automation
     ```
   - Deploy mobile preview:
     ```bash
     cd mobile && npm run web
     ```

### 🐳 Production Docker Container Build
Orchestrate the entire platform (PostgreSQL database, Redis queuing layer, API gateway, Next.js web application, and isolated browser worker nodes) in a single unified run command:
```bash
docker-compose up --build
```

---

## 🛡️ Evasions & Anti-Bot Protection
JobPilot's Playwright workers run in stealth configuration:
- Overriding `navigator.webdriver` declarations to avoid detection.
- Injecting unmasked WebGL renderers mimicking real client GPU contexts (e.g. Iris Graphics).
- Mirroring human mechanical typing dynamics (irregular keystroke latency intervals).
- Cookie session synchronization uploads cookies (`li_at`) via extensions to bypass standard password challenge blocks.

---

## 🔐 Biometric Mobile Shielding
The Expo Mobile app implements standard `expo-local-authentication` biometric blocks. Secure credentials, authorization hashes, and synced cookie payloads are persisted on device nodes using standard `expo-secure-store` hardware level encryptions.
