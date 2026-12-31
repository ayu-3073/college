const products = [
  {
    id: 1,
    name: 'Focus Wireless Headphones',
    category: 'Electronics',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=800&q=80',
    description: 'Comfortable over-ear headphones with rich sound and all-day battery life.'
  },
  {
    id: 2,
    name: 'Classic Cotton Tee',
    category: 'Fashion',
    price: 699,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    description: 'A soft, reliable cotton tee with a relaxed fit for every day.'
  },
  {
    id: 3,
    name: 'Stoneware Coffee Mug',
    category: 'Home',
    price: 499,
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
    description: 'A handcrafted-style mug that makes the morning ritual better.'
  },
  {
    id: 4,
    name: 'Leather Bag',
    category: 'Accessories',
    price: 799,
    image: 'https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=800&q=80',
    description: 'A roomy everyday tote for groceries, books and everything between.'
  },
  {
    id: 5,
    name: 'Glow Desk Lamp',
    category: 'Home',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    description: 'Warm, adjustable light for focused work and cozy evenings.'
  },
  {
    id: 6,
    name: 'Pocket Power Bank',
    category: 'Electronics',
    price: 1199,
    image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
    description: 'Compact power for your phone when the day runs long.'
  },
  {
    id: 7,
    name: 'Minimal Steel Watch',
    category: 'Accessories',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80',
    description: 'A clean, classic timepiece with a comfortable metal strap.'
  },
  {
    id: 8,
    name: 'Linen Throw Cushion',
    category: 'Home',
    price: 899,
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80',
    description: 'A textured cushion cover to add softness to your favorite corner.'
  }
];

const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

const safeRead = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

let cart = safeRead('shopease-cart', []).filter(
  (item) => products.some((product) => product.id === Number(item.id)) && Number(item.quantity) > 0
);

function productCard(product) {
  return `
    <article class="product-card">
      <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <button class="details-button" type="button" data-details="${product.id}">View Details</button>
        <div class="product-bottom">
          <span class="product-price">${money(product.price)}</span>
          <button class="add-to-cart" type="button" data-add="${product.id}">Add to bag</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts(list = products) {
  const allList = document.querySelector('[data-product-list="all"]');
  const featuredList = document.querySelector('[data-product-list="featured"]');

  if (allList) {
    allList.innerHTML = list.map(productCard).join('');
    const count = document.querySelector('.results-count');
    if (count) count.textContent = `${list.length} product${list.length === 1 ? '' : 's'} found`;
    const empty = document.querySelector('.no-results');
    if (empty) empty.hidden = list.length !== 0;
  }

  if (featuredList) {
    featuredList.innerHTML = products.slice(0, 4).map(productCard).join('');
  }
}

function updateCart() {
  const count = cart.reduce((sum, item) => sum + Number(item.quantity), 0);
  const total = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

  document.querySelectorAll('.cart-count').forEach((el) => {
    el.textContent = count;
  });
  document.querySelectorAll('.cart-total').forEach((el) => {
    el.textContent = money(total);
  });

  document.querySelectorAll('.cart-items').forEach((container) => {
    container.innerHTML = cart.length
      ? cart
          .map(
            (item) => `
              <div class="cart-item">
                <img src="${item.image}" alt="">
                <div class="cart-item-copy">
                  <h3>${item.name}</h3>
                  <p>${money(item.price)} each</p>
                  <div class="quantity-control" aria-label="Quantity for ${item.name}">
                    <button type="button" data-quantity="-1" data-id="${item.id}" aria-label="Decrease ${item.name} quantity">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" data-quantity="1" data-id="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
                  </div>
                </div>
                <button class="remove-item" type="button" data-remove="${item.id}">Remove</button>
              </div>
            `
          )
          .join('')
      : '<p class="empty-cart">Your bag is waiting for its first find.</p>';
  });

  try {
    localStorage.setItem('shopease-cart', JSON.stringify(cart));
  } catch {
    showToast('Cart could not be saved in this browser.');
  }
}

function addToCart(id) {
  const product = products.find((item) => item.id === id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  showToast(`${product.name} added to your bag`);
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCart();
}

function changeQuantity(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  updateCart();
}

function showToast(message) {
  const toast = document.querySelector('.toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function openDetails(id) {
  const product = products.find((item) => item.id === id);
  const modal = document.querySelector('.product-modal');
  if (!product || !modal) return;

  modal.querySelector('.modal-content').innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <div class="modal-copy">
      <span class="product-category">${product.category}</span>
      <h2>${product.name}</h2>
      <strong>${money(product.price)}</strong>
      <p>${product.description}</p>
      <button class="button button-primary" type="button" data-add="${product.id}">Add to bag</button>
    </div>
  `;
  modal.showModal();
}

