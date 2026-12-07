/**
 * orders.js - powers orders.html: lists the logged-in customer's past orders.
 */

document.addEventListener("DOMContentLoaded", () => {
  requireLogin();
  loadOrders();

  const justPlaced = new URLSearchParams(window.location.search).get("justPlaced");
  if (justPlaced) {
    const banner = document.getElementById("success-banner");
    banner.style.display = "block";
    banner.textContent = `Order ${justPlaced} placed successfully! Thank you for your order.`;
  }
});

async function loadOrders() {
  const list = document.getElementById("orders-list");
  try {
    const orders = await apiFetch("/orders");
    if (!orders.length) {
      list.innerHTML = `<p>You haven't placed any orders yet. <a href="index.html">Start shopping</a>.</p>`;
      return;
    }
    list.innerHTML = orders.map(orderCard).join("");
  } catch (err) {
    list.innerHTML = `<p>Couldn't load your orders: ${err.message}</p>`;
  }
}

function orderCard(o) {
  const itemsHtml = o.items.map(i => `<li>${i.quantity} &times; ${i.productName} - ${money(i.lineTotal)}</li>`).join("");
  return `
    <div class="order-card">
      <div class="order-header">
        <div>
          <strong>${o.orderNumber}</strong>
          <span class="order-date">${new Date(o.createdAt).toLocaleDateString()}</span>
        </div>
        <span class="status-badge status-${o.status.toLowerCase()}">${o.status}</span>
      </div>
      <ul class="order-items">${itemsHtml}</ul>
      <div class="order-footer">
        <span>Ship to: ${o.shippingAddress}, ${o.shippingCity} ${o.shippingZip}</span>
        <strong>${money(o.totalAmount)}</strong>
      </div>
    </div>`;
}
