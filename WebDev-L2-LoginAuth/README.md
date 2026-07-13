# SecureAuth Pro - Advanced Security Authorization Terminal

A complete, modern, and highly secure **Role-Based Authentication & Authorization System** built for the **Oasis Infobyte Internship (OIBSIP)**.

Featuring a premium dark cyber-security theme, this project employs glassmorphic interfaces, real-time security checking, responsive grids, cryptographic hashing, access lockout timers, and administrator administration tables.

---

## 🚀 Advanced Features

1. **Cryptographic Integrity**:
   - Zero plain-text password storage. Passwords undergo client-side **SHA-256 Hashing** locally using the native browser **Web Crypto API** (`crypto.subtle.digest`) before persisting in the browser.
2. **Role-Based Authentication**:
   - Distinct **User** and **Admin** roles.
   - Login routing dynamically locks/routes operators to their corresponding panels.
3. **Lockout Countermeasures**:
   - Track failed attempts per user in `localStorage`.
   - After **3 failed login attempts**, the username is locked out for **60 seconds**.
   - An interactive cooldown timer displays on the login screen, updating in real-time.
4. **Identity Recovery (Forgot Password)**:
   - Recover credentials using a secret passphrase verified against the account database.
5. **Remember Me Cache**:
   - Saves username in local client storage to pre-populate inputs on return.
6. **Command Dashboard (Standard User)**:
   - Displays session profile telemetry.
   - Includes a secure temporary API key generation widget.
   - Displays personal user activity logs in a simulated real-time terminal.
7. **Admin Control Panel (Protected)**:
   - Route protection: Redirects non-admins who try to gain unauthorized entry.
   - **System Telemetry metrics**: Live counts of users, lockouts, and total audit logs.
   - **User Management Administration Panel**: Lists all accounts, allows admins to reset lockouts, swap clearance roles, or delete users. Includes self-destruction protection checks.
   - **Global Audit Log Viewer**: Audit actions performed by all users across the system (failures, registration, updates, lockouts, deletions).

---

## 📂 Project Structure

```text
WebDev-L2-LoginAuth/
├── index.html            # Login terminal, Remember Me, Forgot Password modal
├── register.html         # User/Admin registration form with password validator
├── dashboard.html        # Secure User Control Panel (Protected)
├── admin.html            # Secure Admin command center & user editor (Protected)
├── css/
│   └── style.css         # Unified cyber-security stylesheet (theme, glow orbs, animations)
├── js/
│   ├── auth.js           # Shared authentication core (hashing, lockout, logic)
│   ├── dashboard.js      # User-specific dashboard rendering & user logs
│   └── admin.js          # Admin-specific user manager, logs, and systems overview
└── README.md             # Project documentation
```

---

## ⚙️ Technologies Used

- **HTML5**: Structured semantic layouts.
- **CSS3 (Vanilla)**: Theme variables, blur filters, custom table grids, and floating orb keyframes.
- **JavaScript (Vanilla JS)**: Async handlers, storage APIs, page redirection locks, and Web Crypto APIs.
- **localStorage**: Client-side persistent session, attempts database, and activity logging.
- **FontAwesome**: UI vectors & brand logos.
- **Orbitron, Inter & Share Tech Mono (Google Fonts)**: Cybernetic mono & geometric typography.

---

## 💻 How to Run the Project

### Option A: Serve with local Vite Server (Recommended)
This codebase comes with a preconfigured Vite setup to serve files quickly and enable Hot Module Replacement (HMR).

1. Install project dev dependencies (requires [Node.js](https://nodejs.org/)):
   ```bash
   npm install
   ```
2. Start the local server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to `http://localhost:3000`.

### Option B: Direct File Execution (Static)
You do not need Node.js or any installations to open the project!
1. Double-click `index.html` inside the `WebDev-L2-LoginAuth` folder to open it directly in any modern browser.
2. Navigate between pages using the links in the forms.

---

## 🔐 Default Credentials (Pre-seeded Demo Accounts)

To simplify evaluation and testing, the application automatically seeds two test profiles upon initial loading:

1. **Super Administrator Account**:
   - **Username**: `agent_neo`
   - **Password**: `password123`
   - **Secret Recovery Passphrase**: `morpheus`
2. **Standard User Account**:
   - **Username**: `trinity`
   - **Password**: `password123`
   - **Secret Recovery Passphrase**: `zion`

*Note: Creating custom system administrators via `register.html` requires entering the Admin Access Passcode: `ADMIN123`.*
