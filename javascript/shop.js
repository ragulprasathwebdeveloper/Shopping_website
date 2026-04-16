const shopping = document.getElementById("shop-product");

const checkboxes = document.querySelectorAll(".category-filter");
const priceRadios = document.querySelectorAll("input[name='price']");
const sortSelect = document.getElementById("sortPrice");
const discountCheckboxes = document.querySelectorAll(".discount-filter");

let allProducts = [];

fetch("products.json")
  .then(res => res.json())
  .then(products => {
    allProducts = products;
    displayProducts(products);

    checkboxes.forEach(box => {
      box.addEventListener("change", applyFilters);
    });

    priceRadios.forEach(radio => {
      radio.addEventListener("change", applyFilters);
    });

    sortSelect.addEventListener("change", applyFilters);

    discountCheckboxes.forEach(box => {
      box.addEventListener("change", applyFilters);
    });

  })
  .catch(err => {
    console.error("Error loading products:", err);
  });


// ✅ DISPLAY PRODUCTS (only small fixes inside)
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


// ✅ FILTER FUNCTION (unchanged)
function applyFilters() {
  let filtered = [...allProducts];

  const selectedCategories = [...checkboxes]
    .filter(box => box.checked)
    .map(box => box.value);

  if (selectedCategories.length > 0) {
    filtered = filtered.filter(product =>
      selectedCategories.includes(product.category)
    );
  }

  const selectedPrice = document.querySelector("input[name='price']:checked");

  if (selectedPrice) {
    const [min, max] = selectedPrice.value.split("-").map(Number);

    filtered = filtered.filter(product =>
      product.price >= min && product.price <= max
    );
  }

  const selectedDiscounts = [...discountCheckboxes]
    .filter(box => box.checked)
    .map(box => parseInt(box.value));

  if (selectedDiscounts.length > 0) {
    const minDiscount = Math.min(...selectedDiscounts);

    filtered = filtered.filter(product => {
      return product.discount >= minDiscount;
    });
  }

  const sortValue = sortSelect.value;

  if (sortValue === "low-high") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === "high-low") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}


// ✅ CLEAR FILTERS (unchanged)
function clearFilters() {
  checkboxes.forEach(box => box.checked = false);
  priceRadios.forEach(radio => radio.checked = false);
  discountCheckboxes.forEach(box => box.checked = false);

  sortSelect.value = "";

  displayProducts(allProducts);
}


// ✅ ADD TO CART (NEW)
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


// ✅ TOAST MESSAGE (NEW)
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

  showToast(`${product.name} added to Wishlist ❤️`);
}

