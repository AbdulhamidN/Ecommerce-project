// Update cart count in navbar
async function updateCartCount() {
    try {
        const cart = await api.cart.get();
        const cartCount = cart.items.reduce((total, item) => total + item.quantity, 0);
        
        // Update all cart count elements on page
        document.querySelectorAll('#cart-count').forEach(element => {
            element.textContent = cartCount;
        });
        
        return cart;
    } catch (error) {
        // If not logged in or error, show 0
        document.querySelectorAll('#cart-count').forEach(element => {
            element.textContent = '0';
        });
        return null;
    }
}

// Add item to cart
async function addToCart(productId, quantity = 1) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to add items to cart', 'error');
        showLogin();
        return;
    }
    
    try {
        await api.cart.addItem(productId, quantity);
        showNotification('Item added to cart!');
        updateCartCount();
        
        // If on cart page, refresh display
        if (window.location.pathname.includes('cart.html')) {
            displayCart();
        }
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Display cart items on cart page
async function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const emptyCartMessage = document.getElementById('empty-cart');
    
    if (!cartItemsContainer) return;
    
    try {
        const cart = await api.cart.get();
        
        if (!cart || cart.items.length === 0) {
            if (emptyCartMessage) emptyCartMessage.style.display = 'block';
            cartItemsContainer.innerHTML = '';
            updateCartSummary(0);
            return;
        }
        
        if (emptyCartMessage) emptyCartMessage.style.display = 'none';
        
        let cartHTML = '';
        let subtotal = 0;
        
        cart.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            cartHTML += `
                <div class="cart-item">
                    <img src="${item.image || 'https://via.placeholder.com/100'}" 
                         alt="${item.name}" 
                         class="cart-item-image">
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        <p>Price: $${item.price.toFixed(2)}</p>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="updateQuantity(${item.productId}, ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateQuantity(${item.productId}, ${item.quantity + 1})">+</button>
                            <button class="btn btn-outline" onclick="removeFromCart(${item.productId})">Remove</button>
                        </div>
                        <p>Total: $${itemTotal.toFixed(2)}</p>
                    </div>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = cartHTML;
        updateCartSummary(subtotal);
        
    } catch (error) {
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        cartItemsContainer.innerHTML = '';
        updateCartSummary(0);
    }
}

// Update cart summary (subtotal, total)
function updateCartSummary(subtotal) {
    const subtotalElement = document.getElementById('subtotal');
    const totalElement = document.getElementById('total');
    
    if (subtotalElement) {
        subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    }
    
    if (totalElement) {
        const shipping = 5.99;
        const total = subtotal + shipping;
        totalElement.textContent = `$${total.toFixed(2)}`;
    }
}

// Update item quantity
async function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
        await removeFromCart(productId);
        return;
    }
    
    try {
        // For simplicity, remove and re-add with new quantity
        await api.cart.addItem(productId, newQuantity);
        displayCart();
        updateCartCount();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Remove item from cart
async function removeFromCart(productId) {
    try {
        // Set quantity to 0 (workaround since we don't have remove endpoint)
        await api.cart.addItem(productId, -999);
        showNotification('Item removed from cart');
        displayCart();
        updateCartCount();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Checkout functions
function showCheckout() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to checkout', 'error');
        showLogin();
        return;
    }
    
    document.getElementById('checkout-modal').style.display = 'block';
    loadOrderSummary();
}

function closeCheckout() {
    document.getElementById('checkout-modal').style.display = 'none';
}

async function loadOrderSummary() {
    try {
        const cart = await api.cart.get();
        const orderSummary = document.getElementById('order-summary');
        
        if (orderSummary && cart.items.length > 0) {
            let summaryHTML = '<ul style="list-style: none; padding: 0;">';
            cart.items.forEach(item => {
                const itemTotal = item.price * item.quantity;
                summaryHTML += `
                    <li style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eee;">
                        ${item.name} x${item.quantity} - $${itemTotal.toFixed(2)}
                    </li>
                `;
            });
            summaryHTML += `
                <li style="margin-top: 15px; font-weight: bold; font-size: 1.2em;">
                    Total: $${cart.total.toFixed(2)}
                </li>
            </ul>`;
            orderSummary.innerHTML = summaryHTML;
        }
    } catch (error) {
        console.error('Error loading order summary:', error);
    }
}

// Place order
async function placeOrder(event) {
    if (event) event.preventDefault();
    
    const shippingAddress = {
        name: document.getElementById('checkout-name').value,
        street: document.getElementById('checkout-street').value,
        city: document.getElementById('checkout-city').value,
        zip: document.getElementById('checkout-zip').value,
        country: document.getElementById('checkout-country').value
    };
    
    try {
        const result = await api.orders.create(shippingAddress);
        
        showNotification('Order placed successfully! Thank you for your purchase.');
        closeCheckout();
        
        // Clear cart
        displayCart();
        updateCartCount();
        
        // Clear form
        if (document.getElementById('checkout-form')) {
            document.getElementById('checkout-form').reset();
        }
        
        // Redirect to home after 2 seconds
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // If on cart page, setup cart functionality
    if (window.location.pathname.includes('cart.html')) {
        displayCart();
        
        // Add cart item styles if not in CSS
        if (!document.querySelector('style#cart-styles')) {
            const style = document.createElement('style');
            style.id = 'cart-styles';
            style.textContent = `
                .cart-item {
                    display: flex;
                    background: white;
                    padding: 20px;
                    border-radius: 10px;
                    margin-bottom: 20px;
                    box-shadow: 0 3px 10px rgba(0,0,0,0.1);
                }
                .cart-item-image {
                    width: 100px;
                    height: 100px;
                    object-fit: cover;
                    border-radius: 5px;
                    margin-right: 20px;
                }
                .cart-item-details {
                    flex: 1;
                }
                .quantity-controls {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-top: 10px;
                }
                .quantity-btn {
                    width: 30px;
                    height: 30px;
                    border: 1px solid #ddd;
                    background: white;
                    border-radius: 50%;
                    cursor: pointer;
                }
                #cart-container {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 40px;
                    margin: 40px 0;
                }
                #cart-summary {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 3px 10px rgba(0,0,0,0.1);
                }
                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 15px;
                    padding-bottom: 15px;
                    border-bottom: 1px solid #eee;
                }
                .summary-item.total {
                    font-size: 20px;
                    font-weight: bold;
                    border-bottom: none;
                    color: #007bff;
                }
                @media (max-width: 768px) {
                    #cart-container {
                        grid-template-columns: 1fr;
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Setup checkout button
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', showCheckout);
        }
        
        // Setup checkout form
        const checkoutForm = document.getElementById('checkout-form');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', placeOrder);
        }
    }
});

// Make functions available globally
window.cart = {
    addToCart,
    displayCart,
    updateCartCount,
    showCheckout,
    placeOrder,
    updateQuantity,
    removeFromCart
};
