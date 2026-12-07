/**
 * cart.js - powers cart.html: lists cart items, allows quantity changes/removal, shows totals.
 */

// Valid image sources (from images directory)
const VALID_IMAGES = ['wpgo.webp', 'cpso.webp', 'vco.webp', 'scpo.webp', 'mustard-oil.webp', 'almond-oil.webp'];

function getValidImageUrl(url) {
  if (!url) return 'images/wpgo.webp';
  const filename = url.split('/').pop();
  if (VALID_IMAGES.includes(filename)) return url;
  return 'images/wpgo.webp';
}

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  loadCart();
});

async function loadCart() {
  const list = document.getElementById("cart-list");
  const summary = document.getElementById("cart-summary");
  try {
    const cart = await apiFetch("/cart");

    if (!cart.items.length) {
      list.innerHTML = `<p>Your cart is empty. <a href="index.html">Go shop some cookies!</a></p>`;
      summary.style.display = "none";
      return;
    }

    list.innerHTML = cart.items.map(item => {
      const p = item.product;
      const unitPrice = (p.salePrice && p.salePrice < p.price) ? p.salePrice : p.price;
      return `
        <div class="cart-row" data-cart-id="${item.id}" data-product-id="${p.id}" data-max="${p.stockQuantity}">
          <div class="cart-img" style="background-image:url('${getValidImageUrl(p.imageUrl)}')"></div>
          <div class="cart-info">
            <a href="product.html?id=${p.id}"><h3>${p.name}</h3></a>
            <p>${money(unitPrice)} each</p>
          </div>
          <div class="cart-qty">
            <button class="qty-btn" data-delta="-1">-</button>
            <span class="qty-value">${item.quantity}</span>
            <button class="qty-btn" data-delta="1">+</button>
          </div>
          <div class="cart-line-total">${money(unitPrice * item.quantity)}</div>
          <button class="remove-btn" title="Remove">&times;</button>
        </div>`;
    }).join("");

    document.getElementById("cart-subtotal").textContent = money(cart.subtotal);
    summary.style.display = "block";

    attachRowHandlers();
  } catch (err) {
    list.innerHTML = `<p>Couldn't load your cart: ${err.message}</p>`;
  }
}

function attachRowHandlers() {
  document.querySelectorAll(".qty-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const row = btn.closest(".cart-row");
      const qtyEl = row.querySelector(".qty-value");
      const max = Number(row.dataset.max);
      let newQty = Number(qtyEl.textContent) + Number(btn.dataset.delta);
      if (newQty < 1) return removeItem(row.dataset.cartId);
      if (newQty > max) { alert(`Only ${max} in stock`); return; }

      try {
        await apiFetch("/cart", {
          method: "POST",
          body: JSON.stringify({ productId: Number(row.dataset.productId), quantity: newQty }),
        });
        loadCart();
      } catch (err) {
        alert(err.message);
      }
    });
  });

  document.querySelectorAll(".remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".cart-row");
      removeItem(row.dataset.cartId);
    });
  });
}

async function removeItem(cartItemId) {
  try {
    await apiFetch(`/cart/${cartItemId}`, { method: "DELETE" });
    loadCart();
  } catch (err) {
    alert(err.message);
  }
}
