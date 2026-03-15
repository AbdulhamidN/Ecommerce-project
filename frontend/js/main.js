// Display featured products on homepage
async function displayFeaturedProducts() {
    const featuredContainer = document.getElementById('featured-products');
    
    if (!featuredContainer) return;
    
    try {
        const products = await api.products.getAll();
        
        // Take first 4 products as featured
        const featuredProducts = products.slice(0, 4);
        
        let productsHTML = '';
        
        featuredProducts.forEach(product => {
            productsHTML += `
                <div class="product-card">
                    <img src="${product.image || 'https://via.placeholder.com/300'}" 
                         alt="${product.name}" 
                         class="product-image">
                    <div class="product-info">
                        <h3 class="product-title">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                        <p class="product-price">$${product.price.toFixed(2)}</p>
                        <button class="btn btn-primary" onclick="cart.addToCart(${product.id})">
                            <i class="fas fa-cart-plus"></i> Add to Cart
                        </button>
                    </div>
                </div>
            `;
        });
        
        featuredContainer.innerHTML = productsHTML;
        
    } catch (error) {
        console.error('Error loading products:', error);
        featuredContainer.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                <p>Unable to load products. Please make sure the backend server is running.</p>
                <p>Error: ${error.message}</p>
            </div>
        `;
    }
}

// Initialize homepage
document.addEventListener('DOMContentLoaded', () => {
    displayFeaturedProducts();
});
