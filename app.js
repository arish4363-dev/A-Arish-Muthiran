/**
 * app.js - Global Functionality and Mock Data Initialization
 * Handles localStorage database, cart state, and shared utilities.
 */

// Initial Seed Data for Products
const seedProducts = [
    {
        id: "p1",
        title: "Eternity Diamond Necklace",
        category: "necklaces",
        price: 2499.00,
        description: "A stunning 18k white gold necklace featuring hand-selected diamonds. Perfect for momentous occasions.",
        image: "https://images.unsplash.com/photo-1599643478524-fb66f70a0066?w=500&q=80"
    },
    {
        id: "p2",
        title: "Aura Royale Sapphire Ring",
        category: "rings",
        price: 3200.00,
        description: "An elegant platinum ring boasting a deep blue sapphire centerpiece surrounded by a halo of diamonds.",
        image: "https://images.unsplash.com/photo-1605100804763-247f66126e28?w=500&q=80"
    },
    {
        id: "p3",
        title: "Classic Pearl Drop Earrings",
        category: "earrings",
        price: 850.00,
        description: "Timeless South Sea cultured pearls suspended from delicate gold hooks.",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80"
    },
    {
        id: "p4",
        title: "Gold Vintage Choker",
        category: "necklaces",
        price: 1500.00,
        description: "A solid 14k gold choker with intricate vintage-inspired detailing.",
        image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=500&q=80"
    },
    {
        id: "p5",
        title: "Rose Gold Promise Ring",
        category: "rings",
        price: 950.00,
        description: "A delicate minimalist band in 14k rose gold with a single teardrop diamond.",
        image: "https://images.unsplash.com/photo-1605100804763-247f66126e28?w=500&q=80"
    },
    {
        id: "p6",
        title: "Diamond Stud Earrings",
        category: "earrings",
        price: 1800.00,
        description: "Brilliant cut diamond studs set in platinum. The everyday luxury essential.",
        image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80"
    }
];

// Initialize Mock Database in localStorage if it doesn't exist
function initDB() {
    if (!localStorage.getItem('aura_products')) {
        localStorage.setItem('aura_products', JSON.stringify(seedProducts));
    }
    if (!localStorage.getItem('aura_cart')) {
        localStorage.setItem('aura_cart', JSON.stringify([]));
    }
    if (!localStorage.getItem('aura_users')) {
        // Create an admin user by default
        const users = [{ email: 'admin@aura.com', password: 'password123', role: 'admin', name: 'Admin User' }];
        localStorage.setItem('aura_users', JSON.stringify(users));
    }
    if (!localStorage.getItem('aura_orders')) {
        localStorage.setItem('aura_orders', JSON.stringify([]));
    }
}

// Utility: Format Currency
function formatCurrency(amount) {
    return '$' + parseFloat(amount).toFixed(2);
}

// Global Cart UI Update
function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const badge = document.querySelector('.cart-count');
    if (badge) {
        badge.textContent = count;
    }
}

// Global Add to Cart function
function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem('aura_products')) || [];
    const product = products.find(p => p.id === productId);
    
    if (product) {
        const cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }
        
        localStorage.setItem('aura_cart', JSON.stringify(cart));
        updateCartBadge();
        
        // Simple notification (can be upgraded to a toast later)
        alert(`${product.title} added to cart!`);
    }
}

// Ensure currentUser status is reflected in UI (e.g. Nav)
function updateAuthUI() {
    const user = JSON.parse(localStorage.getItem('aura_currentUser'));
    const authLink = document.querySelector('a[href="auth.html"]');
    
    if (user && authLink) {
        authLink.innerHTML = '<i class="fa-solid fa-user-check"></i>';
        authLink.title = "My Account / Logout";
        // To handle logout gracefully, could map it to a profile page where they can log out.
        // For simplicity, double click or going to auth page will show logout.
    }
}

// Run on page load
document.addEventListener('DOMContentLoaded', () => {
    initDB();
    updateCartBadge();
    updateAuthUI();

    // Mobile Menu Toggle (Basic)
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            navLinks.style.flexDirection = 'column';
            navLinks.style.position = 'absolute';
            navLinks.style.top = '100%';
            navLinks.style.left = '0';
            navLinks.style.width = '100%';
            navLinks.style.background = 'rgba(253, 251, 247, 0.95)';
            navLinks.style.padding = '20px';
        });
    }
});
