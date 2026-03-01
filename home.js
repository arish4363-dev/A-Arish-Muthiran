/**
 * home.js - Specific script for Home Page (index.html)
 * Loads featured products
 */

document.addEventListener('DOMContentLoaded', () => {
    const featuredContainer = document.getElementById('featured-products-container');

    if (featuredContainer) {
        const products = JSON.parse(localStorage.getItem('aura_products')) || [];
        // Just take the first 4 products for the homepage
        const featuredProducts = products.slice(0, 4);

        if (featuredProducts.length === 0) {
            featuredContainer.innerHTML = '<p>No products featured at this time.</p>';
            return;
        }

        let html = '';
        featuredProducts.forEach(product => {
            html += `
                <div class="product-card">
                    <div class="product-img-wrap">
                        <img src="${product.image}" alt="${product.title}">
                        <div class="product-actions">
                            <button class="action-btn" title="Add to Cart" onclick="addToCart('${product.id}')">
                                <i class="fa-solid fa-cart-plus"></i>
                            </button>
                            <a href="shop.html?product=${product.id}" class="action-btn" title="View Details">
                                <i class="fa-regular fa-eye"></i>
                            </a>
                        </div>
                    </div>
                    <div class="product-info">
                        <div>
                            <div class="product-category">${product.category}</div>
                            <h3 class="product-title">${product.title}</h3>
                        </div>
                        <div class="product-price">${formatCurrency(product.price)}</div>
                    </div>
                </div>
            `;
        });

        featuredContainer.innerHTML = html;
    }
});
