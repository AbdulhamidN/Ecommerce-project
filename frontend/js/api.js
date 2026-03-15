// API Configuration
const API_BASE_URL = 'http://localhost:3000';

// Helper function for API requests
async function apiRequest(endpoint, options = {}) {
    const url = API_BASE_URL + endpoint;
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
        headers['Authorization'] = token;
    }
    
    try {
        const response = await fetch(url, {
            ...options,
            headers
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'API request failed');
        }
        
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Product API
const productsAPI = {
    getAll: () => apiRequest('/api/products'),
    getById: (id) => apiRequest(`/api/products/${id}`)
};

// Auth API
const authAPI = {
    register: (userData) => apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    }),
    login: (credentials) => apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    })
};

// Cart API
const cartAPI = {
    get: () => apiRequest('/api/cart'),
    addItem: (productId, quantity = 1) => apiRequest('/api/cart/add', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity })
    })
};

// Orders API
const ordersAPI = {
    create: (shippingAddress) => apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({ shippingAddress })
    }),
    getAll: () => apiRequest('/api/orders')
};

// Make APIs available globally
window.api = {
    products: productsAPI,
    auth: authAPI,
    cart: cartAPI,
    orders: ordersAPI
};

// Notification system
window.showNotification = (message, type = 'success') => {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        border-radius: 5px;
        color: white;
        z-index: 1002;
        background-color: ${type === 'success' ? '#4CAF50' : '#f44336'};
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
        notification.remove();
        style.remove();
    }, 3000);
};
