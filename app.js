const menuItems = [
  {
    id: 'andhra-veg-thali',
    name: 'Andhra Veg Thali',
    description: 'Pappu, seasonal curry, sambar, rasam, rice, pickle and a little something sweet.',
    price: 600,
    category: 'Thali',
    tag: 'House favourite',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'andhra-chicken-thali',
    name: 'Andhra Chicken Thali',
    description: 'Homestyle chicken curry with rice, pappu, sambar, rasam, pickle and dessert.',
    price: 399,
    category: 'Thali',
    tag: 'Spice level: bold',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'gutti-vankaya-thali',
    name: 'Gutti Vankaya Thali',
    description: 'Baby eggplant in a rich peanut-sesame masala, served with a complete meal.',
    price: 329,
    category: 'Thali',
    tag: 'Vegetarian',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'vijayawada-chicken-biryani',
    name: 'Vijayawada Chicken Biryani',
    description: 'Fragrant dum-cooked basmati, Andhra masala, tender chicken and cooling raita.',
    price: 329,
    category: 'Biryani',
    tag: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'gongura-chicken-biryani',
    name: 'Gongura Chicken Biryani',
    description: 'Juicy chicken and aromatic rice with the signature tang of gongura leaves.',
    price: 359,
    category: 'Biryani',
    tag: 'Telugu special',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'vegetable-dum-biryani',
    name: 'Vegetable Dum Biryani',
    description: 'Basmati layered with seasonal vegetables, warming spices, fried onions and raita.',
    price: 279,
    category: 'Biryani',
    tag: 'Vegetarian',
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=85'
  }
];

const menuGrid = document.querySelector('#menu-grid');
const menuStatus = document.querySelector('#menu-status');
const cartBadge = document.querySelector('#cart-badge');
const drawerShell = document.querySelector('#drawer-shell');
const cartLines = document.querySelector('#cart-lines');
const cartBottom = document.querySelector('#cart-bottom');
const confirmation = document.querySelector('#confirmation');
const toast = document.querySelector('#toast');

const cart = new Map();
let activeFilter = 'All';
let toastTimer;

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1800);
}

function renderMenu() {
  const visible = activeFilter === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === activeFilter);

  menuGrid.innerHTML = visible.map(item => `
    <article class="dish-card">
      <div class="dish-image">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
        <span class="dish-tag">${escapeHtml(item.tag)}</span>
      </div>
      <div class="dish-info">
        <p class="dish-category">${escapeHtml(item.category)}</p>
        <div class="dish-title-row">
          <h3>${escapeHtml(item.name)}</h3>
          <span class="dish-price">${formatPrice(item.price)}</span>
        </div>
        <p class="dish-description">${escapeHtml(item.description)}</p>
        <button class="add-button" type="button" data-add="${escapeHtml(item.id)}"><span aria-hidden="true">+</span> Add to cart</button>
      </div>
    </article>
  `).join('');
  menuStatus.textContent = visible.length ? '' : 'No dishes found in this category.';
}

function getCartItems() {
  return Array.from(cart, ([id, quantity]) => ({
    item: menuItems.find(menuItem => menuItem.id === id),
    quantity
  })).filter(line => line.item);
}

function getSubtotal() {
  return getCartItems().reduce((sum, line) => sum + line.item.price * line.quantity, 0);
}

function updateCartBadge() {
  const count = Array.from(cart.values()).reduce((sum, quantity) => sum + quantity, 0);
  cartBadge.textContent = String(count);
  document.querySelector('#cart-trigger').setAttribute(
    'aria-label',
    `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`
  );
}

