/**
 * checkout.js - powers checkout.html: shows order summary, collects shipping info,
 * submits the order to /api/orders/checkout.
 */

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  loadSummary();

  const form = document.getElementById("checkout-form");
  form.addEventListener("submit", placeOrder);

  const user = getCurrentUser();
  if (user) {
    document.getElementById("full-name").value = user.fullName;
  }
});

async function loadSummary() {
  const list = document.getElementById("summary-items");
  try {
    const cart = await apiFetch("/cart");
    if (!cart.items.length) {
      window.location.href = "cart.html";
      return;
    }
    list.innerHTML = cart.items.map(item => {
      const p = item.product;
      const unitPrice = (p.salePrice && p.salePrice < p.price) ? p.salePrice : p.price;
      return `<div class="summary-item">
        <span>${p.name} &times; ${item.quantity}</span>
        <span>${money(unitPrice * item.quantity)}</span>
      </div>`;
    }).join("");
    document.getElementById("summary-subtotal").textContent = money(cart.subtotal);
  } catch (err) {
    list.innerHTML = `<p>Couldn't load order summary: ${err.message}</p>`;
  }
}

async function placeOrder(e) {
  e.preventDefault();
  const msgEl = document.getElementById("checkout-msg");
  const submitBtn = document.getElementById("place-order-btn");

  const payload = {
    shippingAddress: document.getElementById("address").value.trim(),
    shippingCity: document.getElementById("city").value.trim(),
    shippingZip: document.getElementById("zip").value.trim(),
    contactPhone: document.getElementById("phone").value.trim(),
    paymentMethod: document.querySelector('input[name="payment"]:checked').value,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Placing order...";

  try {
    const order = await apiFetch("/orders/checkout", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    window.location.href = `orders.html?justPlaced=${order.orderNumber}`;
  } catch (err) {
    showAlert(msgEl, err.message, "error");
    submitBtn.disabled = false;
    submitBtn.textContent = "Place Order";
  }
}
