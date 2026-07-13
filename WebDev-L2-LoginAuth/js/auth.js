/* ==========================================================================
   SecureAuth Pro - Authentication Module
   Core capabilities: Hashing, Validation, Lockout, and Session Management
   ========================================================================== */

const LOCKOUT_ATTEMPTS_LIMIT = 3;
const LOCKOUT_COOLDOWN_SEC = 60; // 1-minute lockout
const ADMIN_ACCESS_PASSCODE = "ADMIN123";

// --- SHA-256 Hashing using Web Crypto API ---
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// --- Initialize Database & Activity Logs ---
function initializeDatabase() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check if the database needs migration (e.g. if any user is missing 'role' or 'recoveryPassphrase')
    const needsMigration = users.length > 0 && users.some(u => !u.role || !u.recoveryPassphrase);
    
    // Check if an admin user exists
    const hasAdmin = users.some(u => u.role === 'admin');
    
    // Seed default User & Admin if database is empty, has outdated schema, or lacks an admin
    if (users.length === 0 || needsMigration || !hasAdmin) {
        const defaultAdmin = {
            username: "agent_neo",
            email: "neo@matrix.io",
            passwordHash: "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f", // SHA-256 for 'password123'
            role: "admin",
            recoveryPassphrase: "morpheus",
            registeredAt: new Date().toISOString(),
            failedAttempts: 0,
            lockoutUntil: null
        };
        
        const defaultUser = {
            username: "trinity",
            email: "trinity@matrix.io",
            passwordHash: "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f", // SHA-256 for 'password123'
            role: "user",
            recoveryPassphrase: "zion",
            registeredAt: new Date().toISOString(),
            failedAttempts: 0,
            lockoutUntil: null
        };

        if (users.length === 0 || needsMigration) {
            users = [defaultAdmin, defaultUser];
        } else {
            // Lacks an admin user, let's append the default admin
            users.push(defaultAdmin);
        }
        
        localStorage.setItem('users', JSON.stringify(users));
        
        // Add seeding activity logs
        logSystemActivity("SYSTEM", "Database Seeded with default operator accounts.", "SUCCESS");
    }
}

// --- Create Log Entries ---
function logSystemActivity(username, action, status) {
    const logs = JSON.parse(localStorage.getItem('activity_logs')) || [];
    logs.push({
        id: "LOG-" + Math.floor(100000 + Math.random() * 900000),
        timestamp: new Date().toISOString(),
        username: username,
        action: action,
        status: status,
        ipAddress: "127.0.0.1" // Mock local client address
    });
    localStorage.setItem('activity_logs', JSON.stringify(logs));
}

// --- Session Route Guard check ---
function protectRoute(requiredRole) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        if (!window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
            window.location.href = 'index.html';
        }
        return null;
    }
    
    const role = currentUser.role;

    // Check invalid/undefined role, clear session and send to login
    if (role !== 'user' && role !== 'admin') {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
        return null;
    }

    // Redirect if user attempts to access role-mismatched routes
    if (requiredRole && role !== requiredRole) {
        if (role === 'admin') {
            window.location.href = 'admin.html';
        } else if (role === 'user') {
            window.location.href = 'dashboard.html';
        }
        return null;
    }
    return currentUser;
}

