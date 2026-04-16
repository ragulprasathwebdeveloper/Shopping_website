const cartContainer = document.querySelector(".cart-items");
const summaryBox = document.querySelector(".cart-summary");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function renderCart() {

  cartContainer.innerHTML = "";

  if (cart.length === 0) {
    cartContainer.innerHTML = "<h3>Your cart is empty 🛒</h3>";
    summaryBox.style.display = "none";
    updateCartCount();
    return;
  }

  summaryBox.style.display = "block";

  cart.forEach(item => {

    const card = document.createElement("div");
    card.className = "cart-card";

    card.innerHTML = `
  <div class="cart-img">
    <img src="${item.image}" alt="${item.name}">
  </div>

  <div class="cart-details">

    <!-- TITLE -->
    <h4 class="product-title">${item.name}</h4>

    <!-- BRAND / CATEGORY -->
    <p class="brand">Brand: DressHub</p>

    <!-- RATING -->
    <p class="rating">
      ⭐ 4.2 <span>(1,245 reviews)</span>
    </p>

    <!-- PRICE SECTION -->
    <p class="price">
      ₹${item.price}
      <span class="old-price">₹${Math.round(item.price * 1.3)}</span>
      <span class="discount">30% OFF</span>
    </p>

    <!-- SIZE / COLOR -->
    <p class="variant">
      Size: M | Color: Black
    </p>

    <!-- QUANTITY -->
    <div class="qty-box">
      <button class="dec">−</button>
      <span>${item.qty}</span>
      <button class="inc">+</button>
    </div>

    <!-- DELIVERY -->
    <p class="delivery">
      🚚 Free Delivery by Tomorrow
    </p>

    <!-- ACTIONS -->
    <div class="actions">
      <button class="remove-btn">Remove</button>
    </div>

  </div>
`;

    card.querySelector(".inc").addEventListener("click", () => {
      increaseQty(item.id);
    });

    card.querySelector(".dec").addEventListener("click", () => {
      decreaseQty(item.id);
    });

    card.querySelector(".remove-btn").addEventListener("click", () => {
      removeItem(item.id);
    });

    cartContainer.appendChild(card);
  });

  updateSummary();
  updateCartCount();
}

function increaseQty(id) {
  cart = cart.map(item => {
    if (item.id === id) {
      return { ...item, qty: item.qty + 1 };
    }
    return item;
  });

  saveCart();
}

function decreaseQty(id) {
  cart = cart.map(item => {
    if (item.id === id && item.qty > 1) {
      return { ...item, qty: item.qty - 1 };
    }
    return item;
  });

  saveCart();
}

function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

function updateSummary() {

  let totalItems = 0;
  let totalPrice = 0;

  cart.forEach(item => {
    totalItems += item.qty;
    totalPrice += item.price * item.qty;
  });

  const discount = Math.floor(totalPrice * 0.1);

  const finalPrice = totalPrice - discount;

  const totalEl = document.getElementById("total-price");
  const discountEl = document.getElementById("discount");
  const finalEl = document.getElementById("final-price");

  if (totalEl) totalEl.textContent = `₹${totalPrice}`;
  if (discountEl) discountEl.textContent = `-₹${discount}`;
  if (finalEl) finalEl.textContent = `₹${finalPrice}`;
}

function updateCartCount() {
  let count = cart.reduce((total, item) => total + item.qty, 0);

  const cartCount = document.getElementById("cart-count");
  if (cartCount) {
    cartCount.textContent = count;
  }
}

renderCart();