function renderCart() {
  const lines = getCartItems();
  confirmation.hidden = true;

  if (!lines.length) {
    cartLines.innerHTML = '<p class="cart-empty">Your cart is waiting for something delicious.<br>Go on, pick a favourite.</p>';
    cartBottom.innerHTML = '';
    return;
  }

  cartLines.innerHTML = lines.map(({ item, quantity }) => `
    <div class="cart-line">
      <div>
        <h3>${escapeHtml(item.name)}</h3>
        <p>${formatPrice(item.price)} each</p>
        <div class="quantity-control" aria-label="${escapeHtml(item.name)} quantity">
          <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="-1" aria-label="Remove one ${escapeHtml(item.name)}">−</button>
          <span>${quantity}</span>
          <button type="button" data-quantity="${escapeHtml(item.id)}" data-change="1" aria-label="Add one ${escapeHtml(item.name)}">+</button>
        </div>
      </div>
      <span class="line-total">${formatPrice(item.price * quantity)}</span>
    </div>
  `).join('');

  cartBottom.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(getSubtotal())}</strong></div>
    <form class="checkout-form" id="checkout-form">
      <h3>Where should we send the good stuff?</h3>
      <div class="form-row">
        <div class="form-field"><label for="customer-name">Your name</label><input id="customer-name" name="name" autocomplete="name" minlength="2" maxlength="100" required></div>
        <div class="form-field"><label for="phone">Phone number</label><input id="phone" name="phone" type="tel" autocomplete="tel" minlength="10" maxlength="15" pattern="[0-9]{10,15}" title="Enter 10 to 15 digits without spaces." placeholder="10-digit number" required></div>
      </div>
      <div class="form-field">
        <label for="fulfillment">Order type</label>
        <select id="fulfillment" name="fulfillment"><option value="delivery">Delivery · ₹40</option><option value="pickup">Pickup · no delivery fee</option></select>
      </div>
      <div class="form-field" id="address-field"><label for="address">Delivery address</label><textarea id="address" name="address" autocomplete="street-address" minlength="8" maxlength="300" required placeholder="House / street, area, city"></textarea></div>
      <div class="summary-row total"><span>Total</span><strong id="checkout-total">${formatPrice(getSubtotal() + 40)}</strong></div>
      <p class="checkout-error" id="checkout-error" role="alert"></p>
      <button class="submit-order" id="submit-order" type="submit">Place my order · ${formatPrice(getSubtotal() + 40)}</button>
      <p class="checkout-note">Demo checkout only. No payment is processed and no order is sent.</p>
    </form>
  `;
}

function openCart() {
  renderCart();
  drawerShell.hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('#close-drawer').focus();
}

function closeCart() {
  drawerShell.hidden = true;
  document.body.style.overflow = '';
  document.querySelector('#cart-trigger').focus();
}

function changeQuantity(id, amount) {
  const next = (cart.get(id) || 0) + amount;
  if (next <= 0) cart.delete(id);
  else cart.set(id, Math.min(next, 10));
  updateCartBadge();
  renderCart();
}

function placeOrder(event) {
  event.preventDefault();
  const form = event.target;
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const fulfillment = data.get('fulfillment');
  const deliveryFee = fulfillment === 'delivery' ? 40 : 0;
  const total = getSubtotal() + deliveryFee;
  const orderNumber = `VK-${Date.now().toString(36).slice(-6).toUpperCase()}`;

  cart.clear();
  updateCartBadge();
  cartLines.innerHTML = '';
  cartBottom.innerHTML = '';
  confirmation.innerHTML = `
    <div class="confirmation-mark" aria-hidden="true">✓</div>
    <h3>Thanks, ${escapeHtml(data.get('name'))}!</h3>
    <p>Your checkout summary is ready.<br>Order <span class="confirmation-code">#${orderNumber}</span></p>
    <p>Total: <strong>${formatPrice(total)}</strong><br>This demo does not send orders to a restaurant or collect payment.</p>
    <button class="submit-order" id="continue-shopping" type="button">Continue browsing</button>
  `;
  confirmation.hidden = false;
  confirmation.querySelector('#continue-shopping').addEventListener('click', closeCart);
}

menuGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;

  const id = button.dataset.add;
  const quantity = cart.get(id) || 0;
  if (quantity >= 10) {
    showToast('Maximum 10 of each dish per order.');
    return;
  }
  cart.set(id, quantity + 1);
  updateCartBadge();
  showToast('Added to your cart!');
});

cartLines.addEventListener('click', event => {
  const button = event.target.closest('[data-quantity]');
  if (button) changeQuantity(button.dataset.quantity, Number(button.dataset.change));
});

cartBottom.addEventListener('change', event => {
  if (event.target.id !== 'fulfillment') return;

  const delivery = event.target.value === 'delivery';
  const address = document.querySelector('#address');
  document.querySelector('#address-field').hidden = !delivery;
  address.required = delivery;
  const total = getSubtotal() + (delivery ? 40 : 0);
  document.querySelector('#checkout-total').textContent = formatPrice(total);
  document.querySelector('#submit-order').textContent = `Place my order · ${formatPrice(total)}`;
});

cartBottom.addEventListener('submit', event => {
  if (event.target.id === 'checkout-form') placeOrder(event);
});

document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(filter => filter.classList.toggle('active', filter === button));
    renderMenu();
  });
});

document.querySelector('#cart-trigger').addEventListener('click', openCart);
document.querySelector('#close-drawer').addEventListener('click', closeCart);
document.querySelector('#drawer-backdrop').addEventListener('click', closeCart);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !drawerShell.hidden) closeCart();
});

renderMenu();
