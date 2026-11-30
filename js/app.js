
/* =====================================
   DEMO CAFE - ADMIN APP
   Order & Sales Dashboard
===================================== */

const STORAGE_KEY = "demoCafeOrders";

// Get all orders
function getOrders() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

// Save orders
function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

// Display dashboard
function loadDashboard() {
    const orders = getOrders();

    const totalOrders = orders.length;

    const totalSales = orders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
    );

    const pendingOrders = orders.filter(
        order => order.status === "Pending"
    ).length;

    const completedOrders = orders.filter(
        order => order.status === "Completed"
    ).length;

    setText("total-orders", totalOrders);
    setText("total-sales", "₹" + totalSales.toFixed(2));
    setText("pending-orders", pendingOrders);
    setText("completed-orders", completedOrders);

    displayOrders(orders);
}

// Update dashboard text
function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// Display order records
function displayOrders(orders) {
    const container = document.getElementById("orders-list");

    if (!container) return;

    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerHTML = "<p>No orders yet.</p>";
        return;
    }

    [...orders].reverse().forEach(order => {
        const div = document.createElement("div");

        div.className = "order-card";

        const items = order.items.map(item =>
            `${item.name} × ${item.quantity}`
        ).join(", ");

        div.innerHTML = `
            <h3>Order ${order.orderId}</h3>
            <p>Customer: ${order.customer}</p>
            <p>Table: ${order.table}</p>
            <p>Items: ${items}</p>
            <p>Total: ₹${Number(order.total).toFixed(2)}</p>
            <p>Date: ${order.date}</p>
            <p>Status: <strong>${order.status}</strong></p>

            <button onclick="changeOrderStatus('${order.orderId}', 'Preparing')">
                Preparing
            </button>

            <button onclick="changeOrderStatus('${order.orderId}', 'Completed')">
                Completed
            </button>
        `;

        container.appendChild(div);
    });
}

// Change order status
function changeOrderStatus(orderId, status) {
    const orders = getOrders();

    const order = orders.find(
        item => item.orderId === orderId
    );

    if (!order) return;

    order.status = status;

    saveOrders(orders);

    loadDashboard();
}

// Delete all demo orders
function clearOrders() {
    const confirmDelete = confirm(
        "Are you sure you want to delete all order records?"
    );

    if (!confirmDelete) return;

    localStorage.removeItem(STORAGE_KEY);

    loadDashboard();
}

// Download sales records
function downloadSalesReport() {
    const orders = getOrders();

    if (orders.length === 0) {
        alert("No sales records available!");
        return;
    }

    let csv = "Order ID,Customer,Table,Total,Status,Date\n";

    orders.forEach(order => {
        csv += [
            order.orderId,
            order.customer,
            order.table,
            order.total,
            order.status,
            order.date
        ].map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",") + "\n";
    });

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "demo-cafe-sales-report.csv";

    link.click();

    URL.revokeObjectURL(url);
}

// Load dashboard on page opening
document.addEventListener("DOMContentLoaded", function() {
    loadDashboard();
});
