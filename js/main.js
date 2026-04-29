/* ============================================================
   SALONI FASHION HUB — Shared JavaScript
   ============================================================ */

/* ─── Navbar ─────────────────────────────────────────────── */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ─── Mobile Menu ────────────────────────────────────────── */
function initMobileMenu() {
  const hamburger = document.querySelector('.nav-hamburger');
  const menu = document.querySelector('.mobile-menu');
  const overlay = document.querySelector('.overlay');
  const closeBtn = document.querySelector('.mobile-close');
  if (!hamburger || !menu) return;

  const open = () => {
    menu.classList.add('open');
    overlay && overlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  };
  const close = () => {
    menu.classList.remove('open');
    overlay && overlay.classList.remove('show');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', open);
  closeBtn && closeBtn.addEventListener('click', close);
  overlay && overlay.addEventListener('click', close);
}

/* ─── Scroll Reveal ──────────────────────────────────────── */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ─── Count-up Animation ─────────────────────────────────── */
function animateCount(el, target, suffix = '') {
  const duration = 1800;
  const start = performance.now();
  const update = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(eased * target);
    el.textContent = val.toLocaleString('en-IN') + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function initCountUp() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        animateCount(el, target, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ─── Funds Bar Animation ────────────────────────────────── */
function initFundsBars() {
  const bars = document.querySelectorAll('.funds-bar-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.width = bar.dataset.width + '%';
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });

  bars.forEach(bar => observer.observe(bar));
}

/* ─── Cart State ─────────────────────────────────────────── */
const cart = {
  items: JSON.parse(localStorage.getItem('sfh_cart') || '[]'),

  save() {
    localStorage.setItem('sfh_cart', JSON.stringify(this.items));
    this.updateUI();
  },

  add(product) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      this.items.push({ ...product, qty: 1 });
    }
    this.save();
    showToast('Added to Cart', `${product.name} added successfully`, 'check-circle');
  },

  remove(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.save();
  },

  updateQty(id, delta) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.remove(id);
    else this.save();
  },

  total() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  count() {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
  },

  updateUI() {
    const count = this.count();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.classList.toggle('has-items', count > 0);
    });
    renderCartItems();
  }
};

function renderCartItems() {
  const container = document.querySelector('.cart-items');
  if (!container) return;

  if (cart.items.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <svg class="cart-empty-icon" xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
        </svg>
        <p>Your cart is empty</p>
      </div>`;
    updateCartSubtotal();
    return;
  }

  container.innerHTML = cart.items.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img">
        <div class="img-placeholder" style="background: linear-gradient(135deg, #1B3A6B, #2a4a80);"></div>
      </div>
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
        <div class="cart-qty">
          <button onclick="cart.updateQty('${item.id}', -1)" aria-label="Decrease">−</button>
          <span>${item.qty}</span>
          <button onclick="cart.updateQty('${item.id}', 1)" aria-label="Increase">+</button>
        </div>
      </div>
      <button class="cart-remove" onclick="cart.remove('${item.id}')" aria-label="Remove">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    </div>
  `).join('');

  updateCartSubtotal();
}

function updateCartSubtotal() {
  const el = document.querySelector('.cart-subtotal-amount');
  if (el) el.textContent = '₹' + cart.total().toLocaleString('en-IN');
}

/* ─── Cart Sidebar ───────────────────────────────────────── */
function initCartSidebar() {
  const sidebar = document.querySelector('.cart-sidebar');
  const overlay = document.querySelector('.cart-overlay');
  if (!sidebar) return;

  document.querySelectorAll('[data-open-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      sidebar.classList.add('open');
      overlay && overlay.classList.add('show');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeCart = () => {
    sidebar.classList.remove('open');
    overlay && overlay.classList.remove('show');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-close-cart]').forEach(btn => {
    btn.addEventListener('click', closeCart);
  });
  overlay && overlay.addEventListener('click', closeCart);

  cart.updateUI();
}

/* ─── Add to Cart Buttons ────────────────────────────────── */
function initAddToCart() {
  document.querySelectorAll('[data-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      const data = JSON.parse(btn.dataset.product);
      cart.add(data);
    });
  });
}

/* ─── Wishlist ───────────────────────────────────────────── */
let wishlist = JSON.parse(localStorage.getItem('sfh_wishlist') || '[]');

function toggleWishlist(id, btn) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) {
    wishlist.push(id);
    btn.classList.add('wishlisted');
    showToast('Saved', 'Added to your wishlist', 'heart');
  } else {
    wishlist.splice(idx, 1);
    btn.classList.remove('wishlisted');
  }
  localStorage.setItem('sfh_wishlist', JSON.stringify(wishlist));
}

