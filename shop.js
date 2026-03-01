/**
 * shop.js - Logic for Product Catalog Page
 */

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('full-product-grid');
    const categoryLinks = document.querySelectorAll('#category-filter a');
    const sortSelect = document.getElementById('sort-select');
    const countDisplay = document.getElementById('product-count');

    // Check URL parameters for category filter
    const urlParams = new URLSearchParams(window.location.search);
    let currentCategory = urlParams.get('category') || 'all';

    let allProducts = JSON.parse(localStorage.getItem('aura_products')) || [];

    function renderProducts(productsToRender) {
        if (productsToRender.length === 0) {
            grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px;">No products found.</div>';
            countDisplay.textContent = 'Showing 0 products';
            return;
        }

        countDisplay.textContent = `Showing ${productsToRender.length} product(s)`;

        let html = '';
        productsToRender.forEach(product => {
            html += `
                <div class="product-card">
                    <div class="product-img-wrap">
                        <img src="${product.image}" alt="${product.title}">
                        <div class="product-actions">
                            <button class="action-btn" title="Add to Cart" onclick="addToCart('${product.id}')">
                                <i class="fa-solid fa-cart-plus"></i>
                            </button>
                            <button class="action-btn" title="View Details" onclick="viewDetails('${product.id}')">
                                <i class="fa-regular fa-eye"></i>
                            </button>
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

        grid.innerHTML = html;
    }

    function filterAndSortProducts() {
        let filtered = [...allProducts];

        // Filter by category
        if (currentCategory !== 'all') {
            filtered = filtered.filter(p => p.category === currentCategory);
        }

        // Sort
        const sortValue = sortSelect.value;
        if (sortValue === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sortValue === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        }

        renderProducts(filtered);
    }

    // Set Active State on Category Links
    function updateCategoryUI() {
        categoryLinks.forEach(link => {
            if (link.dataset.category === currentCategory) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Event Listeners for Categories
    categoryLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            currentCategory = link.dataset.category;
            updateCategoryUI();

            // Update URL without reloading
            const newUrl = new URL(window.location);
            if (currentCategory === 'all') {
                newUrl.searchParams.delete('category');
            } else {
                newUrl.searchParams.set('category', currentCategory);
            }
            window.history.pushState({}, '', newUrl);

            filterAndSortProducts();
        });
    });

    // Event Listener for Sort
    sortSelect.addEventListener('change', () => {
        filterAndSortProducts();
    });

    // Initial Render
    updateCategoryUI();
    filterAndSortProducts();
});

// Mock detail view function
function viewDetails(productId) {
    const products = JSON.parse(localStorage.getItem('aura_products')) || [];
    const p = products.find(x => x.id === productId);
    if (p) {
        alert(`Details for ${p.title}:\n\n${p.description}\n\nPrice: $${p.price.toFixed(2)}`);
    }
}
