
document.addEventListener("DOMContentLoaded", function () {

  // =================================
  // DEMO CAFE - MAIN WEBSITE SCRIPT
  // =================================

  const menuContainer = document.getElementById("menu-items");
  const cartContainer = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");
  const orderButton = document.getElementById("place-order");

  const searchInput = document.getElementById("menu-search");
  const categoryContainer = document.getElementById("categories");

  let cart = [];
  let activeCategory = "All";

  // Read menu data
  const menu =
    window.menuItems ||
    window.menu ||
    window.MENU_ITEMS ||
    window.MENU ||
    [];

  // HTML safety
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  // =================================
  // DISPLAY MENU
  // =================================

  function displayMenu() {

    if (!menuContainer) {
      console.error("Menu container not found!");
      return;
    }

    if (!Array.isArray(menu) || menu.length === 0) {
      menuContainer.innerHTML =
        "<p>No menu items found. Please check menu.js.</p>";
      return;
    }

    const searchTerm = searchInput
      ? searchInput.value.toLowerCase().trim()
      : "";

    const filteredMenu = menu.filter(item => {

      const name = String(item.name || item.title || "").toLowerCase();
      const category = String(item.category || "Other");

      const matchesSearch = name.includes(searchTerm);

      const matchesCategory =
        activeCategory === "All" ||
        category === activeCategory;

      return matchesSearch && matchesCategory;
    });

    if (filteredMenu.length === 0) {
      menuContainer.innerHTML = "<p>No matching items found.</p>";
      return;
    }

    menuContainer.innerHTML = filteredMenu.map(item => {

      const index = menu.indexOf(item);
      const name = item.name || item.title || "Food Item";
      const price = Number(item.price) || 0;
      const image = item.image || item.img || "";
      const category = item.category || "Other";

      return `
        <div class="menu-card">

          <img
            src="${escapeHTML(image)}"
            alt="${escapeHTML(name)}"
            onerror="this.style.display='none'"
          >

          <div class="menu-card-content">

            <span class="category">
              ${escapeHTML(category)}
            </span>

            <h3>${escapeHTML(name)}</h3>

            <p>${escapeHTML(item.description || "")}</p>

            <h4>₹${price}</h4>

            <button
              type="button"
              onclick="addToCart(${index})">
              Add to Cart
            </button>

          </div>
        </div>
      `;

    }).join("");
  }

  // =================================
  // CATEGORY FILTER
  // =================================

  function displayCategories() {

    if (!categoryContainer) return;

    const categories = [
      "All",
      ...new Set(menu.map(item => item.category || "Other"))
    ];

    categoryContainer.innerHTML = categories.map(category => `
      <button
        type="button"
        class="${activeCategory === category ? "active" : ""}"
        data-category="${escapeHTML(category)}">
        ${escapeHTML(category)}
      </button>
    `).join("");

    categoryContainer.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", function () {
        activeCategory = this.dataset.category;
        displayCategories();
        displayMenu();
      });
    });
  }

  // =================================
  // ADD TO CART
  // =================================

  window.addToCart = function(index) {

    const item = menu[index];

    if (!item) return;

    const name = item.name || item.title || "Food Item";

    const existing = cart.find(cartItem =>
      cartItem.name === name
    );

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        name: name,
        price: Number(item.price) || 0,
        quantity: 1
      });
    }

    displayCart();
  };

  // =================================
  // CHANGE QUANTITY
  // =================================

  window.changeQuantity = function(index, change) {

    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    displayCart();
  };

  // =================================
  // DISPLAY CART
  // =================================

  function displayCart() {

    if (cartContainer) {

      if (cart.length === 0) {
        cartContainer.innerHTML =
          "<p>Your cart is empty.</p>";
      } else {

        cartContainer.innerHTML = cart.map((item, index) => `
          <div class="cart-item">

            <span>${escapeHTML(item.name)}</span>

            <button type="button"
              onclick="changeQuantity(${index}, -1)">
              −
            </button>

            <span>${item.quantity}</span>

            <button type="button"
              onclick="changeQuantity(${index}, 1)">
              +
            </button>

            <strong>
              ₹${item.price * item.quantity}
            </strong>

          </div>
        `).join("");
      }
    }

    const total = cart.reduce((sum, item) => {
      return sum + item.price * item.quantity;
    }, 0);

    if (totalElement) {
      totalElement.textContent = "₹" + total;
    }
  }

  // =================================
  // SEARCH
  // =================================

  if (searchInput) {
    searchInput.addEventListener("input", displayMenu);
  }

  // =================================
  // PLACE ORDER
  // =================================

  if (orderButton) {

    orderButton.addEventListener("click", function () {

      if (cart.length === 0) {
        alert("Please add food items first!");
        return;
      }

      const total = cart.reduce((sum, item) =>
        sum + item.price * item.quantity, 0
      );

      const summary = cart.map(item =>
        `${item.name} x ${item.quantity} = ₹${item.price * item.quantity}`
      ).join("\n");

      alert(
        "DEMO CAFE - ORDER SUMMARY\n\n" +
        summary +
        "\n\nTotal Amount: ₹" + total +
        "\n\nThank you for ordering!"
      );

    });
  }

  // =================================
  // INITIALIZE WEBSITE
  // =================================

  displayCategories();
  displayMenu();
  displayCart();

  console.log("Demo Cafe script loaded.");
  console.log("Menu items found:", menu.length);

});
