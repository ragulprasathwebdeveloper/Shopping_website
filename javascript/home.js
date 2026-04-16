const menContainer = document.getElementById("men-tshirt");
const womenContainer = document.getElementById("women-saree");
const kidsContainer = document.getElementById("kids");

let allProducts = [];

fetch("products.json")
  .then(res => res.json())
  .then(data => {
    allProducts = data;

    renderProducts("men", menContainer);
    renderProducts("women", womenContainer);
    renderProducts("kids", kidsContainer);
  })
  .catch(err => console.log("Error loading products:", err));

function renderProducts(category, container) {
  const filtered = allProducts.filter(p => p.category === category && p.place === "home");

  if (!container) return;

  let html = "";

  filtered.forEach(product => {
    html += `
      <a href="product.html?id=${product.id}" class="product-link">
        <div class="card">

          <img src="${product.img[0] || product.img}" alt="${product.name}">

          <h5>${product.name}</h5>

          <p class="price">
            ₹${product.price} 
            <span class="old-price">
              ₹${Math.round(product.price / (1 - parseInt(product.discount) / 100))}
            </span>
          </p>

          <p class="rating">⭐ 4.2 | Free Delivery</p>

          <span class="discount">${product.discount}% OFF</span>

          <div class="btns">

            <button class="cart-btn"
              onclick="event.preventDefault(); event.stopPropagation(); addToWishlist(${product.id})">
              ❤️ WishList
            </button>

            <button class="buy"
              onclick="event.preventDefault(); event.stopPropagation(); addToCart(${product.id})">
              Add to Cart
            </button>

          </div>

        </div>
      </a>
    `;
  });

  container.innerHTML = html;
}

function addToCart(id) {
  const product = allProducts.find(p => p.id === id);

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.img[0] || product.img,
      qty: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  updateCartCount();
  showToast(`${product.name} added 🛒`);
}

function addToWishlist(id) {
  const product = allProducts.find(p => p.id === id);

  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

  const exists = wishlist.find(item => item.id === id);

  if (exists) {
    showToast("Already in Wishlist ❤️");
    return;
  }

  wishlist.push({
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.img[0] || product.img
  });

  localStorage.setItem("wishlist", JSON.stringify(wishlist));

  showToast(`${product.name} added ❤️`);
}

function showToast(message) {
  const toast = document.getElementById("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}