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

    priceRadios.forEach(radio => radio.addEventListener("change", applyFilters));
    sortSelect.addEventListener("change", applyFilters);
    discountCheckboxes.forEach(box => box.addEventListener("change", applyFilters));

    if (typeFilterDesktop) {
      typeFilterDesktop.addEventListener("change", () => {
        typeFilterMobile.value = typeFilterDesktop.value;
        applyFilters();
      });
    }

    if (typeFilterMobile) {
      typeFilterMobile.addEventListener("change", () => {
        typeFilterDesktop.value = typeFilterMobile.value;
        applyFilters();
      });
    }
  })
  .catch(err => console.error("Error:", err));

function displayProducts(products) {
  shopping.innerHTML = "";

  if (products.length === 0) {
    shopping.innerHTML = "<h3>No Products Found 😢</h3>";
    return;
  }

  let html = "";

  products.forEach(product => {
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

  shopping.innerHTML = html;
}

function applyFilters() {
  let filtered = [...allProducts];

  filtered = filtered.filter(product => product.category === "men");

  const selectedType =
    (typeFilterDesktop?.value || typeFilterMobile?.value || "").toLowerCase();

  if (selectedType) {
    filtered = filtered.filter(product =>
      product.type.toLowerCase() === selectedType
    );
  }

  const selectedPrice = document.querySelector("input[name='price']:checked");

  if (selectedPrice) {
    const value = selectedPrice.value;

    if (value.includes("-")) {
      const [min, max] = value.split("-").map(Number);

      filtered = filtered.filter(product =>
        product.price >= min && product.price <= max
      );
    } 
    else if (value === "1000") {
      filtered = filtered.filter(product =>
        product.price >= 1000
      );
    }
  }

  const selectedDiscounts = [...discountCheckboxes]
    .filter(box => box.checked)
    .map(box => parseInt(box.value));

  if (selectedDiscounts.length > 0) {
    const minDiscount = Math.min(...selectedDiscounts);

    filtered = filtered.filter(product =>
      product.discount >= minDiscount
    );
  }

  const sortValue = sortSelect.value;

  if (sortValue === "low-high") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === "high-low") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

function clearFilters() {

  priceRadios.forEach(radio => radio.checked = false);
  discountCheckboxes.forEach(box => box.checked = false);

  if (typeFilterDesktop) typeFilterDesktop.value = "";
  if (typeFilterMobile) typeFilterMobile.value = "";

  sortSelect.value = "";

  applyFilters();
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
  showToast(`${product.name} added 🛒`);
}

function addToWishlist(id) {
  const product = allProducts.find(p => p.id === id);

  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

  const already = wishlist.find(item => item.id === id);

  if (already) {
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
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}