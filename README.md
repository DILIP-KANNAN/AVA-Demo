# AVA — AI Operating Layer (Web Simulator & Interactive Demo)

This repository contains the interactive web demonstration and simulator for **AVA (Autonomous Voice Assistant & On-Device AI Operating Layer)**.

---

## 🚀 Overview

While AVA is built as an offline on-device Android application (React Native + Kotlin native bridges + local Qwen3-4B inference via `llama.rn` on Snapdragon 680), this web application simulates and showcases AVA's **Hybrid Intelligence Operating Architecture**:
- **⚡ Fast-Path (Rule-Based Regex Classifier < 15ms):** Direct, deterministic sub-50ms execution of device settings (Wi-Fi, Bluetooth, Volume) without invoking the LLM.
- **🧠 Deep-Path (Local LLM + GBNF Grammar ~1.8s):** Deliberative multi-step ReAct planning, tool binding with strict JSON output, and step-by-step observation and verification.
- **📱 Simulated Android Device:** Visual phone UI mirroring real hardware actions and state feedback.
- **🌐 Multilingual Support:** English, தமிழ் (Tamil), and Tanglish.

---

## 🛠️ Running Locally

### Prerequisites
- Node.js ≥ 18 (Node.js 22 recommended)
- npm ≥ 9

### Instructions
```powershell
# Navigate to the Frontend directory
cd Frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` in your browser.

To verify the production build:
```powershell
npm run build
npm run typecheck
```

---

## 🐳 Running with Docker

### Using Docker Compose (Recommended)
```powershell
# Build and run the container
docker compose up --build -d

# To stop the container
docker compose down
```
Access the application at `http://localhost:3000`.

### Using Plain Docker
```powershell
# Build the image from Frontend directory
cd Frontend
docker build -t ava-demo-site .

# Run the container on port 3000
docker run -d -p 3000:80 --name ava-demo-site ava-demo-site
```

---

## 📁 Repository Structure

```
├── AVA_docs/                 # Comprehensive architecture, plans, and setup guides
│   ├── ARCHITECTURE.md
│   ├── AVA_INTELLIGENCE_EXTENSION_PLAN.md
│   ├── AVA_PROJECT_CONTEXT.md
│   ├── PHASE_2_AGENTIC_PLAN.md
│   └── SETUP.md
├── Backend/                  # Reserved for future backend services
├── Frontend/                 # React 18 + Vite + Tailwind CSS Web Simulator
│   ├── src/
│   │   ├── components/demo/  # PhoneScreen, InteractionPanel, ExecutionTimeline
│   │   ├── config/           # demoTasks, toolRegistry, architecture
│   │   └── hooks/            # useDemoEngine, useSpeechInput
│   ├── Dockerfile            # Multi-stage production container build (Node.js + Nginx)
│   ├── nginx.conf            # Production web server configuration with SPA routing
│   └── package.json
├── docker-compose.yml        # Multi-container orchestration definition
└── README.md
```
