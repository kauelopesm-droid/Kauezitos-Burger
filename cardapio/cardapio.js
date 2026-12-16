const STORAGE_KEY = 'kauezitos_sacola';
const WHATSAPP_NUMBER = '5518996363422';

const pedirButtons = document.querySelectorAll('.pedir-btn');
const optionModal = document.getElementById('option-modal');
const optionTitleEl = document.getElementById('option-modal-title');
const optionChoicesEl = document.getElementById('option-choices');
const closeOptionBtn = document.getElementById('close-option-btn');
const cancelOptionBtn = document.getElementById('cancel-option-btn');
const confirmOptionBtn = document.getElementById('confirm-option-btn');

let pendingDrink = null;

function openDrinkOptionModal(name, price, optionsString) {
  const options = optionsString.split('|').map((opt) => opt.trim()).filter(Boolean);
  if (!options.length) {
    addProductToBag(name, price);
    if (typeof renderBag === 'function') renderBag();
    return;
  }

  pendingDrink = { name, price: Number(price) };
  optionTitleEl.textContent = `ESCOLHA: ${name.toUpperCase()}`;

  optionChoicesEl.innerHTML = options
    .map(
      (opt, index) => `
        <label style="display: flex; align-items: center; gap: 8px; padding: 8px 0; cursor: pointer;">
          <input type="radio" name="drink-option" value="${opt}" ${index === 0 ? 'checked' : ''}>
          <span>${opt}</span>
        </label>
      `
    )
    .join('');

  optionModal.setAttribute('aria-hidden', 'false');
  optionModal.classList.add('open');
}

function closeDrinkOptionModal() {
  pendingDrink = null;
  optionModal.setAttribute('aria-hidden', 'true');
  optionModal.classList.remove('open');
}

pedirButtons.forEach((btn) => {
  btn.addEventListener('click', (event) => {
    const options = btn.dataset.options;
    if (!options) return; // Mantém o comportamento normal dos demais itens

    event.stopImmediatePropagation();
    openDrinkOptionModal(btn.dataset.name, btn.dataset.price, options);
  }, true);
});

confirmOptionBtn?.addEventListener('click', () => {
  if (!pendingDrink) return;
  const selected = optionChoicesEl.querySelector('input[name="drink-option"]:checked');
  const chosenLabel = selected ? selected.value : '';
  const finalName = chosenLabel ? `${pendingDrink.name} - ${chosenLabel}` : pendingDrink.name;

  addProductToBag(finalName, pendingDrink.price);
  if (typeof renderBag === 'function') renderBag();
  closeDrinkOptionModal();
});

closeOptionBtn?.addEventListener('click', closeDrinkOptionModal);
cancelOptionBtn?.addEventListener('click', closeDrinkOptionModal);

optionModal?.addEventListener('click', (event) => {
  if (event.target === optionModal) closeDrinkOptionModal();
});
const verSacolaBtn = document.getElementById('ver-sacola-btn');
const bagCountEl = document.getElementById('bag-count');
const bagModal = document.getElementById('bag-modal');
const closeBagBtn = document.getElementById('close-bag-btn');
const bagListEl = document.getElementById('bag-list');
const bagTotalPriceEl = document.getElementById('bag-total-price');
const clearBagBtn = document.getElementById('clear-bag-btn');
const whatsappOrderBtn = document.getElementById('whatsapp-order-btn');
const bannerWhatsappBtn = document.getElementById('banner-whatsapp-btn');

const customerNameInput = document.getElementById('customer-name');
const customerAddressInput = document.getElementById('customer-address');
const paymentMethodSelect = document.getElementById('payment-method');
const orderNotesInput = document.getElementById('order-notes');

function formatBRL(value) {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getBag() {
    try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
    } catch {
    return [];
    }
}

function saveBag(bag) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    updateBagCount(bag);
}

function updateBagCount(bag = getBag()) {
    if (!bagCountEl) return;
    const totalItems = bag.reduce((sum, item) => sum + item.qty, 0);
    bagCountEl.textContent = totalItems;
}

function addProductToBag(name, price) {
    const bag = getBag();
    const numericPrice = Number(price);
    const existing = bag.find((item) => item.name === name);

    if (existing) {
    existing.qty += 1;
    } else {
    bag.push({ name, price: numericPrice, qty: 1 });
    }

    saveBag(bag);
    return bag;
}

function getCheckoutExtras(deliveryFee = 0) {
    return {
    customerName: customerNameInput?.value.trim() || '',
    address: customerAddressInput?.value.trim() || '',
    payment: paymentMethodSelect?.value || '',
    notes: orderNotesInput?.value.trim() || '',
    deliveryFee
    };
}

