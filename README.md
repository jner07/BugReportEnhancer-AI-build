# Bug Report Enhancer 🐛🚀

An AI-powered local web application that turns screenshots into detailed JIRA bug tickets. Drop a screenshot, add optional notes, and let **Llama 4 Scout** (via GROQ) analyze the image — then automatically create a JIRA Bug issue with the AI-generated report and attached screenshot.

![Main Page](docs/Screenshot%202026-02-25%20131346.png)

## ✨ Features

- **Drag & Drop** — Drop screenshots directly onto the app or click to browse
- **AI-Powered Analysis** — Uses GROQ's Llama 4 Scout (multimodal) to generate structured bug reports from screenshots
- **JIRA Integration** — Automatically creates Bug issues in your JIRA project with AI-generated descriptions
- **Screenshot Attachment** — Original screenshots are attached to the JIRA ticket
- **Connection Testing** — Test your JIRA and GROQ connections before using the app
- **Settings Persistence** — Your configuration is saved locally between sessions
- **Premium Dark UI** — Modern glassmorphism design with smooth animations

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript |
| Backend | Express.js, TypeScript |
| AI | GROQ SDK, Llama 4 Scout (`meta-llama/llama-4-scout-17b-16e-instruct`) |
| Ticketing | JIRA REST API v3 |
| Styling | Vanilla CSS (dark theme, glassmorphism) |

## 📋 Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- A **GROQ API key** — [Get one free at console.groq.com](https://console.groq.com)
- A **JIRA Cloud** account with an API token — [Generate here](https://id.atlassian.com/manage-profile/security/api-tokens)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/jner07/BugReportEnhancer-AI-build.git
cd BugReportEnhancer-AI-build
```

### 2. Install dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

### 3. Start the application

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 3001)
cd server
npm run dev

# Terminal 2 — Frontend (port 5173)
npm run dev
```

### 4. Open in browser

Navigate to [http://localhost:5173](http://localhost:5173)

## ⚙️ Configuration

Click the **Settings** button in the top-right corner and fill in:

### JIRA Connection
| Field | Example |
|-------|---------|
| Connection URL | `https://yourcompany.atlassian.net` |
| Project Key | `VWO` |
| Email | `you@company.com` |
| API Token | Your JIRA API token |
| Issue Type | `Bug` |

### GROQ API
| Field | Example |
|-------|---------|
| API Key | `gsk_...` |

Use the **Test Connection** buttons to verify both integrations before saving.

## 📁 Project Structure

```
BugReportEnhancer/
├── index.html               # Entry HTML
├── package.json             # Frontend dependencies
├── vite.config.ts           # Vite config with API proxy
├── tsconfig.json            # Frontend TypeScript config
├── src/
│   ├── main.tsx             # React entry point
│   ├── App.tsx              # Root component
│   ├── types.ts             # Shared TypeScript types
│   ├── index.css            # Premium dark theme styles
│   └── components/
│       ├── MainPage.tsx     # Main page (drop zone, notes, submit)
│       ├── DropZone.tsx     # Drag-and-drop component
│       └── SettingsModal.tsx # Settings modal
├── server/
│   ├── package.json         # Backend dependencies
│   ├── tsconfig.json        # Backend TypeScript config
│   └── src/
│       ├── index.ts         # Express server entry
│       ├── config.ts        # Settings file management
│       ├── routes/
│       │   ├── settings.ts  # Settings CRUD + test endpoints
│       │   ├── groq.ts      # Screenshot analysis endpoint
│       │   └── jira.ts      # JIRA ticket creation endpoint
│       └── services/
│           ├── groq.service.ts  # GROQ Llama Scout integration
│           └── jira.service.ts  # JIRA REST API integration
└── docs/                    # Design screenshots
```

## 🔄 How It Works

1. **Drop a screenshot** on the app and optionally add notes
2. Click **"Analyse and push to JIRA"**
3. The screenshot is sent to **GROQ Llama 4 Scout** for multimodal analysis
4. The AI generates a structured bug report (summary, description, steps, severity)
5. A **JIRA Bug issue** is created with the AI report as description
6. The original **screenshot is attached** to the JIRA ticket
7. You get a direct link to the created JIRA ticket

## 📄 License

MIT
