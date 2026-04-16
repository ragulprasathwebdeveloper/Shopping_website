const container = document.querySelector(".wishlist-items");

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function renderWishlist() {

  container.innerHTML = "";

  if (wishlist.length === 0) {
    container.innerHTML = `
      <div class="text-center mt-5">
        <h3>❤️ Your Wishlist is Empty</h3>
        <p>Add items you love!</p>
        <a href="shop.html" class="btn btn-dark">Shop Now</a>
      </div>
    `;
    return;
  }

  wishlist.forEach(item => {

    const col = document.createElement("div");
    col.className = "col-md-3";

    col.innerHTML = `
      <div class="wishlist-card">

        <div class="img-box">
          <img src="${item.image}" alt="${item.name}">
        </div>

        <div class="content">
          <h6>${item.name}</h6>

          <p class="rating">⭐ 4.3 (1,245)</p>

          <p class="price">
            ₹${item.price}
            <span class="old">₹${Math.round(item.price * 1.3)}</span>
          </p>

          <p class="delivery">🚚 Free Delivery</p>

          <div class="btns">
            <button class="cart-btn">Add to Cart</button>
            <button class="remove-btn">Remove</button>
          </div>

        </div>

      </div>
    `;

    col.querySelector(".cart-btn").addEventListener("click", () => {
      addToCart(item.id);
    });

    col.querySelector(".remove-btn").addEventListener("click", () => {
      removeFromWishlist(item.id);
    });

    container.appendChild(col);
  });

  updateCartCount();
}

function addToCart(id) {

  const item = wishlist.find(p => p.id === id);

  const exists = cart.find(p => p.id === id);

  if (exists) {
    exists.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  showToast("Added to Cart 🛒");
  updateCartCount();
}

function removeFromWishlist(id) {
  wishlist = wishlist.filter(p => p.id !== id);
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  renderWishlist();

  showToast("Removed ❌");
}

function updateCartCount() {
  let count = cart.reduce((t, i) => t + i.qty, 0);
  const el = document.getElementById("cart-count");
  if (el) el.textContent = count;
}

function showToast(msg) {
  let toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");

  setTimeout(() => toast.classList.remove("show"), 2000);
}

renderWishlist();