// --- Core Forms Event Listeners setup ---
document.addEventListener('DOMContentLoaded', () => {
    // Run database init
    initializeDatabase();

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const forgotForm = document.getElementById('forgot-form');
    
    // Check if we are on the login page to initialize 'Remember Me' & Password toggle
    if (loginForm) {
        const identifierInput = document.getElementById('login-identifier');
        const passwordInput = document.getElementById('login-password');
        const rememberCheckbox = document.getElementById('login-remember');
        const errorContainer = document.getElementById('error-message');
        const togglePasswordBtn = document.getElementById('toggle-password');
        
        // Forgot password modal controls
        const forgotLink = document.getElementById('forgot-password-link');
        const forgotModal = document.getElementById('forgot-modal');
        const closeModalBtn = document.getElementById('close-modal');

        // Check if there is a remembered user
        const rememberedUser = localStorage.getItem('rememberedUser');
        if (rememberedUser) {
            identifierInput.value = rememberedUser;
            rememberCheckbox.checked = true;
        }

        // Toggle password
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                togglePasswordBtn.classList.toggle('fa-eye');
                togglePasswordBtn.classList.toggle('fa-eye-slash');
            });
        }

        // Handle Forgot Password modal open/close
        if (forgotLink && forgotModal && closeModalBtn) {
            forgotLink.addEventListener('click', (e) => {
                e.preventDefault();
                forgotModal.classList.add('active');
            });
            closeModalBtn.addEventListener('click', () => {
                forgotModal.classList.remove('active');
                if (forgotForm) forgotForm.reset();
                hideMessage(document.getElementById('forgot-error'));
                hideMessage(document.getElementById('forgot-success'));
            });
        }

        // Handle Login Submission
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideMessage(errorContainer);

            const identifier = identifierInput.value.trim();
            const password = passwordInput.value;

            if (!identifier || !password) {
                showErrorMessage(errorContainer, "All fields are required.");
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            
            // Find target user
            const matchedIndex = users.findIndex(u => 
                u.username.toLowerCase() === identifier.toLowerCase() || 
                u.email.toLowerCase() === identifier.toLowerCase()
            );

            if (matchedIndex === -1) {
                showErrorMessage(errorContainer, "Invalid credentials");
                logSystemActivity(identifier, "Login attempt failed: Username not found.", "FAILURE");
                return;
            }

            const user = users[matchedIndex];

            // Check if user is locked out
            if (user.lockoutUntil) {
                const lockoutExpires = new Date(user.lockoutUntil).getTime();
                const now = new Date().getTime();
                if (now < lockoutExpires) {
                    const remaining = Math.ceil((lockoutExpires - now) / 1000);
                    showErrorMessage(errorContainer, `Terminal Locked. Access denied. Retry in <span class="cooldown-text">${remaining}s</span>.`);
                    return;
                } else {
                    // Lockout period expired, reset user variables
                    user.lockoutUntil = null;
                    user.failedAttempts = 0;
                    users[matchedIndex] = user;
                    localStorage.setItem('users', JSON.stringify(users));
                }
            }

            // Perform cryptographic password comparison
            const hashedInput = await hashPassword(password);

            if (hashedInput === user.passwordHash) {
                // Success - Reset attempts
                user.failedAttempts = 0;
                user.lockoutUntil = null;
                users[matchedIndex] = user;
                localStorage.setItem('users', JSON.stringify(users));

                // Save session info
                const sessionUser = {
                    username: user.username,
                    email: user.email,
                    role: user.role,
                    loggedInAt: new Date().toISOString()
                };
                localStorage.setItem('currentUser', JSON.stringify(sessionUser));

                // Remember Me check
                if (rememberCheckbox.checked) {
                    localStorage.setItem('rememberedUser', user.username);
                } else {
                    localStorage.removeItem('rememberedUser');
                }

                // Log activity
                logSystemActivity(user.username, `Successful authentication session initiated (${user.role}).`, "SUCCESS");

                // Show success and redirect
                const successContainer = document.getElementById('success-message') || errorContainer;
                showSuccessMessage(successContainer, "Identity verified. Initializing secure terminal...");

                setTimeout(() => {
                    if (user.role === 'admin') {
                        window.location.href = 'admin.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                }, 1500);

            } else {
                // Password mismatched
                user.failedAttempts = (user.failedAttempts || 0) + 1;
                let logMsg = `Authentication failure. Attempt ${user.failedAttempts}/${LOCKOUT_ATTEMPTS_LIMIT}`;

                if (user.failedAttempts >= LOCKOUT_ATTEMPTS_LIMIT) {
                    const lockoutTime = new Date(new Date().getTime() + LOCKOUT_COOLDOWN_SEC * 1000).toISOString();
                    user.lockoutUntil = lockoutTime;
                    logMsg = `Terminal locked out. Max attempts (${LOCKOUT_ATTEMPTS_LIMIT}) exceeded.`;
                    showErrorMessage(errorContainer, `Maximum attempts reached. Terminal locked out for ${LOCKOUT_COOLDOWN_SEC} seconds.`);
                } else {
                    showErrorMessage(errorContainer, `Invalid credentials. Attempts remaining: ${LOCKOUT_ATTEMPTS_LIMIT - user.failedAttempts}`);
                }

                users[matchedIndex] = user;
                localStorage.setItem('users', JSON.stringify(users));
                logSystemActivity(user.username, logMsg, "FAILURE");
            }
        });
    }

    // Check if we are on the registration page
    if (registerForm) {
        const usernameInput = document.getElementById('register-username');
        const emailInput = document.getElementById('register-email');
        const passwordInput = document.getElementById('register-password');
        const roleSelect = document.getElementById('register-role');
        const adminKeyContainer = document.getElementById('admin-key-container');
        const adminKeyInput = document.getElementById('register-admin-key');
        const recoveryInput = document.getElementById('register-recovery');
        const errorContainer = document.getElementById('error-message');
        const successContainer = document.getElementById('success-message');
        const togglePasswordBtn = document.getElementById('toggle-password');

        // Validation rule elements
        const ruleLength = document.getElementById('rule-length');
        const ruleNumber = document.getElementById('rule-number');

        // Show/hide admin passcode input dynamically
        if (roleSelect && adminKeyContainer) {
            roleSelect.addEventListener('change', () => {
                if (roleSelect.value === 'admin') {
                    adminKeyContainer.style.display = 'block';
                    adminKeyInput.setAttribute('required', 'true');
                } else {
                    adminKeyContainer.style.display = 'none';
                    adminKeyInput.removeAttribute('required');
                    adminKeyInput.value = '';
                }
            });
        }

        // Toggle Password visibility
        if (togglePasswordBtn) {
            togglePasswordBtn.addEventListener('click', () => {
                const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
                passwordInput.setAttribute('type', type);
                togglePasswordBtn.classList.toggle('fa-eye');
                togglePasswordBtn.classList.toggle('fa-eye-slash');
            });
        }

        // Live validation for password constraints
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            
            // Check character count limit
            if (val.length >= 8) {
                ruleLength.classList.add('valid');
                ruleLength.querySelector('i').className = 'fa-solid fa-circle-check';
            } else {
                ruleLength.classList.remove('valid');
                ruleLength.querySelector('i').className = 'fa-regular fa-circle';
            }

            // Check numeric digit constraint
            if (/\d/.test(val)) {
                ruleNumber.classList.add('valid');
                ruleNumber.querySelector('i').className = 'fa-solid fa-circle-check';
            } else {
                ruleNumber.classList.remove('valid');
                ruleNumber.querySelector('i').className = 'fa-regular fa-circle';
            }
        });

        // Handle registration submission
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideMessage(errorContainer);
            hideMessage(successContainer);

            const username = usernameInput.value.trim();
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            const role = roleSelect.value;
            const adminKey = adminKeyInput.value.trim();
            const recovery = recoveryInput.value.trim();

            // Simple presence checks
            if (!username || !email || !password || !role || !recovery) {
                showErrorMessage(errorContainer, "All fields are required.");
                return;
            }

            // Role specific checks
            if (role === 'admin' && adminKey !== ADMIN_ACCESS_PASSCODE) {
                showErrorMessage(errorContainer, "Access Denied: Invalid Admin Authentication Key.");
                logSystemActivity(username, "Unauthorized Admin creation attempted (invalid access passcode).", "FAILURE");
                return;
            }

            // Password length check
            if (password.length < 8) {
                showErrorMessage(errorContainer, "Password must be at least 8 characters long.");
                return;
            }

            // Password digit check
            if (!/\d/.test(password)) {
                showErrorMessage(errorContainer, "Password must contain at least one digit.");
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Duplicate identifier searches
            const userDupe = users.find(u => u.username.toLowerCase() === username.toLowerCase());
            const emailDupe = users.find(u => u.email.toLowerCase() === email.toLowerCase());

            if (userDupe) {
                showErrorMessage(errorContainer, "Identity Error: Username is already registered.");
                return;
            }

            if (emailDupe) {
                showErrorMessage(errorContainer, "Identity Error: Email address is already registered.");
                return;
            }

            try {
                // Hash Password secure hashing
                const hashed = await hashPassword(password);

                users.push({
                    username: username,
                    email: email,
                    passwordHash: hashed,
                    role: role,
                    recoveryPassphrase: recovery,
                    registeredAt: new Date().toISOString(),
                    failedAttempts: 0,
                    lockoutUntil: null
                });

                localStorage.setItem('users', JSON.stringify(users));
                logSystemActivity(username, `New operator credential established successfully (${role}).`, "SUCCESS");

                showSuccessMessage(successContainer, "Account provisioned successfully. Initializing redirect...");

                registerForm.reset();
                if (adminKeyContainer) adminKeyContainer.style.display = 'none';

                // Reset visual validator checks
                ruleLength.classList.remove('valid');
                ruleLength.querySelector('i').className = 'fa-regular fa-circle';
                ruleNumber.classList.remove('valid');
                ruleNumber.querySelector('i').className = 'fa-regular fa-circle';

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);

            } catch (err) {
                console.error(err);
                showErrorMessage(errorContainer, "Cryptographic failure. Registration aborted.");
            }
        });
    }

    // Check if forgot password modal is active
    if (forgotForm) {
        const identifierInput = document.getElementById('forgot-identifier');
        const recoveryInput = document.getElementById('forgot-recovery');
        const newPasswordInput = document.getElementById('forgot-new-password');
        const errorContainer = document.getElementById('forgot-error');
        const successContainer = document.getElementById('forgot-success');

        forgotForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideMessage(errorContainer);
            hideMessage(successContainer);

            const identifier = identifierInput.value.trim();
            const recovery = recoveryInput.value.trim();
            const newPassword = newPasswordInput.value;

            if (!identifier || !recovery || !newPassword) {
                showErrorMessage(errorContainer, "All fields are required.");
                return;
            }

            if (newPassword.length < 8 || !/\d/.test(newPassword)) {
                showErrorMessage(errorContainer, "New password must meet criteria (8+ characters, 1+ number).");
                return;
            }

            const users = JSON.parse(localStorage.getItem('users')) || [];
            const matchedIndex = users.findIndex(u => 
                u.username.toLowerCase() === identifier.toLowerCase() || 
                u.email.toLowerCase() === identifier.toLowerCase()
            );

            if (matchedIndex === -1) {
                showErrorMessage(errorContainer, "Reset denied: Identifier not recognized.");
                return;
            }

            const user = users[matchedIndex];

            // Verify recovery secret passphrase
            if (user.recoveryPassphrase.toLowerCase() !== recovery.toLowerCase()) {
                showErrorMessage(errorContainer, "Reset denied: Recovery key is incorrect.");
                logSystemActivity(user.username, "Password reset attempt failed: Invalid recovery key.", "FAILURE");
                return;
            }

            try {
                // Securely hash new password
                const hashed = await hashPassword(newPassword);
                user.passwordHash = hashed;
                user.failedAttempts = 0;
                user.lockoutUntil = null; // Clear lockouts

                users[matchedIndex] = user;
                localStorage.setItem('users', JSON.stringify(users));

                logSystemActivity(user.username, "Password successfully reset via recovery key.", "SUCCESS");
                showSuccessMessage(successContainer, "Credentials updated. Closing recovery terminal...");

                forgotForm.reset();

                setTimeout(() => {
                    document.getElementById('forgot-modal').classList.remove('active');
                    hideMessage(successContainer);
                }, 2000);

            } catch (err) {
                console.error(err);
                showErrorMessage(errorContainer, "Cryptographic failure. Password modification aborted.");
            }
        });
    }
});

// --- HELPER ELEMENT UTILITIES ---

function showErrorMessage(element, text) {
    if (!element) return;
    element.querySelector('.msg-text').innerHTML = text;
    element.style.display = 'flex';
}

function showSuccessMessage(element, text) {
    if (!element) return;
    element.querySelector('.msg-text').innerHTML = text;
    element.style.display = 'flex';
}

function hideMessage(element) {
    if (!element) return;
    element.style.display = 'none';
}

// --- LOGOUT LOGIC ---
function logoutUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        logSystemActivity(currentUser.username, "Active session terminated manually.", "SUCCESS");
    }
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}
