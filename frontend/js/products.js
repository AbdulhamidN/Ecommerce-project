// Display all products on products page
async function displayAllProducts() {
    const productsContainer = document.getElementById('products-list');
    
    if (!productsContainer) return;
    
    try {
        const products = await api.products.getAll();
        
        let productsHTML = '';
        
        products.forEach(product => {
            productsHTML += `
                <div class="product-card">
                    <img src="${product.image || 'https://via.placeholder.com/300'}" 
                         alt="${product.name}" 
                         class="product-image">
                    <div class="product-info">
                        <h3 class="product-title">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                        <p class="product-price">$${product.price.toFixed(2)}</p>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn btn-primary" onclick="cart.addToCart(${product.id})">
                                <i class="fas fa-cart-plus"></i> Add to Cart
                            </button>
                            <button class="btn btn-outline" onclick="viewProductDetails(${product.id})">
                                <i class="fas fa-eye"></i> Details
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        productsContainer.innerHTML = productsHTML;
        
    } catch (error) {
        console.error('Error loading products:', error);
        productsContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                <p>Unable to load products. Please make sure the backend server is running.</p>
                <p>Error: ${error.message}</p>
            </div>
        `;
    }
}

// View product details
async function viewProductDetails(productId) {
    try {
        const product = await api.products.getById(productId);
        
        // Create modal for product details
        const modalHTML = `
            <div class="modal" id="product-details-modal" style="display: block;">
                <div class="modal-content" style="max-width: 800px;">
                    <span class="close" onclick="closeProductModal()">&times;</span>
                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 30px; align-items: start;">
                        <img src="${product.image || 'https://via.placeholder.com/400'}" 
                             alt="${product.name}" 
                             style="width: 100%; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                        <div>
                            <h2>${product.name}</h2>
                            <p style="color: #666; margin: 20px 0; line-height: 1.6;">${product.description}</p>
                            <div style="background: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                                <p><strong>Category:</strong> ${product.category}</p>
                                <p><strong>Price:</strong> <span style="color: #007bff; font-size: 1.5em; font-weight: bold;">$${product.price.toFixed(2)}</span></p>
                                <p><strong>Availability:</strong> ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</p>
                                ${product.stock > 0 ? `<p><strong>Stock:</strong> ${product.stock} units available</p>` : ''}
                            </div>
                            <div style="display: flex; gap: 15px; margin-top: 30px;">
                                <button class="btn btn-primary btn-large" onclick="cart.addToCart(${product.id}); closeProductModal();">
                                    <i class="fas fa-cart-plus"></i> Add to Cart
                                </button>
                                <button class="btn btn-outline btn-large" onclick="closeProductModal()">
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add modal to page
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHTML;
        document.body.appendChild(modalContainer);
        
        // Close modal when clicking outside
        const modal = document.getElementById('product-details-modal');
        modal.onclick = function(event) {
            if (event.target === modal) {
                closeProductModal();
            }
        };
        
    } catch (error) {
        showNotification('Error loading product details: ' + error.message, 'error');
    }
}

function closeProductModal() {
    const modal = document.getElementById('product-details-modal');
    if (modal) {
        modal.remove();
    }
}

// Initialize products page
document.addEventListener('DOMContentLoaded', () => {
    displayAllProducts();
});
