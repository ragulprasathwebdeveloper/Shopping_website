const shopping = document.getElementById("shop-product");

const typeFilterDesktop = document.getElementById("typeFilterDesktop");
const typeFilterMobile = document.getElementById("typeFilterMobile");

const priceRadios = document.querySelectorAll("input[name='price']");
const sortSelect = document.getElementById("sortPrice");
const discountCheckboxes = document.querySelectorAll(".discount-filter");

let allProducts = [];

fetch("products.json")
  .then(res => res.json())
  .then(products => {
    allProducts = products;

    applyFilters();

    priceRadios.forEach(radio =>
      radio.addEventListener("change", applyFilters)
    );

    if (sortSelect) {
      sortSelect.addEventListener("change", applyFilters);
    }

    discountCheckboxes.forEach(box =>
      box.addEventListener("change", applyFilters)
    );

    if (typeFilterDesktop && typeFilterMobile) {
      typeFilterDesktop.addEventListener("change", () => {
        typeFilterMobile.value = typeFilterDesktop.value;
        applyFilters();
      });``

      typeFilterMobile.addEventListener("change", () => {
        typeFilterDesktop.value = typeFilterMobile.value;
        applyFilters();
      });
    }
  })
  .catch(err => console.error("Error loading products:", err));

function applyFilters() {
  let filtered = [...allProducts];

  if (typeof PAGE_CATEGORY !== "undefined") {
    filtered = filtered.filter(p => p.category === PAGE_CATEGORY);
  }

  const selectedType =
    (typeFilterDesktop?.value || typeFilterMobile?.value || "").toLowerCase();

  if (selectedType) {
    filtered = filtered.filter(p =>
      (p.type || "").toLowerCase() === selectedType
    );
  }

  const selectedPrice = document.querySelector("input[name='price']:checked");

  if (selectedPrice) {
    const value = selectedPrice.value;

    if (value.includes("-")) {
      const [min, max] = value.split("-").map(Number);

      filtered = filtered.filter(p =>
        p.price >= min && p.price <= max
      );
    } else {
      filtered = filtered.filter(p => p.price >= 1000);
    }
  }

  const selectedDiscounts = [...discountCheckboxes]
    .filter(b => b.checked)
    .map(b => Number(b.value));

  if (selectedDiscounts.length) {
    const minDiscount = Math.min(...selectedDiscounts);

    filtered = filtered.filter(p =>
      Number(p.discount) >= minDiscount
    );
  }

  const sortValue = sortSelect?.value;

  if (sortValue === "low-high") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === "high-low") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

function displayProducts(products) {
  shopping.innerHTML = "";

  if (!products.length) {
    shopping.innerHTML = "<h3>No Products Found 😢</h3>";
    return;
  }

  shopping.innerHTML = products.map(product => `
    <a href="product.html?id=${product.id}" class="product-link">
      <div class="card">

        <img src="${product.img?.[0] || product.img}" alt="${product.name}">

        <h5>${product.name}</h5>

        <p class="price">
          ₹${product.price}
          <span class="old-price">
            ₹${Math.round(product.price / (1 - product.discount / 100))}
          </span>
        </p>

        <span class="discount">${product.discount}% OFF</span>

        <div class="btns">

        <button class="cart-btn"
            onclick="event.preventDefault(); addToWishlist(${product.id})">
            ❤️ Wishlist
        </button>

        <button class="buy"
            onclick="event.preventDefault(); addToCart(${product.id})">
            Add to Cart
        </button>

        </div>

      </div>
    </a>
  `).join("");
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
      image: product.img?.[0] || product.img,
      qty: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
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
    image: product.img?.[0] || product.img
  });

  localStorage.setItem("wishlist", JSON.stringify(wishlist));
  showToast(`${product.name} added ❤️`);
}

function showToast(message) {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);

    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.background = "#111";
    toast.style.color = "#fff";
    toast.style.padding = "10px 20px";
    toast.style.borderRadius = "8px";
    toast.style.zIndex = "9999";
    toast.style.opacity = "0";
    toast.style.transition = "0.3s";
  }

  toast.textContent = message;
  toast.style.opacity = "1";

  setTimeout(() => {
    toast.style.opacity = "0";
  }, 2000);
}

function clearFilters() {
  priceRadios.forEach(r => (r.checked = false));
  discountCheckboxes.forEach(b => (b.checked = false));

  if (typeFilterDesktop) typeFilterDesktop.value = "";
  if (typeFilterMobile) typeFilterMobile.value = "";

  if (sortSelect) sortSelect.value = "";

  applyFilters();
}