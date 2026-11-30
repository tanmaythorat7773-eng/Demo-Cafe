
/* =====================================
   DEMO CAFE - QR ORDERING WEBSITE
   Main JavaScript
===================================== */

let cart = [];

const menuContainer = document.getElementById("menu-container");
const cartContainer = document.getElementById("cart-items");
const totalElement = document.getElementById("total");
const cartCount = document.getElementById("cart-count");

// Load menu
function loadMenu() {
    if (typeof menuItems === "undefined") {
        console.error("Menu not found! Check menu.js");
        if (menuContainer) {
            menuContainer.innerHTML =
                "<p>Menu loading error. Please check menu.js</p>";
        }
        return;
    }

    menuContainer.innerHTML = "";

    menuItems.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "menu-card";

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}"
                 onerror="this.src='https://placehold.co/400x250?text=Food'">
            <h3>${item.name}</h3>
            <p>${item.description || ""}</p>
            <h4>₹${Number(item.price).toFixed(2)}</h4>
            <button onclick="addToCart(${index})">
                Add to Cart
            </button>
        `;

        menuContainer.appendChild(card);
    });
}

// Add item
function addToCart(index) {
    const item = menuItems[index];

    const existing = cart.find(
        product => product.name === item.name
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name: item.name,
            price: Number(item.price),
            quantity: 1
        });
    }

    updateCart();
}

// Increase quantity
function increaseQuantity(index) {
    cart[index].quantity++;
    updateCart();
}

// Decrease quantity
function decreaseQuantity(index) {
    cart[index].quantity--;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}

// Update cart
function updateCart() {
    if (!cartContainer) return;

    cartContainer.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        count += item.quantity;

        cartContainer.innerHTML += `
            <div class="cart-item">
                <span>${item.name}</span>
                <div>
                    <button onclick="decreaseQuantity(${index})">−</button>
                    ${item.quantity}
                    <button onclick="increaseQuantity(${index})">+</button>
                </div>
                <span>₹${subtotal.toFixed(2)}</span>
            </div>
        `;
    });

    if (totalElement) {
        totalElement.textContent = "₹" + total.toFixed(2);
    }

    if (cartCount) {
        cartCount.textContent = count;
    }
}

// Place order
function placeOrder() {
    if (cart.length === 0) {
        alert("Please add food items first!");
        return;
    }

    const customerName =
        document.getElementById("customer-name")?.value.trim() || "Guest";

    const tableNumber =
        document.getElementById("table-number")?.value.trim();

    if (!tableNumber) {
        alert("Please enter your table number!");
        return;
    }

    const order = {
        orderId: "DC" + Date.now(),
        customer: customerName,
        table: tableNumber,
        items: cart.map(item => ({ ...item })),
        total: cart.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        ),
        date: new Date().toLocaleString(),
        status: "Pending"
    };

    // Save order locally
    const orders = JSON.parse(
        localStorage.getItem("demoCafeOrders") || "[]"
    );

    orders.push(order);

    localStorage.setItem(
        "demoCafeOrders",
        JSON.stringify(orders)
    );

    alert(
        "Order placed successfully!\n" +
        "Order ID: " + order.orderId +
        "\nTable: " + tableNumber +
        "\nTotal: ₹" + order.total.toFixed(2)
    );

    cart = [];
    updateCart();

    const nameInput = document.getElementById("customer-name");
    if (nameInput) nameInput.value = "";
}

// Initialize website
document.addEventListener("DOMContentLoaded", function () {
    loadMenu();
    updateCart();
});
