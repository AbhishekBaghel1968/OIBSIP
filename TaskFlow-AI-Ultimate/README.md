# TaskFlow AI Ultimate 🚀

A production-grade AI-powered Smart Productivity and Task Management Web Application. It combines task planning, focus timers, voice controls, intelligent subtask breakdowns, collaborative workspace boards, gamification elements, and detailed charts analytics.

---

## Technical Architecture

TaskFlow AI Ultimate is built using a modern decoupled client-server architecture:

```
TaskFlow-AI-Ultimate/
│
├── backend/
│   ├── routes/              # Express API endpoints mapping
│   ├── middleware/          # Protected JWT authentication verifies
│   ├── db.js                # Mongo Mongoose schemas + Fallback DB controller
│   └── server.js            # Node main API configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Header, Sidebar, CommandPalette
│   │   ├── pages/           # Dashboard, Calendar, Analytics, Workspaces...
│   │   ├── context/         # Auth, Task, Theme global states
│   │   └── App.jsx          # ReactRouter paths loading
│   └── tailwind.config.js   # Cyberpunk variables customization
│
└── README.md
```

### Core Technologies
- **Frontend Client**: React.js, Tailwind CSS (for layout structures and theme styles), Recharts (for dashboards), Canvas Confetti (gamification effects).
- **Backend API**: Node.js + Express.js, Multer (for task file attachments), Bcryptjs & JWT (for identity authentication).
- **Database Engine**: MongoDB / Mongoose, with a **transparent offline local JSON database fallback** (`db_fallback.json`) that executes automatically if no local MongoDB instance is detected.

---

## Features Matrix

1. **Intelligent Scheduling & AI**:
   - *AI Task Breakdown*: Generates step-by-step modular subtasks lists inside task detail cards.
   - *AI Auto-Scheduler*: Creates optimized daily agenda timelines starting from 9:00 AM (allocating durations and break periods).
   - *AI Chatbot*: Conversational floating widget to request workflow advice.
   - *AI Priority & Risk Predictor*: Automates task priority labels and deadline failure risk warnings.
2. **Advanced Workspace Features**:
   - *HTML5 Native Drag-and-Drop*: Snappy, dependency-free row ordering.
   - *Bulk Actions*: Check multiple items to delete or complete simultaneously.
   - *Attachments & Discussions*: Multer file uploads and team comment fields.
   - *Global Command Palette*: Ctrl + K shortcut bar to jump pages, search terms, or run slash macro commands.
3. **Voice Commands**:
   - Uses browser Web Speech API: trigger Pomodoro focus timer or create tasks hands-free by voice transcriptions.
4. **Gamification Progress**:
   - Leveling grids: earn XP on task completion, level up, and unlock digital badges displaying on profile cards.

---

## Quick Startup Guidelines

Follow these commands to boot up the application locally:

### 1. Run the Backend API Server
```bash
cd backend
npm install
npm run dev
```
- Starts the server on port `5000`.
- If MongoDB is not running, look for `⚠️ Falling back to Local JSON database` in console logs. This means the app is fully functional out-of-the-box!

### 2. Run the Frontend React App
```bash
cd frontend
npm install
npm run dev
```
- Starts the client dashboard page on port `3000`.
- Navigate to `http://localhost:3000` to view the application.

---

## Scalability Improvements & Future Upgrades

1. **Gemini API Integration**:
   - Currently, the AI routes are rule-based heuristics to ensure 100% offline capability. Connect to active LLM pipelines by adding:
     ```javascript
     const { GoogleGenAI } = require("@google/generative-ai");
     ```
2. **MongoDB Replica Sets**:
   - Scale task modifications by deploying replica database clusters and indexing search columns.
3. **Redis Caching**:
   - Cache dashboard statistics counters to bypass redundant query reads.
