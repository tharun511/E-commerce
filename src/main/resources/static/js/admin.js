/**
 * admin.js - powers admin.html: product CRUD, category CRUD, order status management.
 */

let allCategories = [];

document.addEventListener("DOMContentLoaded", () => {
  requireAdmin();
  loadCategories();
  loadProducts();
  loadOrders();

  document.getElementById("product-form").addEventListener("submit", saveProduct);
  document.getElementById("category-form").addEventListener("submit", saveCategory);
  document.getElementById("reset-product-form").addEventListener("click", resetProductForm);

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
});

function switchTab(tab) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  document.querySelectorAll(".tab-panel").forEach(p => p.style.display = (p.id === "tab-" + tab) ? "block" : "none");
}

/* ---------------- Categories ---------------- */

async function loadCategories() {
  try {
    allCategories = await apiFetch("/categories");
    const select = document.getElementById("product-category");
    select.innerHTML = allCategories.map(c => `<option value="${c.id}">${c.name}</option>`).join("");

    const list = document.getElementById("category-list");
    list.innerHTML = allCategories.map(c => `
      <div class="list-row">
        <span>${c.name}</span>
        <button class="link-btn danger" data-id="${c.id}" onclick="deleteCategory(${c.id})">Delete</button>
      </div>`).join("") || "<p>No categories yet.</p>";
  } catch (err) {
    console.error(err);
  }
}

async function saveCategory(e) {
  e.preventDefault();
  const name = document.getElementById("category-name").value.trim();
  const msgEl = document.getElementById("category-msg");
  try {
    await apiFetch("/admin/categories", { method: "POST", body: JSON.stringify({ name }) });
    document.getElementById("category-name").value = "";
    showAlert(msgEl, "Category added!", "success");
    loadCategories();
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}

async function deleteCategory(id) {
  if (!confirm("Delete this category?")) return;
  try {
    await apiFetch(`/admin/categories/${id}`, { method: "DELETE" });
    loadCategories();
  } catch (err) {
    alert(err.message);
  }
}

/* ---------------- Products ---------------- */

async function loadProducts() {
  const list = document.getElementById("admin-product-list");
  try {
    const data = await apiFetch("/products?size=100");
    list.innerHTML = data.content.map(p => `
      <div class="list-row">
        <span>${p.name} &mdash; ${money(p.salePrice || p.price)} &mdash; stock: ${p.stockQuantity}</span>
        <span>
          <button class="link-btn" onclick='editProduct(${JSON.stringify(p).replace(/'/g, "&apos;")})'>Edit</button>
          <button class="link-btn danger" onclick="deleteProduct(${p.id})">Delete</button>
        </span>
      </div>`).join("") || "<p>No products yet.</p>";
  } catch (err) {
    list.innerHTML = `<p>Couldn't load products: ${err.message}</p>`;
  }
}

function editProduct(p) {
  document.getElementById("product-id").value = p.id;
  document.getElementById("product-name").value = p.name;
  document.getElementById("product-description").value = p.description || "";
  document.getElementById("product-price").value = p.price;
  document.getElementById("product-sale-price").value = p.salePrice || "";
  document.getElementById("product-stock").value = p.stockQuantity;
  document.getElementById("product-image-url").value = p.imageUrl || "";
  document.getElementById("product-featured").checked = p.featured;
  document.getElementById("product-active").checked = p.active;
  if (p.category) document.getElementById("product-category").value = p.category.id;
  document.getElementById("form-title").textContent = "Edit Product: " + p.name;
}

function resetProductForm() {
  document.getElementById("product-form").reset();
  document.getElementById("product-id").value = "";
  document.getElementById("form-title").textContent = "Add New Product";
}

async function saveProduct(e) {
  e.preventDefault();
  const id = document.getElementById("product-id").value;
  const msgEl = document.getElementById("product-msg");

  const payload = {
    name: document.getElementById("product-name").value.trim(),
    description: document.getElementById("product-description").value.trim(),
    price: Number(document.getElementById("product-price").value),
    salePrice: document.getElementById("product-sale-price").value
      ? Number(document.getElementById("product-sale-price").value) : null,
    stockQuantity: Number(document.getElementById("product-stock").value),
    imageUrl: document.getElementById("product-image-url").value.trim(),
    featured: document.getElementById("product-featured").checked,
    active: document.getElementById("product-active").checked,
    categoryId: Number(document.getElementById("product-category").value),
  };

  try {
    if (id) {
      await apiFetch(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      showAlert(msgEl, "Product updated!", "success");
    } else {
      await apiFetch("/admin/products", { method: "POST", body: JSON.stringify(payload) });
      showAlert(msgEl, "Product created!", "success");
    }
    resetProductForm();
    loadProducts();
  } catch (err) {
    showAlert(msgEl, err.message, "error");
  }
}

async function deleteProduct(id) {
  if (!confirm("Deactivate this product? It will be hidden from the store.")) return;
  try {
    await apiFetch(`/admin/products/${id}`, { method: "DELETE" });
    loadProducts();
  } catch (err) {
    alert(err.message);
  }
}

/* ---------------- Orders ---------------- */

async function loadOrders() {
  const list = document.getElementById("admin-order-list");
  try {
    const data = await apiFetch("/admin/orders?size=50");
    list.innerHTML = data.content.map(o => `
      <div class="list-row order-row">
        <span><strong>${o.orderNumber}</strong> &mdash; ${o.customerEmail || o.user?.email || 'N/A'} &mdash; ${money(o.totalAmount)}</span>
        <select onchange="updateOrderStatus(${o.id}, this.value)">
          ${["PENDING","CONFIRMED","PACKED","SHIPPED","DELIVERED","CANCELLED"].map(s =>
            `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </div>`).join("") || "<p>No orders yet.</p>";
  } catch (err) {
    list.innerHTML = `<p>Couldn't load orders: ${err.message}</p>`;
  }
}

async function updateOrderStatus(orderId, status) {
  try {
    await apiFetch(`/admin/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  } catch (err) {
    alert(err.message);
    loadOrders();
  }
}
