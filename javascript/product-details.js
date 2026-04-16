// ✅ GLOBAL PRODUCTS
let allProducts = [];

// ✅ GET PRODUCT ID FROM URL
const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id")); 

const container = document.getElementById("product-details");

// ✅ FETCH PRODUCTS
fetch("products.json")
  .then(res => res.json())
  .then(products => { 

    allProducts = products; // ✅ store globally

    const product = products.find(p => p.id === id);

    if (!product) {
      container.innerHTML = "<h2>Product not found</h2>";
      return;
    }

    // ✅ RENDER PRODUCT DETAILS
    container.innerHTML = `
      <div class="details-container">

        <div class="details-img">

          <div class="pic-box">
            ${product.img.map((img, index) => `
              <img src="${img}" class="pic-detail ${index === 0 ? 'active' : ''}">
            `).join("")}
          </div>

          <div class="main-image">
            <img src="${product.img[0]}" id="main-img">
          </div>

        </div>

        <div class="details-info">
          <h2>${product.name}</h2>

          <p class="rating">⭐ 4.3 | 1,245 Reviews</p>

          <p class="price">
            ₹${product.price} 
            <span class="old-price">
              ₹${Math.round(product.price / (1 - parseInt(product.discount) / 100))}
            </span>
          </p>

          <p class="delivery">🚚 Free Delivery in 3-5 days</p>

          <div class="qty-box">
            <label>Quantity:</label>
            <input type="number" id="qty" value="1" min="1">
          </div>

          <div class="btns">
            <button class="cart-btn">Add to Cart</button>
            <button class="buy-btn">Add to Wishlist</button>
          </div>

          <div class="desc">
            <h4>Product Details</h4>
            <p>${product.des || "No description available"}</p>
          </div>
        </div>

      </div>
    `;

    // ✅ IMAGE SWITCH
    const mainImg = document.getElementById("main-img");
    const pics = document.querySelectorAll(".pic-detail");

    pics.forEach(picture => {
      picture.addEventListener("click", () => {
        mainImg.src = picture.src;

        pics.forEach(t => t.classList.remove("active"));
        picture.classList.add("active");
      });
    });

    // ✅ ADD TO CART BUTTON (MAIN)
    const cartBtn = document.querySelector(".cart-btn");

    cartBtn.addEventListener("click", () => {
      const qty = Number(document.getElementById("qty").value);
      addToCart(product.id, qty);
    });

    // ✅ BUY NOW
    const buyBtn = document.querySelector(".buy-btn");

    buyBtn.addEventListener("click", () => {
      const qty = Number(document.getElementById("qty").value);
      addToCart(product.id, qty);
      window.location.href = "cart.html";
    });

    // ✅ SHUFFLE FUNCTION
    function shuffleArray(arr) {
      let newArr = [...arr];
      for (let i = newArr.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
      }
      return newArr;
    }

    // ✅ RELATED PRODUCTS
    const relatedProducts = products.filter(relate => 
      relate.category === product.category && relate.id !== product.id
    );

    const relateContainer = document.querySelector(".related-products");

    const randomProducts = shuffleArray(relatedProducts).slice(0, 4);

    relateContainer.innerHTML = randomProducts.map(item => `
      <div class="card" onclick="window.location.href='product.html?id=${item.id}'">
        
        <img src="${item.img[0] || item.img}" alt="${item.name}">
        <h3>${item.name}</h3>

        <p class="price">
          ₹${item.price}
          <span class="old-price">
            ₹${Math.round(item.price / (1 - parseInt(item.discount) / 100))}
          </span>
        </p>

        <p class="rating">⭐ 4.2 | Free Delivery</p>

        <span class="discount">${item.discount}% OFF</span>

        <div>
          <button onclick="event.stopPropagation()">WishList</button>

          <button onclick="event.stopPropagation(); addToCart(${item.id})">
            Add to Cart
          </button>
        </div>

      </div>
    `).join("");

  })
  .catch(err => {
    container.innerHTML = "<h2>Error loading product</h2>";
    console.error(err);
  });


// ✅ ADD TO CART FUNCTION
function addToCart(id, qty = 1) {

  const product = allProducts.find(p => p.id === id);

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.img[0] || product.img,
      qty: qty
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  showToast(`${product.name} added 🛒`);
}


// ✅ TOAST MESSAGE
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