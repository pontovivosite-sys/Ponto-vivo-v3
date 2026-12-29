// ============================================================
// Varandinha Nordestina — Gerenciamento de Estado (localStorage)
// ============================================================

const STORAGE_KEYS = {
  CART: 'vn_cart_v1',
  FAVORITES: 'vn_favorites_v1',
  CUSTOMER: 'vn_customer_v1',
  ORDERS: 'vn_orders_v1',
  RECENT_SEARCHES: 'vn_recent_searches_v1',
  FULFILLMENT: 'vn_fulfillment_v1'
};

const Store = {
  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },

  _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  },

  // -------------------- CARRINHO --------------------
  getCart() {
    return this._read(STORAGE_KEYS.CART, []);
  },

  saveCart(cart) {
    this._write(STORAGE_KEYS.CART, cart);
  },

  addToCart(itemPayload) {
    const cart = this.getCart();
    const signature = this._buildSignature(itemPayload);
    const existing = cart.find((c) => c.signature === signature);
    if (existing) {
      existing.quantity += itemPayload.quantity;
    } else {
      cart.push({
        uid: 'ci_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        signature,
        ...itemPayload
      });
    }
    this.saveCart(cart);
    return cart;
  },

  updateCartQty(uid, delta) {
    let cart = this.getCart();
    const item = cart.find((c) => c.uid === uid);
    if (!item) return cart;
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter((c) => c.uid !== uid);
    }
    this.saveCart(cart);
    return cart;
  },

  removeFromCart(uid) {
    const cart = this.getCart().filter((c) => c.uid !== uid);
    this.saveCart(cart);
    return cart;
  },

  clearCart() {
    this.saveCart([]);
  },

  getCartTotals(fulfillmentMode) {
    const cart = this.getCart();
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const mode = fulfillmentMode || this.getFulfillmentMode();
    const deliveryFee = count > 0 && mode === 'delivery' ? STORE_CONFIG.deliveryFee : 0;
    const total = subtotal + deliveryFee;
    return { count, subtotal, deliveryFee, total };
  },

  _buildSignature(payload) {
    return JSON.stringify({
      id: payload.productId,
      opts: payload.selectedOptions || [],
      notes: (payload.notes || '').trim().toLowerCase()
    });
  },

  // -------------------- FAVORITOS --------------------
  getFavorites() {
    return this._read(STORAGE_KEYS.FAVORITES, []);
  },

  isFavorite(productId) {
    return this.getFavorites().includes(productId);
  },

  toggleFavorite(productId) {
    const favs = this.getFavorites();
    const idx = favs.indexOf(productId);
    let added = false;
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(productId);
      added = true;
    }
    this._write(STORAGE_KEYS.FAVORITES, favs);
    return { favs, added };
  },

  // -------------------- MODO ENTREGA / RETIRADA --------------------
  getFulfillmentMode() {
    return this._read(STORAGE_KEYS.FULFILLMENT, 'delivery');
  },

  setFulfillmentMode(mode) {
    this._write(STORAGE_KEYS.FULFILLMENT, mode);
  },

  // -------------------- DADOS DO CLIENTE --------------------
  getCustomer() {
    return this._read(STORAGE_KEYS.CUSTOMER, {
      name: '',
      phone: '',
      street: '',
      reference: '',
      payment: 'pix',
      changeFor: ''
    });
  },

  saveCustomer(customer) {
    const merged = { ...this.getCustomer(), ...customer };
    this._write(STORAGE_KEYS.CUSTOMER, merged);
    return merged;
  },

  // -------------------- HISTÓRICO DE PEDIDOS --------------------
  getOrders() {
    return this._read(STORAGE_KEYS.ORDERS, []);
  },

  saveOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    this._write(STORAGE_KEYS.ORDERS, orders.slice(0, 20));
    return orders;
  },

  // -------------------- BUSCAS RECENTES --------------------
  getRecentSearches() {
    return this._read(STORAGE_KEYS.RECENT_SEARCHES, RECENT_SEARCH_DEFAULTS);
  },

  addRecentSearch(term) {
    const clean = term.trim();
    if (!clean || clean.length < 2) return;
    let list = this.getRecentSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase());
    list.unshift(clean);
    this._write(STORAGE_KEYS.RECENT_SEARCHES, list.slice(0, 8));
  },

  removeRecentSearch(term) {
    const list = this.getRecentSearches().filter((t) => t !== term);
    this._write(STORAGE_KEYS.RECENT_SEARCHES, list);
  },

  clearRecentSearches() {
    this._write(STORAGE_KEYS.RECENT_SEARCHES, []);
  }
};

// Formatador de moeda BRL
function formatBRL(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}
