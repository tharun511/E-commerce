/**
 * product.js - powers product.html: loads a single product, its reviews, and handles
 * add-to-cart + review submission.
 */

// Valid image sources (from images directory)
const VALID_IMAGES = ['wpgo.webp', 'cpso.webp', 'vco.webp', 'scpo.webp', 'mustard-oil.webp', 'almond-oil.webp'];

function getValidImageUrl(url) {
  if (!url) return 'images/wpgo.webp';
  const filename = url.split('/').pop();
  if (VALID_IMAGES.includes(filename)) return url;
  return 'images/wpgo.webp';
}

const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

document.addEventListener("DOMContentLoaded", () => {
  if (!productId) {
    window.location.href = "index.html";
    return;
  }
  loadProduct();
  loadReviews();
  updateCartBadge();

  document.getElementById("qty-minus").addEventListener("click", () => stepQty(-1));
  document.getElementById("qty-plus").addEventListener("click", () => stepQty(1));
  document.getElementById("add-to-cart-btn").addEventListener("click", addToCart);

  const reviewForm = document.getElementById("review-form");
  if (reviewForm) reviewForm.addEventListener("submit", submitReview);
});

function stepQty(delta) {
  const input = document.getElementById("qty-input");
  let val = Math.max(1, Number(input.value) + delta);
  input.value = val;
}

async function loadProduct() {
  const wrap = document.getElementById("product-detail");
  try {
    const p = await apiFetch(`/products/${productId}`);
    document.title = p.name + " | Cold Pressed Oil";

    const onSale = p.salePrice && p.salePrice < p.price;
    const priceHtml = onSale
      ? `<span class="price-sale">${money(p.salePrice)}</span> <span class="price-was">${money(p.price)}</span>`
      : `<span class="price">${money(p.price)}</span>`;
    const stars = "&#9733;".repeat(Math.round(p.averageRating || 0)) +
                  "&#9734;".repeat(5 - Math.round(p.averageRating || 0));

    document.getElementById("product-image").style.backgroundImage =
      `url('${getValidImageUrl(p.imageUrl)}')`;
    document.getElementById("product-name").textContent = p.name;
    document.getElementById("product-price").innerHTML = priceHtml;
    document.getElementById("product-description").textContent = p.description || "";
    document.getElementById("product-stars").innerHTML = `${stars} (${p.reviewCount || 0} reviews)`;
    document.getElementById("product-stock").textContent =
      p.stockQuantity > 0 ? `${p.stockQuantity} in stock` : "Out of stock";

    const addBtn = document.getElementById("add-to-cart-btn");
    if (p.stockQuantity < 1) {
      addBtn.disabled = true;
      addBtn.textContent = "Out of stock";
    }
    wrap.dataset.loaded = "true";
  } catch (err) {
    wrap.innerHTML = `<p>Couldn't load this product: ${err.message}</p>`;
  }
}

async function addToCart() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }
  const qty = Number(document.getElementById("qty-input").value);
  const msgEl = document.getElementById("cart-msg");
  try {
    await apiFetch("/cart", {
      method: "POST",
      body: JSON.stringify({ productId: Number(productId), quantity: qty }),
    });
    showAlert(msgEl, "Added to cart!", "success");
    updateCartBadge();
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}

async function loadReviews() {
  const list = document.getElementById("review-list");
  try {
    const reviews = await apiFetch(`/reviews/product/${productId}`);
    if (!reviews.length) {
      list.innerHTML = "<p>No reviews yet. Be the first to review this cookie!</p>";
      return;
    }
    list.innerHTML = reviews.map(r => `
      <div class="review">
        <div class="review-stars">${"&#9733;".repeat(r.rating)}${"&#9734;".repeat(5 - r.rating)}</div>
        <p class="review-author">${r.user.fullName}</p>
        <p class="review-comment">${r.comment || ""}</p>
      </div>
    `).join("");
  } catch (err) {
    list.innerHTML = "<p>Couldn't load reviews.</p>";
  }
}

async function submitReview(e) {
  e.preventDefault();
  if (!isLoggedIn()) {
    window.location.href = "login.html";
    return;
  }
  const rating = Number(document.getElementById("review-rating").value);
  const comment = document.getElementById("review-comment").value.trim();
  const msgEl = document.getElementById("review-msg");

  try {
    await apiFetch("/reviews", {
      method: "POST",
      body: JSON.stringify({ productId: Number(productId), rating, comment }),
    });
    showAlert(msgEl, "Thanks for your review!", "success");
    document.getElementById("review-comment").value = "";
    loadReviews();
    loadProduct();
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}

async function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge || !isLoggedIn()) return;
  try {
    const cart = await apiFetch("/cart");
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  } catch (err) { /* ignore */ }
}
