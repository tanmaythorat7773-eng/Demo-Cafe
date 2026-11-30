
let cart = [];

const menuContainer = document.getElementById("menu-container");
const cartContainer = document.getElementById("cart-items");
const totalElement = document.getElementById("total");

function loadMenu(items = menuItems) {
  menuContainer.innerHTML = "";

  if (!items || items.length === 0) {
    menuContainer.innerHTML = "<p>No food items found.</p>";
    return;
  }

  items.forEach(item => {
    const card = document.createElement("div");
    card.className = "menu-card";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.name;
    img.loading = "lazy";
    img.onerror = () => {
      img.src = "https://placehold.co/400x250?text=Demo+Cafe";
    };

    const name = document.createElement("h3");
    name.textContent = item.name;

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const price = document.createElement("h4");
    price.textContent = "₹" + Number(item.price).toFixed(2);

    const button = document.createElement("button");
    button.textContent = "Add to Cart";
    button.addEventListener("click", () => addToCart(item.id));

    card.append(img, name, description, price, button);
    menuContainer.appendChild(card);
  });
}

function addToCart(id) {
  const item = menuItems.find(x => x.id === id);
  if (!item) return;

  const existing = cart.find(x => x.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...item, quantity: 1 });
  }

  updateCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(x => x.id === id);
  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(x => x.id !== id);
  }

  updateCart();
}

function updateCart() {
  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>Your cart is empty.</p>";
  }

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const name = document.createElement("span");
    name.textContent = item.name;

    const quantity = document.createElement("div");

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.onclick = () => changeQuantity(item.id, -1);

    const number = document.createElement("span");
    number.textContent = " " + item.quantity + " ";

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => changeQuantity(item.id, 1);

    quantity.append(minus, number, plus);

    const price = document.createElement("strong");
    price.textContent = "₹" +
      (item.price * item.quantity).toFixed(2);

    row.append(name, quantity, price);
    cartContainer.appendChild(row);
  });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  totalElement.textContent = "₹" + total.toFixed(2);
}

function placeOrder() {
  if (cart.length === 0) {
    alert("Please add food items to your cart!");
    return;
  }

  document.getElementById("checkout-total").textContent =
    "Your total: " + totalElement.textContent;

  document.getElementById("checkout-modal").style.display = "flex";
}

function closeCheckout() {
  document.getElementById("checkout-modal").style.display = "none";
}

function confirmOrder() {
  const name = document.getElementById("customer-name").value.trim();
  const table = document.getElementById("table-number").value.trim();

  if (!name || !table) {
    alert("Please enter your name and table number.");
    return;
  }

  const order = {
    orderId: "DC" + Date.now(),
    customer: name,
    table: table,
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    })),
    total: cart.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    ),
    date: new Date().toLocaleString(),
    status: "Pending"
  };

  try {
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
      "\nTable: " + table +
      "\nTotal: ₹" + order.total.toFixed(2)
    );

    cart = [];
    updateCart();
    closeCheckout();

    document.getElementById("customer-name").value = "";
    document.getElementById("table-number").value = "";

  } catch (error) {
    alert("Could not save the order. Please try again.");
  }
}

// Food search
document.getElementById("search-food").addEventListener("input", function() {
  const query = this.value.toLowerCase().trim();

  const filtered = menuItems.filter(item =>
    item.name.toLowerCase().includes(query) ||
    (item.description || "").toLowerCase().includes(query)
  );

  loadMenu(filtered);
});

// Start website
document.addEventListener("DOMContentLoaded", () => {
  loadMenu();
  updateCart();
});