function filterProducts() {
  const term = document.querySelector('#search-input')?.value.trim().toLocaleLowerCase() || '';
  const active = document.querySelector('.filter.active')?.dataset.category || 'All';

  renderProducts(
    products.filter(
      (product) =>
        (active === 'All' || product.category === active) &&
        `${product.name} ${product.category} ${product.description}`.toLocaleLowerCase().includes(term)
    )
  );
}

function setFieldError(input, message) {
  const error = input.parentElement.querySelector('.field-error');
  if (error) error.textContent = message;
  input.classList.toggle('invalid', Boolean(message));
  input.setAttribute('aria-invalid', String(Boolean(message)));
}

function validateContactForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  let valid = true;
  let firstInvalid;

  form.querySelectorAll('[name]').forEach((input) => {
    const value = input.value.trim();
    let error = '';

    if (!value) {
      error = 'This field is required.';
    } else if (input.name === 'name' && value.length < 2) {
      error = 'Name must be at least 2 characters.';
    } else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      error = 'Enter a valid email address.';
    } else if (input.type === 'tel' && !/^[+()\d.\s-]{7,20}$/.test(value)) {
      error = 'Enter a valid phone number (7–20 characters).';
    }

    setFieldError(input, error);
    if (error) {
      valid = false;
      firstInvalid ||= input;
    }
  });

  const success = form.querySelector('.form-success');
  if (!valid) {
    success.hidden = true;
    firstInvalid?.focus();
    return;
  }

  form.reset();
  form.querySelectorAll('[name]').forEach((input) => setFieldError(input, ''));
  success.hidden = false;
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.year').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  try {
    if (localStorage.getItem('shopease-theme') === 'dark') {
      document.body.classList.add('dark');
    }
  } catch {
    /* Keep the default light theme when storage is unavailable. */
  }

  renderProducts();
  updateCart();

  const categoryFromUrl = new URLSearchParams(location.search).get('category');
  if (categoryFromUrl) {
    const button = [...document.querySelectorAll('.filter')].find(
      (item) => item.dataset.category.toLowerCase() === categoryFromUrl.toLowerCase()
    );
    if (button) {
      document.querySelector('.filter.active')?.classList.remove('active');
      button.classList.add('active');
      filterProducts();
    }
  }

  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    const details = event.target.closest('[data-details]');
    const remove = event.target.closest('[data-remove]');
    const quantity = event.target.closest('[data-quantity]');

    if (add) addToCart(Number(add.dataset.add));
    if (details) openDetails(Number(details.dataset.details));
    if (remove) removeFromCart(Number(remove.dataset.remove));
    if (quantity) changeQuantity(Number(quantity.dataset.id), Number(quantity.dataset.quantity));
  });

  const drawer = document.querySelector('.cart-drawer');
  const overlay = document.querySelector('.overlay');

  function closeCart() {
    drawer?.classList.remove('open');
    drawer?.setAttribute('aria-hidden', 'true');
    overlay?.classList.remove('show');
  }

  document.querySelector('.cart-button')?.addEventListener('click', () => {
    drawer?.classList.add('open');
    drawer?.setAttribute('aria-hidden', 'false');
    overlay?.classList.add('show');
    document.querySelector('.close-cart')?.focus();
  });

  document.querySelector('.close-cart')?.addEventListener('click', closeCart);
  overlay?.addEventListener('click', closeCart);

  document.querySelector('.close-modal')?.addEventListener('click', () => {
    document.querySelector('.product-modal')?.close();
  });

  document.querySelector('.product-modal')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeCart();
  });

  document.querySelector('.theme-toggle')?.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    try {
      localStorage.setItem('shopease-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    } catch {
      showToast('Theme preference could not be saved in this browser.');
    }
  });

  document.querySelector('.menu-toggle')?.addEventListener('click', (event) => {
    const nav = document.querySelector('.main-nav');
    const expanded = nav.classList.toggle('open');
    event.currentTarget.setAttribute('aria-expanded', String(expanded));
    event.currentTarget.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
  });

  document.querySelectorAll('.main-nav a').forEach((link) => {
    link.addEventListener('click', () => {
      document.querySelector('.main-nav')?.classList.remove('open');
      document.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelector('#search-input')?.addEventListener('input', filterProducts);

  document.querySelectorAll('.filter').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelector('.filter.active')?.classList.remove('active');
      button.classList.add('active');
      filterProducts();
    });
  });

  const contactForm = document.querySelector('#contact-form');
  contactForm?.addEventListener('submit', validateContactForm);
  contactForm?.addEventListener('reset', (event) => {
    const form = event.currentTarget;
    setTimeout(() => {
      form.querySelectorAll('[name]').forEach((input) => setFieldError(input, ''));
      form.querySelector('.form-success').hidden = true;
    }, 0);
  });

  document.querySelectorAll('#contact-form [name]').forEach((input) => {
    input.addEventListener('input', () => setFieldError(input, ''));
  });

  document.querySelector('.checkout-button')?.addEventListener('click', () => {
    showToast('Checkout is a demo feature for this lab project.');
  });
});