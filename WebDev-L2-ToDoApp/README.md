# Vortex To-Do — Premium Task Manager

A complete, modern, glassmorphic To-Do Web Application built for the **Oasis Infobyte Web Development Internship (OIBSIP) - Level 2**.

Vortex is designed to showcase modern front-end design elements, including CSS custom variables (Light/Dark themes), ambient blurred background circles, glassmorphism card styling (`backdrop-filter`), smooth CSS interactive transitions, custom toast alerts, and complete offline persistence using browser `localStorage`.

---

## 🚀 Tech Stack

*   **HTML5:** Semantic layouts (`<header>`, `<main>`, `<section>`, `<footer>`, `<aside>`).
*   **CSS3:** Flexbox, Grid, custom properties (variables), theme selectors, Keyframe animations, and Glassmorphism effects.
*   **Vanilla JavaScript:** ES6 modular coding structure, custom DOM event delegations (`addEventListener`), browser storage bindings.
*   **Vite:** Ultra-fast local development server and optimized assets bundler.

---

## 📂 Project Architecture

```text
WebDev-L2-ToDoApp/
│── index.html          # Core markup file containing UI layout blocks
│── style.css           # Custom stylesheets defining themes, variables, and responsive layout
│── script.js           # Main JS engine managing task list state, rendering loops, and UI hooks
│── vite.config.js      # Vite build configuration (serves static assets on port 3000)
│── package.json        # Project metadata and development scripts
└── README.md           # Documentation and guidelines
```

---

## ✨ Features Breakdown

### Mandatory Features (OIBSIP Requirements)
1.  **Input + Add Task Action:** A text field coupled with an "Add Task" button. Tasks require content validation (empty/whitespace inputs display a warning toast and are rejected).
2.  **Pending Tasks List:** Newly created tasks appear immediately inside the Pending section.
3.  **Complete Task Functionality:** Checkbox toggles that move completed tasks dynamically to the Completed Tasks list. Toggling off moves tasks back to the Pending section.
4.  **Inline Edit Task Panel:** Click the edit icon to transform a task card into an input box with a priority selector. Changes are saved instantly with validation checks.
5.  **Delete Task:** A trash can button allows permanent removal of any task.
6.  **Task Counters Dashboard:** Displays real-time metrics for:
    *   *X Pending Tasks*
    *   *Y Completed Tasks*
    *   *Total Tasks*
    *   *Completion Progress %* (Visual progress bar)
7.  **Timestamp Logging:** Adds a creation timestamp (e.g. `Jul 5, 11:47 AM`) and a completion timestamp when a task is checked off.
8.  **localStorage Persistence:** Tasks and selected theme choices are persisted locally. Refreshing the browser or closing the window retains all data.
9.  **Empty State Graphics:** Displays clear notifications when lists are empty:
    *   Pending empty → “No pending tasks 🎉”
    *   Completed empty → “No completed tasks yet”

### Advanced Bonus Features
10. **Task Priority:** Color-coded priority indicators (High: Red, Medium: Orange, Low: Blue) to sort and prioritize items.
11. **Live Search:** Filters tasks dynamically in real time as characters are typed into the search bar.
12. **Filters (Tab Navigation):** Quick tab buttons to filter card views by **All**, **Pending**, or **Completed**.
13. **Dark / Light Mode Toggle:** Smooth shifting color themes using customized variables, keeping the modern glass appearance in both profiles.
14. **CSS Motion & Animations:** Fade-ins, slide-ups, custom check transitions, and progress bar animations.
15. **Toast Notifications:** A customized floating notification engine to alert the user of actions like Task Added, Completed, Deleted, or Cleared.

---

## ⚡ How to Run Locally

Follow these instructions to run the application in a local browser environment:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v16+) installed.

### 1. Install Dependencies
Navigate to the directory and install Vite:
```bash
npm install
```

### 2. Launch Local Development Server
Start the Vite local environment:
```bash
npm run dev
```
Vite will boot up and automatically open the application at `http://localhost:3000`. If port `3000` is already in use, it will automatically launch on the next available port (e.g. `3001`).

### 3. Build for Production
Bundle and optimize all code into a small, production-ready release folder (`dist/`):
```bash
npm run build
```

---

## 🛠️ OIBSIP Checklist Verification

| Requirement | Status | Verification Detail |
| :--- | :--- | :--- |
| Input & Add button | **Pass** | `addTaskForm` handles submission, inputs checked for spaces, errors spawn custom warnings. |
| Pending task rendering | **Pass** | Renders automatically. Shows task text, creation time, and priority badge. |
| Completion flow | **Pass** | Checking check-box fires `toggleTaskComplete()`, stamps completion time, and shifts list. |
| Inline Editing | **Pass** | Pressing the edit button replaces the task element with editable fields. Saves text and priority. |
| Deletion | **Pass** | Deletes elements by filtering the array by ID. Saves immediately. |
| Task Counters | **Pass** | Dashboard display shows numerical counters and active progress bars. |
| Timestamp Features | **Pass** | Records `createdAt` on add and `completedAt` on check. |
| LocalStorage hooks | **Pass** | Saves `vortex_tasks` and `vortex_theme` stringified payloads. Loads on `DOMContentLoaded`. |
| Empty States | **Pass** | Checked dynamically in render loop. Adds placeholder elements when arrays are empty. |
| Priority Level | **Pass** | Selectable priority colors the task container border and adds status badges. |
| Search box | **Pass** | Processes real-time searches with clear input options. |
| Filter tabs | **Pass** | Splits list presentation into All / Pending / Completed. |
| Dark Mode Toggle | **Pass** | Switches themes via HTML `data-theme` variable bindings. |
| Smooth animations | **Pass** | Powered by CSS transitions and keyframes. |
| Toast notifications | **Pass** | Custom JavaScript-controlled notifications. |
| Vanilla JS Rules | **Pass** | Code relies strictly on standard Event Listeners (`addEventListener`) and DOM manipulation. |