/* ─── Checkout Modal ─────────────────────────────────────── */
function initCheckout() {
  const modal = document.querySelector('#checkout-modal');
  const form = document.querySelector('#checkout-form');
  const checkoutBtn = document.querySelector('[data-checkout]');
  if (!modal) return;

  checkoutBtn && checkoutBtn.addEventListener('click', () => {
    if (cart.items.length === 0) {
      showToast('Cart Empty', 'Add items to your cart first', 'alert-circle');
      return;
    }
    populateOrderSummary();
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    });
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  });

  form && form.addEventListener('submit', (e) => {
    e.preventDefault();
    modal.classList.remove('show');
    document.body.style.overflow = '';
    cart.items = [];
    cart.save();
    showToast('Order Placed!', 'We\'ll confirm via WhatsApp soon', 'check-circle', 4000);
    document.querySelector('.cart-sidebar')?.classList.remove('open');
  });
}

function populateOrderSummary() {
  const el = document.querySelector('#order-lines');
  if (!el) return;
  el.innerHTML = cart.items.map(i =>
    `<div class="order-line"><span>${i.name} ×${i.qty}</span><span>₹${(i.price * i.qty).toLocaleString('en-IN')}</span></div>`
  ).join('');
  const total = document.querySelector('#order-total-amount');
  if (total) total.textContent = '₹' + cart.total().toLocaleString('en-IN');
}

/* ─── Toast ──────────────────────────────────────────────── */
let toastTimer;
function showToast(title, text, icon = 'info', duration = 3000) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  const icons = {
    'check-circle': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    'heart': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    'alert-circle': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    'info': '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  toast.innerHTML = `
    <span class="toast-icon">${icons[icon] || icons.info}</span>
    <div><div class="toast-title">${title}</div><div class="toast-text">${text}</div></div>
  `;

  clearTimeout(toastTimer);
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ─── Filter Tabs ────────────────────────────────────────── */
function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  const products = document.querySelectorAll('[data-category]');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      products.forEach(product => {
        const cat = product.dataset.category;
        const show = filter === 'all' || cat === filter;
        product.style.display = show ? '' : 'none';
        if (show) {
          product.style.animation = 'fadeIn 0.3s ease';
        }
      });
    });
  });
}

/* ─── State Filter (Store Locator) ──────────────────────── */
function initStateFilter() {
  const tabs = document.querySelectorAll('.state-tab');
  const stores = document.querySelectorAll('[data-state]');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.state;
      stores.forEach(store => {
        const state = store.dataset.state;
        store.style.display = (filter === 'all' || state === filter) ? '' : 'none';
      });
    });
  });
}

/* ─── Smooth Anchor Scroll ───────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ─── Form Submissions ───────────────────────────────────── */
function initForms() {
  document.querySelectorAll('[data-form]').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const type = form.dataset.form;
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      
      if (submitBtn) {
        submitBtn.innerHTML = 'Sending...';
        submitBtn.disabled = true;
      }

      // Collect form data
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      data.formType = type;
      data.submittedAt = new Date().toISOString();

      try {
        // TODO: Replace with actual Make.com Webhook URL when ready
        // const MAKE_WEBHOOK_URL = 'YOUR_MAKE_COM_WEBHOOK_URL';
        // await fetch(MAKE_WEBHOOK_URL, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(data)
        // });

        // Simulate network request
        await new Promise(r => setTimeout(r, 800));

        const messages = {
          'franchise': { title: 'Enquiry Received', text: 'We\'ll reach out within 24 hours.' },
          'investor': { title: 'Message Sent', text: 'Our team will schedule a call shortly.' },
          'contact': { title: 'Thanks!', text: 'We\'ll respond within 1 business day.' }
        };
        const msg = messages[type] || { title: 'Submitted', text: 'Thanks for reaching out.' };
        showToast(msg.title, msg.text, 'check-circle', 4000);
        form.reset();
      } catch (error) {
        console.error('Submission error:', error);
        showToast('Error', 'Something went wrong. Please try again.', 'alert-circle', 4000);
      } finally {
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      }
    });
  });
}

/* ─── Active Nav Link ────────────────────────────────────── */
function setActiveNavLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === path || (path === 'index.html' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ─── Page Load Animation ────────────────────────────────── */
function initPageLoad() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  window.addEventListener('load', () => {
    document.body.style.opacity = '1';
  });
}

/* ─── Init All ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initPageLoad();
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initCountUp();
  initFundsBars();
  initCartSidebar();
  initAddToCart();
  initCheckout();
  initFilterTabs();
  initStateFilter();
  initSmoothScroll();
  initForms();
  setActiveNavLink();
});

/* ─── Keyframe for fade-in ───────────────────────────────── */
const style = document.createElement('style');
style.textContent = '@keyframes fadeIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }';
document.head.appendChild(style);
