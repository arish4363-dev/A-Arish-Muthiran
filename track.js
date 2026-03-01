/**
 * track.js - Logic for tracking orders
 */

document.addEventListener('DOMContentLoaded', () => {
    const trackForm = document.getElementById('track-form');
    const trackIdInput = document.getElementById('track-id');
    const orderResult = document.getElementById('order-result');
    const msgBox = document.getElementById('track-msg');

    // Result elements
    const resOrdId = document.getElementById('res-ord-id');
    const resDate = document.getElementById('res-date');
    const resAddress = document.getElementById('res-address');
    const resTotal = document.getElementById('res-total');
    const resItems = document.getElementById('res-items');

    // Steps
    const stepProcessing = document.getElementById('step-processing');
    const stepShipped = document.getElementById('step-shipped');
    const stepDelivered = document.getElementById('step-delivered');

    function resetSteps() {
        [stepProcessing, stepShipped, stepDelivered].forEach(el => {
            el.classList.remove('active', 'completed');
        });
    }

    // Also check if an order ID was passed via URL
    const urlParams = new URLSearchParams(window.location.search);
    const passedId = urlParams.get('order');
    if (passedId) {
        trackIdInput.value = passedId;
        searchOrder(passedId);
    }

    trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderId = trackIdInput.value.trim().toUpperCase();
        searchOrder(orderId);
    });

    function searchOrder(orderId) {
        msgBox.innerHTML = '';
        orderResult.classList.remove('active');
        resetSteps();

        const orders = JSON.parse(localStorage.getItem('aura_orders')) || [];
        const order = orders.find(o => o.orderId === orderId);

        if (!order) {
            msgBox.innerHTML = '<div class="alert alert-error">Order not found. Please check your Order ID.</div>';
            return;
        }

        // Populate Details
        resOrdId.textContent = order.orderId;
        resDate.textContent = new Date(order.date).toLocaleDateString();
        resAddress.textContent = order.address;
        resTotal.textContent = formatCurrency(order.total);

        // Populate Items
        let itemsHtml = '';
        order.items.forEach(item => {
            itemsHtml += `
                <div class="order-item">
                    <span>${item.quantity}x ${item.title}</span>
                    <span style="color: var(--clr-gold);">${formatCurrency(item.price * item.quantity)}</span>
                </div>
            `;
        });
        resItems.innerHTML = itemsHtml;

        // Set Timeline based on mock status
        // Status can be: 'Processing', 'Shipped', 'Delivered'
        if (order.status === 'Processing') {
            stepProcessing.classList.add('active');
        } else if (order.status === 'Shipped') {
            stepProcessing.classList.add('completed');
            stepShipped.classList.add('active');
        } else if (order.status === 'Delivered') {
            stepProcessing.classList.add('completed');
            stepShipped.classList.add('completed');
            stepDelivered.classList.add('completed'); // or active depending on design
        }

        orderResult.classList.add('active');
    }
});
