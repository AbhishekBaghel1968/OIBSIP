/* ==========================================================================
   SecureAuth Pro - Admin Dashboard Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Guard check: ensures only logged-in Admins can access this page
    const session = protectRoute('admin');
    if (!session) return; // Exit if unauthorized redirecting

    // 1. POPULATE ADMIN PROFILE FIELDS
    document.getElementById('dash-username').innerText = session.username;
    document.getElementById('profile-name').innerText = session.username;
    document.getElementById('profile-email').innerText = session.email;
    
    // Display login time
    const loginDate = new Date(session.loggedInAt);
    document.getElementById('profile-login-time').innerText = loginDate.toLocaleTimeString();

    // 2. RENDER CONTROL CONTROLLERS
    refreshAdminDashboard(session.username);

    // 3. SECURE LOGOUT LINK
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    }
});

// --- Main function to refresh user database, logs, and metrics ---
function refreshAdminDashboard(adminUsername) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const logs = JSON.parse(localStorage.getItem('activity_logs')) || [];

    // Calculate metrics
    calculateMetrics(users, logs);

    // Render users list table
    renderUsersTable(users, adminUsername);

    // Render system security logs
    renderSystemLogs(logs);
}

// --- Calculate and populate systems telemetry metrics ---
function calculateMetrics(users, logs) {
    const totalUsers = users.length;
    
    // Calculate how many users are currently locked out
    const now = new Date().getTime();
    const lockedUsers = users.filter(u => {
        if (!u.lockoutUntil) return false;
        return new Date(u.lockoutUntil).getTime() > now;
    }).length;

    const totalLogs = logs.length;

    document.getElementById('metric-total-users').innerText = totalUsers;
    document.getElementById('metric-locked-users').innerText = lockedUsers;
    document.getElementById('metric-total-logs').innerText = totalLogs;
}

// --- Render User Management Table ---
function renderUsersTable(users, adminUsername) {
    const tableBody = document.getElementById('users-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = '';

    const now = new Date().getTime();

    users.forEach((user, index) => {
        const tr = document.createElement('tr');

        // Check if user is locked out
        const isLocked = user.lockoutUntil && (new Date(user.lockoutUntil).getTime() > now);
        const statusBadge = isLocked 
            ? `<span class="badge badge-locked">Locked</span>` 
            : `<span class="badge badge-active">Active</span>`;

        const roleBadge = user.role === 'admin' 
            ? `<span class="badge badge-admin">Admin</span>` 
            : `<span class="badge badge-user">User</span>`;

        // Action buttons
        let actions = '';
        
        // Prevent administrative self-destruction / role-demotion
        const isSelf = user.username.toLowerCase() === adminUsername.toLowerCase();

        if (isSelf) {
            actions = `<span style="font-size:0.75rem; color:var(--text-muted);">Current Active Admin</span>`;
        } else {
            // Lockout Unlock Action button
            if (isLocked) {
                actions += `<button class="btn-sm btn-sm-primary" onclick="unlockUser(${index}, '${adminUsername}')">
                                <i class="fa-solid fa-key-skeleton"></i> Unlock
                            </button> `;
            }
            // Toggle Role Action button
            actions += `<button class="btn-sm btn-sm-warn" onclick="toggleRole(${index}, '${adminUsername}')">
                            <i class="fa-solid fa-arrows-left-right"></i> Swap Role
                        </button> `;
            // Delete Account Action button
            actions += `<button class="btn-sm btn-sm-danger" onclick="deleteUser(${index}, '${adminUsername}')">
                            <i class="fa-solid fa-trash-can"></i> Delete
                        </button>`;
        }

        tr.innerHTML = `
            <td><strong>${user.username}</strong></td>
            <td>${user.email}</td>
            <td>${roleBadge}</td>
            <td>${statusBadge}</td>
            <td>${actions}</td>
        `;

        tableBody.appendChild(tr);
    });
}

// --- Render Global Systems Security Logs ---
function renderSystemLogs(logs) {
    const terminalBox = document.getElementById('terminal-log');
    if (!terminalBox) return;

    terminalBox.innerHTML = '';

    // Show latest logs first
    const chronologicalLogs = [...logs].reverse();

    if (chronologicalLogs.length === 0) {
        const line = document.createElement('div');
        line.className = 'terminal-line warn';
        line.innerText = `[SYS_WARN] Global systems logs empty. Secure kernel initialized.`;
        terminalBox.appendChild(line);
        return;
    }

    chronologicalLogs.forEach(log => {
        const line = document.createElement('div');
        
        // Pick class based on log severity/status
        if (log.status === 'SUCCESS') {
            line.className = 'terminal-line success';
        } else if (log.status === 'FAILURE') {
            line.className = 'terminal-line error';
        } else {
            line.className = 'terminal-line warn';
        }

        const date = new Date(log.timestamp);
        const timeStr = date.toLocaleTimeString() + ' ' + date.toLocaleDateString();
        
        line.innerText = `[${timeStr}] [${log.status}] [User: ${log.username}] ${log.action}`;
        terminalBox.appendChild(line);
    });
}

// --- USER ADMINISTRATION METHODS ---

// 1. Reset user lockout
window.unlockUser = (userIndex, adminUsername) => {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (userIndex >= users.length) return;

    const user = users[userIndex];
    user.lockoutUntil = null;
    user.failedAttempts = 0;
    users[userIndex] = user;

    localStorage.setItem('users', JSON.stringify(users));
    logSystemActivity(user.username, `Lockout manually reset by administrator: "${adminUsername}"`, "SUCCESS");

    refreshAdminDashboard(adminUsername);
};

// 2. Change role promotion / demotion
window.toggleRole = (userIndex, adminUsername) => {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (userIndex >= users.length) return;

    const user = users[userIndex];
    const oldRole = user.role;
    user.role = oldRole === 'admin' ? 'user' : 'admin';
    users[userIndex] = user;

    localStorage.setItem('users', JSON.stringify(users));
    logSystemActivity(user.username, `Role changed from "${oldRole}" to "${user.role}" by administrator: "${adminUsername}"`, "SUCCESS");

    refreshAdminDashboard(adminUsername);
};

// 3. Delete account
window.deleteUser = (userIndex, adminUsername) => {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (userIndex >= users.length) return;

    const targetUser = users[userIndex];
    
    // Safety check - cannot self-delete
    if (targetUser.username.toLowerCase() === adminUsername.toLowerCase()) {
        alert("Action Denied: You cannot delete your own administrative session.");
        return;
    }

    if (confirm(`CRITICAL HAZARD: Are you sure you want to permanently delete the identity profile of "${targetUser.username}"?`)) {
        users.splice(userIndex, 1);
        localStorage.setItem('users', JSON.stringify(users));
        
        logSystemActivity(targetUser.username, `Profile DELETED from security core by administrator: "${adminUsername}"`, "WARN");

        refreshAdminDashboard(adminUsername);
    }
};
