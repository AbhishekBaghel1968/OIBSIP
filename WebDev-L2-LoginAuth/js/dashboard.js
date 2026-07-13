/* ==========================================================================
   SecureAuth Pro - User Dashboard Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Guard check: ensures only logged-in Users can access this page
    const session = protectRoute('user');
    if (!session) return; // Exit if unauthorized redirecting

    // Load full user details from DB
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const fullUser = users.find(u => u.username.toLowerCase() === session.username.toLowerCase());

    // 1. POPULATE USER PROFILE FIELDS
    document.getElementById('dash-username').innerText = session.username;
    document.getElementById('profile-name').innerText = session.username;
    document.getElementById('profile-email').innerText = session.email;
    
    // Display login time
    const loginDate = new Date(session.loggedInAt);
    document.getElementById('profile-login-time').innerText = loginDate.toLocaleTimeString();

    // Display registration time
    if (fullUser && fullUser.registeredAt) {
        const regDate = new Date(fullUser.registeredAt);
        document.getElementById('profile-reg-time').innerText = regDate.toLocaleDateString();
    } else {
        document.getElementById('profile-reg-time').innerText = "N/A";
    }

    // 2. RENDER PERSONAL ACTIVITY LOGS IN CYBER TERMINAL
    renderUserLogs(session.username);

    // 3. SECURE LOGOUT LINK
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    }

    // 4. TERMINAL DIAGNOSTIC EMULATION
    startTerminalDiagnostic(session.username);

    // 5. SECURE KEY GENERATION DEMO (MICRO-INTERACTION)
    const genTokenBtn = document.getElementById('gen-token-btn');
    const tokenDisplay = document.getElementById('token-display');
    if (genTokenBtn && tokenDisplay) {
        genTokenBtn.addEventListener('click', () => {
            const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
            let token = "TOKEN-";
            for (let i = 0; i < 16; i++) {
                token += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            tokenDisplay.innerText = token;
            tokenDisplay.style.color = "var(--status-success)";
            
            // Log interaction
            logSystemActivity(session.username, "Generated temporary API access token.", "SUCCESS");
            
            // Re-render logs in the background
            renderUserLogs(session.username);
        });
    }
});

// --- Renders user's personal activity logs ---
function renderUserLogs(username) {
    const terminalBox = document.getElementById('terminal-log');
    if (!terminalBox) return;

    // Clear loading placeholder
    terminalBox.innerHTML = '';

    const logs = JSON.parse(localStorage.getItem('activity_logs')) || [];
    
    // Filter logs for this specific user
    const userLogs = logs.filter(log => log.username.toLowerCase() === username.toLowerCase());

    if (userLogs.length === 0) {
        const line = document.createElement('div');
        line.className = 'terminal-line warn';
        line.innerText = `[SYS_WARN] No activity logs recorded for "${username}".`;
        terminalBox.appendChild(line);
        return;
    }

    // Render logs (newest first or chronological)
    // We'll show the last 8 entries in chronological order to simulate a boot screen log
    const recentLogs = userLogs.slice(-8);
    recentLogs.forEach(log => {
        const line = document.createElement('div');
        line.className = `terminal-line ${log.status.toLowerCase() === 'success' ? 'success' : 'error'}`;
        
        const timestamp = new Date(log.timestamp).toLocaleTimeString();
        line.innerText = `[${timestamp}] [${log.status}] ${log.action}`;
        terminalBox.appendChild(line);
    });

    // Auto-scroll to bottom of terminal
    terminalBox.scrollTop = terminalBox.scrollHeight;
}

// --- Dynamic Diagnostics simulation ---
function startTerminalDiagnostic(username) {
    const terminalBox = document.getElementById('terminal-log');
    if (!terminalBox) return;

    const items = [
        `[SYS_CONN] Establishing tunnel to node_0x7F...`,
        `[SYS_SEC] Counter-intrusion firewall: ACTIVE`,
        `[SYS_SYS] Core memory scan complete. Zero threats detected.`
    ];

    let delay = 1000;
    items.forEach(text => {
        setTimeout(() => {
            const line = document.createElement('div');
            line.className = 'terminal-line';
            const timestamp = new Date().toLocaleTimeString();
            line.innerText = `[${timestamp}] [INFO] ${text}`;
            terminalBox.appendChild(line);
            terminalBox.scrollTop = terminalBox.scrollHeight;
        }, delay);
        delay += 1200;
    });
}
