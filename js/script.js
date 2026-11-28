
document.addEventListener("DOMContentLoaded", () => {
  const menuContainer = document.getElementById("menu-items");
  const cartContainer = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");
  const orderButton = document.getElementById("place-order");

  let cart = [];

  // Load menu data
  const menu = window.menuItems || window.menu || [];

  // Display menu
  function displayMenu() {
    if (!menuContainer) return;

    if (!Array.isArray(menu) || menu.length === 0) {
      menuContainer.innerHTML =
        "<p>Menu items are not available yet.</p>";
      return;
    }

    menuContainer.innerHTML = menu.map((item, index) => `
      <div class="menu-card">
        <img src="${item.image || ''}"
             alt="${item.name || 'Food item'}"
             onerror="this.style.display='none'">
        <h3>${item.name}</h3>
        <p>${item.description || ''}</p>
        <p>₹${Number(item.price) || 0}</p>
        <button type="button" onclick="addToCart(${index})">
          Add to Cart
        </button>
      </div>
    `).join("");
  }

  // Add item to cart
  window.addToCart = function(index) {
    const item = menu[index];
    if (!item) return;

    const existing = cart.find(
      cartItem => cartItem.name === item.name
    );

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        name: item.name,
        price: Number(item.price) || 0,
        quantity: 1
      });
    }

    displayCart();
  };

  // Change quantity
  window.changeQuantity = function(index, change) {
    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    displayCart();
  };

  // Display cart
  function displayCart() {
    if (!cartContainer || !totalElement) return;

    cartContainer.innerHTML = cart.length
      ? cart.map((item, index) => `
        <div class="cart-item">
          <span>${item.name}</span>
          <button type="button"
            onclick="changeQuantity(${index}, -1)">−</button>
          <span>${item.quantity}</span>
          <button type="button"
            onclick="changeQuantity(${index}, 1)">+</button>
          <span>₹${item.price * item.quantity}</span>
        </div>
      `).join("")
      : "<p>Your cart is empty.</p>";

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity, 0
    );

    totalElement.textContent = "₹" + total;
  }

  // Place order
  if (orderButton) {
    orderButton.addEventListener("click", () => {
      if (cart.length === 0) {
        alert("Please add items to your cart first!");
        return;
      }

      const order = cart.map(item =>
        `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}`
      ).join("\n");

      const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
      );

      alert(
        "Order Summary\n\n" + order +
        "\n\nTotal: ₹" + total
      );
    });
  }

  displayMenu();
  displayCart();
});