function buildWhatsAppMessage(bag, extras = {}) {
    const {
    customerName = '',
    address = '',
    payment = '',
    notes = '',
    deliveryFee = 0
    } = extras;

    let subtotal = 0;
    const itemLines = bag.map((item) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;
    return `- ${item.qty}x ${item.name} (${formatBRL(item.price)} un.) = ${formatBRL(lineTotal)}`;
    });

    const total = subtotal + Number(deliveryFee);

    const lines = [
    'Olá! Gostaria de fazer um pedido no *Kauezitos Burger*:',
    '',
    '*Produtos:*',
    ...itemLines,
    '',
    `Subtotal: ${formatBRL(subtotal)}`
    ];

    if (Number(deliveryFee) > 0) {
    lines.push(`Taxa de entrega: ${formatBRL(deliveryFee)}`);
    }

    lines.push(`*Valor total: ${formatBRL(total)}*`);

    if (customerName) lines.push(`Cliente: ${customerName}`);
    if (address) lines.push(`Endereço: ${address}`);
    if (payment) lines.push(`Pagamento: ${payment}`);
    if (notes) lines.push(`Observações: ${notes}`);

    return lines.join('\n');
}

function buildWhatsAppUrl(bag, extras = {}, phone = WHATSAPP_NUMBER) {
    const message = buildWhatsAppMessage(bag, extras);
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function sendBagToWhatsApp(extras = {}, phone = WHATSAPP_NUMBER) {
    const bag = getBag();
    if (bag.length === 0) return null;

    const url = buildWhatsAppUrl(bag, extras, phone);
    window.open(url, '_blank', 'noopener,noreferrer');
    return url;
}

function renderBag() {
    if (!bagListEl || !bagTotalPriceEl || !whatsappOrderBtn) return;

    const bag = getBag();
    bagListEl.innerHTML = '';

    if (bag.length === 0) {
    bagListEl.innerHTML = '<li class="bag-empty">Sua sacola está vazia.</li>';
    bagTotalPriceEl.textContent = formatBRL(0);
    const emptyUrl = `https://wa.me/${WHATSAPP_NUMBER}`;
    whatsappOrderBtn.href = emptyUrl;
    if (bannerWhatsappBtn) bannerWhatsappBtn.href = emptyUrl;
    return;
    }

    let total = 0;

    bag.forEach((item, index) => {
    const subtotal = item.price * item.qty;
    total += subtotal;

    const li = document.createElement('li');
    li.className = 'bag-item';
    li.innerHTML = `
        <div>
        <div class="bag-item-name">${item.name}</div>
        <div class="bag-item-meta">${item.qty}x ${formatBRL(item.price)}</div>
        </div>
        <div class="bag-item-right">
        <span class="price">${formatBRL(subtotal)}</span>
        <button type="button" class="bag-remove" data-index="${index}">Remover</button>
        </div>
    `;
    bagListEl.appendChild(li);
    });

    bagTotalPriceEl.textContent = formatBRL(total);
    const url = buildWhatsAppUrl(bag, getCheckoutExtras(0));
    whatsappOrderBtn.href = url;
    if (bannerWhatsappBtn) bannerWhatsappBtn.href = url;
}

function openModal() {
    if (!bagModal) return;
    renderBag();
    bagModal.classList.add('open');
    bagModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
    if (!bagModal) return;
    bagModal.classList.remove('open');
    bagModal.setAttribute('aria-hidden', 'true');
}

pedirButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = btn.dataset.price;
    addProductToBag(name, price);
    renderBag();
    });
});

bagListEl?.addEventListener('click', (event) => {
    if (!event.target.classList.contains('bag-remove')) return;
    const index = Number(event.target.dataset.index);
    const bag = getBag();
    bag.splice(index, 1);
    saveBag(bag);
    renderBag();
});

clearBagBtn?.addEventListener('click', () => {
    saveBag([]);
    renderBag();
});

[customerNameInput, customerAddressInput, paymentMethodSelect, orderNotesInput].forEach((el) => {
    el?.addEventListener('input', renderBag);
    el?.addEventListener('change', renderBag);
});

verSacolaBtn?.addEventListener('click', openModal);
closeBagBtn?.addEventListener('click', closeModal);

bagModal?.addEventListener('click', (event) => {
    if (event.target === bagModal) closeModal();
});

whatsappOrderBtn?.addEventListener('click', (event) => {
    const bag = getBag();
    if (bag.length === 0) return;
    event.preventDefault();
    sendBagToWhatsApp(getCheckoutExtras(0));
});

bannerWhatsappBtn?.addEventListener('click', (event) => {
    const bag = getBag();
    if (bag.length === 0) return;
    event.preventDefault();
    sendBagToWhatsApp(getCheckoutExtras(0));
});

updateBagCount();
renderBag();