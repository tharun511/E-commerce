/**
 * home.js - powers index.html: category pills, featured cookies, full catalog grid, search box.
 */

// Valid image sources (from images directory)
const VALID_IMAGES = ['wpgo.webp', 'cpso.webp', 'vco.webp', 'scpo.webp', 'mustard-oil.webp', 'almond-oil.webp'];

function getValidImageUrl(url) {
  if (!url) return 'images/wpgo.webp';
  const filename = url.split('/').pop();
  if (VALID_IMAGES.includes(filename)) return url;
  return 'images/wpgo.webp';
}

let currentPage = 0;
let currentCategoryId = null;
let currentSearch = null;

document.addEventListener("DOMContentLoaded", () => {
  loadCategories();
  loadFeatured();
  loadCatalog();

  const searchForm = document.getElementById("search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("search-input").value.trim();
      currentSearch = q || null;
      currentCategoryId = null;
      currentPage = 0;
      loadCatalog();
    });
  }
});

async function loadCategories() {
  try {
    const categories = await apiFetch("/categories");
    const wrap = document.getElementById("category-pills");
    if (!wrap) return;

    wrap.innerHTML = `<button class="pill active" data-id="">All Oils</button>` +
      categories.map(c => `<button class="pill" data-id="${c.id}">${c.name}</button>`).join("");

    wrap.querySelectorAll(".pill").forEach(btn => {
      btn.addEventListener("click", () => {
        wrap.querySelectorAll(".pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategoryId = btn.dataset.id || null;
        currentSearch = null;
        currentPage = 0;
        loadCatalog();
      });
    });
  } catch (err) {
    console.error("Failed to load categories", err);
  }
}

async function loadFeatured() {
  const grid = document.getElementById("featured-grid");
  if (!grid) return;
  try {
    const data = await apiFetch("/products/featured?size=4");
    grid.innerHTML = data.content.map(productCard).join("") || "<p>No featured cookies yet.</p>";
    attachAddToCartHandlers(grid);
  } catch (err) {
    grid.innerHTML = "<p>Couldn't load  Featured Oils</p>";
  }
}

async function loadCatalog() {
  const grid = document.getElementById("catalog-grid");
  const heading = document.getElementById("catalog-heading");
  if (!grid) return;

  grid.innerHTML = "<p>Loading cookies...</p>";

  try {
    let path;
    if (currentSearch) {
      path = `/search?q=${encodeURIComponent(currentSearch)}&page=${currentPage}&size=12`;
      if (heading) heading.textContent = `Search results for "${currentSearch}"`;
    } else if (currentCategoryId) {
      path = `/products?categoryId=${currentCategoryId}&page=${currentPage}&size=12`;
      if (heading) heading.textContent = "Cookies";
    } else {
      path = `/products?page=${currentPage}&size=12`;
      if (heading) heading.textContent = "All Oils";
    }

    const data = await apiFetch(path);

    if (!data.content.length) {
      grid.innerHTML = "<p>No cookies found. Try a different search or category.</p>";
      return;
    }

    grid.innerHTML = data.content.map(productCard).join("");
    attachAddToCartHandlers(grid);
    renderPagination(data);
  } catch (err) {
    grid.innerHTML = `<p>Couldn't load Oils: ${err.message}</p>`;
  }
}

function productCard(p) {
  const onSale = p.salePrice && p.salePrice < p.price;
  const priceHtml = onSale
    ? `<span class="price-sale">${money(p.salePrice)}</span> <span class="price-was">${money(p.price)}</span>`
    : `<span class="price">${money(p.price)}</span>`;
  const stars = "&#9733;".repeat(Math.round(p.averageRating || 0)) +
                "&#9734;".repeat(5 - Math.round(p.averageRating || 0));
  const defaultImg = 'images/wpgo.webp';

  return `
    <div class="product-card">
      <a href="product.html?id=${p.id}" class="product-link">
        <div class="product-img" style="background-image:url('${getValidImageUrl(p.imageUrl)}')">
          ${onSale ? '<span class="badge">SALE</span>' : ''}
        </div>
        <h3>${p.name}</h3>
        <div class="stars">${stars} <span class="review-count">(${p.reviewCount || 0})</span></div>
        <div class="price-row">${priceHtml}</div>
      </a>
      <button class="btn btn-add" data-id="${p.id}" ${p.stockQuantity < 1 ? "disabled" : ""}>
        ${p.stockQuantity < 1 ? "Out of stock" : "Add to cart"}
      </button>
    </div>`;
}

function attachAddToCartHandlers(container) {
  container.querySelectorAll(".btn-add").forEach(btn => {
    btn.addEventListener("click", async () => {
      if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
      }
      try {
        await apiFetch("/cart", {
          method: "POST",
          body: JSON.stringify({ productId: Number(btn.dataset.id), quantity: 1 }),
        });
        btn.textContent = "Added ✓";
        setTimeout(() => (btn.textContent = "Add to cart"), 1200);
        updateCartBadge();
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

function renderPagination(page) {
  const el = document.getElementById("pagination");
  if (!el) return;
  if (page.totalPages <= 1) { el.innerHTML = ""; return; }

  let html = "";
  for (let i = 0; i < page.totalPages; i++) {
    html += `<button class="page-btn ${i === page.number ? "active" : ""}" data-page="${i}">${i + 1}</button>`;
  }
  el.innerHTML = html;
  el.querySelectorAll(".page-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      currentPage = Number(btn.dataset.page);
      loadCatalog();
      window.scrollTo({ top: document.getElementById("catalog-heading").offsetTop - 20, behavior: "smooth" });
    });
  });
}

async function updateCartBadge() {
  const badge = document.getElementById("cart-count");
  if (!badge || !isLoggedIn()) return;
  try {
    const cart = await apiFetch("/cart");
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? "inline-block" : "none";
  } catch (err) {
    // silently ignore
  }
}

document.addEventListener("DOMContentLoaded", updateCartBadge);
