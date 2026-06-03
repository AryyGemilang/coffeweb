const CART_KEY = "tigaBatuCart";
const deliveryRatePerKm = 4500;
const baseDeliveryFee = 6000;
const shopQuery = "Tiga Batu Coffeeshop";

const cartList = document.querySelector("#cartList");
const subtotalText = document.querySelector("#subtotalText");
const deliveryText = document.querySelector("#deliveryText");
const totalText = document.querySelector("#totalText");
const estimateText = document.querySelector("#estimateText");
const orderMessage = document.querySelector("#orderMessage");
const deliveryField = document.querySelector("#deliveryField");
const distanceInput = document.querySelector("#distanceInput");
const addressInput = document.querySelector("#addressInput");
const mapsLink = document.querySelector("#mapsLink");
const orderForm = document.querySelector("#orderForm");
const clearCartButton = document.querySelector("#clearCart");
const addButtons = document.querySelectorAll(".add-to-cart");
const deliveryMethodInputs = document.querySelectorAll("[name='deliveryMethod']");
const paymentMethodInputs = document.querySelectorAll("[name='paymentMethod']");
const qrisBox = document.querySelector("#qrisBox");
const tabButtons = document.querySelectorAll(".tab-button");
const menuCards = document.querySelectorAll(".menu-card");

let cart = loadCart();

function loadCart() {
  const savedCart = localStorage.getItem(CART_KEY);

  if (!savedCart) {
    return [];
  }

  try {
    return JSON.parse(savedCart);
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

function getDeliveryMethod() {
  const checkedInput = document.querySelector("[name='deliveryMethod']:checked");
  return checkedInput ? checkedInput.value : "pickup";
}

function getPaymentMethod() {
  const checkedInput = document.querySelector("[name='paymentMethod']:checked");
  return checkedInput ? checkedInput.value : "BRI";
}

function getDistance() {
  if (!distanceInput) {
    return 1;
  }

  return Math.max(1, Number(distanceInput.value) || 1);
}

function calculateDeliveryFee() {
  if (getDeliveryMethod() === "pickup") {
    return 0;
  }

  return baseDeliveryFee + Math.ceil(getDistance()) * deliveryRatePerKm;
}

function calculateSubtotal() {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function calculateEstimate() {
  if (getDeliveryMethod() === "pickup") {
    return "Estimasi siap: 12 menit.";
  }

  const minutes = 18 + Math.ceil(getDistance() * 4);
  return `Estimasi sampai: ${minutes} menit.`;
}

function updateMapsLink() {
  if (!mapsLink) {
    return;
  }

  const destination = addressInput && addressInput.value.trim() ? addressInput.value.trim() : "";
  const encodedShop = encodeURIComponent(shopQuery);
  const encodedDestination = encodeURIComponent(destination);

  if (destination) {
    mapsLink.href = `https://www.google.com/maps/dir/?api=1&origin=${encodedShop}&destination=${encodedDestination}&travelmode=driving`;
  } else {
    mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodedShop}`;
  }
}

function updatePaymentView() {
  if (!qrisBox) {
    return;
  }

  qrisBox.classList.toggle("is-visible", getPaymentMethod() === "QRIS");
}

function updateCart() {
  if (!cartList) {
    return;
  }

  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = '<li class="empty-cart">Belum ada menu dipilih.</li>';
  } else {
    cart.forEach((item) => {
      const listItem = document.createElement("li");
      listItem.className = "cart-item";
      listItem.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <span>${item.priceLabel || formatRupiah(item.price)} x ${item.quantity}</span>
        </div>
        <div class="qty-controls" aria-label="Jumlah ${item.name}">
          <button type="button" data-action="decrease" data-name="${item.name}" aria-label="Kurangi ${item.name}">-</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-action="increase" data-name="${item.name}" aria-label="Tambah ${item.name}">+</button>
        </div>
      `;
      cartList.appendChild(listItem);
    });
  }

  const subtotal = calculateSubtotal();
  const deliveryFee = calculateDeliveryFee();

  subtotalText.textContent = formatRupiah(subtotal);
  deliveryText.textContent = formatRupiah(deliveryFee);
  totalText.textContent = formatRupiah(subtotal + deliveryFee);
  estimateText.textContent = calculateEstimate();
}

function addToCart(name, price, priceLabel = "") {
  const existingItem = cart.find((item) => item.name === name);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, priceLabel, quantity: 1 });
  }

  saveCart();
}

function changeQuantity(name, action) {
  const item = cart.find((cartItem) => cartItem.name === name);

  if (!item) {
    return;
  }

  if (action === "increase") {
    item.quantity += 1;
  }

  if (action === "decrease") {
    item.quantity -= 1;
  }

  if (item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.name !== name);
  }

  saveCart();
  updateCart();
}

function updateDeliveryField() {
  if (!deliveryField) {
    return;
  }

  const isDelivery = getDeliveryMethod() === "delivery";
  deliveryField.classList.toggle("is-visible", isDelivery);
  updateMapsLink();
  updateCart();
}

function filterMenu(category) {
  tabButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.filter === category);
  });

  menuCards.forEach((card) => {
    card.classList.toggle("is-hidden", card.dataset.category !== category);
  });
}

addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    addToCart(button.dataset.name, Number(button.dataset.price), button.dataset.priceLabel || "");
    window.location.href = "order.html";
  });
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterMenu(button.dataset.filter);
  });
});

if (cartList) {
  cartList.addEventListener("click", (event) => {
    const button = event.target.closest("button");

    if (!button) {
      return;
    }

    changeQuantity(button.dataset.name, button.dataset.action);
  });
}

deliveryMethodInputs.forEach((input) => {
  input.addEventListener("change", updateDeliveryField);
});

paymentMethodInputs.forEach((input) => {
  input.addEventListener("change", updatePaymentView);
});

if (distanceInput) {
  distanceInput.addEventListener("input", updateCart);
}

if (addressInput) {
  addressInput.addEventListener("input", updateMapsLink);
}

if (clearCartButton) {
  clearCartButton.addEventListener("click", () => {
    cart = [];
    saveCart();
    orderMessage.textContent = "Keranjang dikosongkan.";
    updateCart();
  });
}

if (orderForm) {
  orderForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const customerName = document.querySelector("#customerName").value.trim();
    const paymentMethod = getPaymentMethod();

    if (cart.length === 0) {
      orderMessage.textContent = "Pilih minimal satu menu sebelum membuat pesanan.";
      return;
    }

    const methodText = getDeliveryMethod() === "pickup" ? "ambil di tempat" : `diantar sejauh ${getDistance()} km`;
    orderMessage.textContent = `Pesanan ${customerName} berhasil dibuat untuk ${methodText}. Pembayaran: ${paymentMethod}. Total ${totalText.textContent}.`;
  });
}

if (tabButtons.length > 0) {
  filterMenu("coffee");
}

updateDeliveryField();
updatePaymentView();
updateCart();
