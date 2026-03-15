// Auth state management
let currentUser = null;

// Update UI based on auth state
function updateAuthUI() {
    const token = localStorage.getItem('token');
    const authButtons = document.getElementById('auth-buttons');
    const userInfo = document.getElementById('user-info');
    const userName = document.getElementById('user-name');
    
    if (token && currentUser) {
        // User is logged in
        if (authButtons) authButtons.style.display = 'none';
        if (userInfo) {
            userInfo.style.display = 'flex';
            userInfo.style.alignItems = 'center';
            userInfo.style.gap = '10px';
        }
        if (userName) userName.textContent = currentUser.name;
    } else {
        // User is not logged in
        if (authButtons) authButtons.style.display = 'flex';
        if (userInfo) userInfo.style.display = 'none';
    }
}

// Register user
async function register(event) {
    if (event) event.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    try {
        const result = await api.auth.register({ name, email, password });
        
        // Save token and user info
        localStorage.setItem('token', result.token);
        currentUser = result.user;
        localStorage.setItem('user', JSON.stringify(currentUser));
        
        showNotification('Registration successful! Welcome ' + name);
        closeModals();
        updateAuthUI();
        updateCartCount();
        
        // Clear form
        document.getElementById('register-form').reset();
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Login user
async function login(event) {
    if (event) event.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        const result = await api.auth.login({ email, password });
        
        // Save token and user info
        localStorage.setItem('token', result.token);
        currentUser = result.user;
        localStorage.setItem('user', JSON.stringify(currentUser));
        
        showNotification('Login successful! Welcome back ' + currentUser.name);
        closeModals();
        updateAuthUI();
        updateCartCount();
        
        // Clear form
        document.getElementById('login-form').reset();
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Logout user
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    showNotification('Logged out successfully');
    updateAuthUI();
    updateCartCount();
}

// Modal controls
function showLogin() {
    document.getElementById('login-modal').style.display = 'block';
    document.getElementById('register-modal').style.display = 'none';
}

function showRegister() {
    document.getElementById('register-modal').style.display = 'block';
    document.getElementById('login-modal').style.display = 'none';
}

function closeModals() {
    document.getElementById('login-modal').style.display = 'none';
    document.getElementById('register-modal').style.display = 'none';
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    // Load user from localStorage
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    
    updateAuthUI();
    
    // Setup form event listeners
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', login);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', register);
    }
    
    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
});

// Make functions available globally
window.auth = {
    showLogin,
    showRegister,
    logout,
    updateAuthUI
};
