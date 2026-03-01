/**
 * admin.js - Logic for the Admin Panel
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check Authorization
    const currentUser = JSON.parse(localStorage.getItem('aura_currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        document.getElementById('admin-auth-check').style.display = 'none';
        document.getElementById('unauthorized-view').style.display = 'block';
        return;
    } else {
        document.getElementById('admin-auth-check').style.display = 'flex';
        document.getElementById('admin-name-display').textContent = currentUser.name;
    }

    // Elements
    const navLinks = document.querySelectorAll('.admin-nav a[data-target]');
    const tabs = document.querySelectorAll('.admin-tab');

    // Tab Switching
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.dataset.target;

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            tabs.forEach(t => t.classList.remove('active'));
            document.getElementById(`tab-${target}`).classList.add('active');

            if (target === 'dashboard') loadDashboardStats();
            if (target === 'products') renderAdminProducts();
            if (target === 'orders') renderAdminOrders();
        });
    });

    // --- Dashboard Stats ---
    function loadDashboardStats() {
        const products = JSON.parse(localStorage.getItem('aura_products')) || [];
        const orders = JSON.parse(localStorage.getItem('aura_orders')) || [];

        let totalSales = 0;
        orders.forEach(o => totalSales += o.total);

        document.getElementById('stat-products').textContent = products.length;
        document.getElementById('stat-orders').textContent = orders.length;
        document.getElementById('stat-sales').textContent = formatCurrency(totalSales);
    }

    // --- Product Management ---
    const productModal = document.getElementById('product-modal');
    const closeProductModal = document.getElementById('close-product-modal');
    const productForm = document.getElementById('product-form');
    const btnAddProduct = document.getElementById('btn-add-product');
    const adminProductList = document.getElementById('admin-product-list');

    // Show Modal for New
    btnAddProduct.addEventListener('click', () => {
        productForm.reset();
        document.getElementById('prod-id').value = '';
        document.getElementById('modal-product-title').textContent = 'Add New Product';
        productModal.classList.add('active');
    });

    closeProductModal.addEventListener('click', () => {
        productModal.classList.remove('active');
    });

    // Render Products Table
    function renderAdminProducts() {
        const products = JSON.parse(localStorage.getItem('aura_products')) || [];
        adminProductList.innerHTML = '';

        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${p.image}" alt="${p.title}"></td>
                <td><strong>${p.title}</strong></td>
                <td style="text-transform: capitalize;">${p.category}</td>
                <td>${formatCurrency(p.price)}</td>
                <td>
                    <button class="btn btn-outline" style="padding: 5px 10px; font-size: 0.8rem;" onclick="editProduct('${p.id}')">Edit</button>
                    <button class="btn btn-outline" style="padding: 5px 10px; font-size: 0.8rem; border-color: var(--clr-danger); color: var(--clr-danger);" onclick="deleteProduct('${p.id}')">Delete</button>
                </td>
            `;
            adminProductList.appendChild(tr);
        });
    }

    // Save Product (Create or Update)
    productForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const id = document.getElementById('prod-id').value || 'p' + Date.now();
        const title = document.getElementById('prod-title').value;
        const category = document.getElementById('prod-category').value;
        const price = parseFloat(document.getElementById('prod-price').value);
        const image = document.getElementById('prod-image').value;
        const desc = document.getElementById('prod-desc').value;

        let products = JSON.parse(localStorage.getItem('aura_products')) || [];

        const existingIndex = products.findIndex(p => p.id === id);

        const newProduct = { id, title, category, price, image, description: desc };

        if (existingIndex >= 0) {
            products[existingIndex] = newProduct; // Update
        } else {
            products.push(newProduct); // Add new
        }

        localStorage.setItem('aura_products', JSON.stringify(products));
        productModal.classList.remove('active');
        renderAdminProducts();
        loadDashboardStats();
    });

    // Global Functions for Edit/Delete
    window.editProduct = function (id) {
        const products = JSON.parse(localStorage.getItem('aura_products')) || [];
        const p = products.find(prod => prod.id === id);
        if (p) {
            document.getElementById('prod-id').value = p.id;
            document.getElementById('prod-title').value = p.title;
            document.getElementById('prod-category').value = p.category;
            document.getElementById('prod-price').value = p.price;
            document.getElementById('prod-image').value = p.image;
            document.getElementById('prod-desc').value = p.description;

            document.getElementById('modal-product-title').textContent = 'Edit Product';
            productModal.classList.add('active');
        }
    };

    window.deleteProduct = function (id) {
        if (confirm('Are you sure you want to delete this product?')) {
            let products = JSON.parse(localStorage.getItem('aura_products')) || [];
            products = products.filter(p => p.id !== id);
            localStorage.setItem('aura_products', JSON.stringify(products));
            renderAdminProducts();
            loadDashboardStats();
        }
    };

    // --- Order Management ---
    const adminOrderList = document.getElementById('admin-order-list');

    function renderAdminOrders() {
        const orders = JSON.parse(localStorage.getItem('aura_orders')) || [];
        // Sort newest first
        orders.sort((a, b) => new Date(b.date) - new Date(a.date));

        adminOrderList.innerHTML = '';

        orders.forEach(o => {
            let badgeClass = 'badge-processing';
            if (o.status === 'Shipped') badgeClass = 'badge-shipped';
            if (o.status === 'Delivered') badgeClass = 'badge-delivered';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${o.orderId}</strong></td>
                <td>${new Date(o.date).toLocaleDateString()}</td>
                <td>${o.userEmail}</td>
                <td>${formatCurrency(o.total)}</td>
                <td><span class="badge ${badgeClass}">${o.status}</span></td>
                <td>
                    <select class="form-control" style="padding: 5px; height: auto;" onchange="updateOrderStatus('${o.orderId}', this.value)">
                        <option value="Processing" ${o.status === 'Processing' ? 'selected' : ''}>Processing</option>
                        <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    </select>
                </td>
            `;
            adminOrderList.appendChild(tr);
        });
    }

    window.updateOrderStatus = function (orderId, newStatus) {
        let orders = JSON.parse(localStorage.getItem('aura_orders')) || [];
        const index = orders.findIndex(o => o.orderId === orderId);
        if (index >= 0) {
            orders[index].status = newStatus;
            localStorage.setItem('aura_orders', JSON.stringify(orders));
            renderAdminOrders();
        }
    };

    // --- Logout ---
    document.getElementById('admin-logout').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('aura_currentUser');
        window.location.href = 'index.html';
    });

    // Initial Load
    loadDashboardStats();
});
