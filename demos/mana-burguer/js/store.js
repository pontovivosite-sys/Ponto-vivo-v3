// ============================================================
// Burger Delivery Mobile — Gerenciamento de Estado, Disponibilidade & Sync
// ============================================================

const STORAGE_KEYS = {
  CART: "mb_delivo_cart_v1",
  FAVORITES: "mb_delivo_favorites_v1",
  CUSTOMER: "mb_delivo_customer_v1",
  ORDERS: "mb_delivo_orders_v1",
  RECENT_SEARCHES: "mb_delivo_recent_v1",
  FULFILLMENT: "mb_delivo_fulfillment_v1",
  UNAVAILABLE: "mb_delivo_unavailable_v1"
};

function getManaCloudConfig() {
  const cfg = window.MANA_CLOUD_CONFIG || {};
  const url = String(cfg.supabaseUrl || "").trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  const key = String(cfg.supabaseAnonKey || "").trim();
  if (url.startsWith("https://") && key.length > 16) return { url, key };
  return null;
}

async function callManaCloudRpc(fnName, params = {}) {
  const cfg = getManaCloudConfig();
  if (!cfg) throw new Error("Nuvem Supabase não configurada.");
  const headers = { "Content-Type": "application/json", apikey: cfg.key };
  if (cfg.key.startsWith("eyJ")) headers.Authorization = `Bearer ${cfg.key}`;
  const res = await fetch(`${cfg.url}/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
    method: "POST",
    headers,
    body: JSON.stringify(params)
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {}
  if (!res.ok) throw new Error(data.message || data.error || "Erro ao comunicar com a nuvem.");
  return data;
}

const Store = {
  _unavailableIds: [],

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
    } catch {}
  },

  // -------------------- DISPONIBILIDADE EM TEMPO REAL --------------------
  getUnavailableIds() {
    if (!this._unavailableIds.length) {
      const cached = this._read(STORAGE_KEYS.UNAVAILABLE, []);
      if (Array.isArray(cached)) this._unavailableIds = cached;
    }
    return [...this._unavailableIds];
  },

  isAvailable(productId) {
    const list = this.getUnavailableIds();
    return !list.includes(String(productId || ""));
  },

  setUnavailableLocal(ids) {
    const clean = Array.isArray(ids) ? Array.from(new Set(ids.map(String))) : [];
    this._unavailableIds = clean;
    this._write(STORAGE_KEYS.UNAVAILABLE, clean);
    window.dispatchEvent(new CustomEvent("mana:availability-changed"));
    return clean;
  },

  async loadAvailability() {
    if (getManaCloudConfig()) {
      try {
        const res = await callManaCloudRpc("mana_get_availability", {});
        if (res && Array.isArray(res.unavailableItems)) {
          return this.setUnavailableLocal(res.unavailableItems);
        }
      } catch {}
    } else if (window.__MANA_API__) {
      try {
        const res = await fetch("/api/availability", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.unavailableItems)) {
            return this.setUnavailableLocal(data.unavailableItems);
          }
        }
      } catch {}
    }
    const local = this._read(STORAGE_KEYS.UNAVAILABLE, []);
    this._unavailableIds = Array.isArray(local) ? local : [];
    window.dispatchEvent(new CustomEvent("mana:availability-changed"));
    return this._unavailableIds;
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
        uid: "ci_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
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
    if (item.quantity <= 0) cart = cart.filter((c) => c.uid !== uid);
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
    const serviceFee = count > 0 && mode === "mesa" ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const total = Number((subtotal + serviceFee).toFixed(2));
    return { count, subtotal, serviceFee, total };
  },

  _buildSignature(payload) {
    return JSON.stringify({
      id: payload.productId,
      opts: payload.selectedOptions || [],
      notes: (payload.notes || "").trim().toLowerCase()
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
    if (idx >= 0) favs.splice(idx, 1);
    else {
      favs.push(productId);
      added = true;
    }
    this._write(STORAGE_KEYS.FAVORITES, favs);
    return { favs, added };
  },

  // -------------------- MODO ENTREGA / RETIRADA / MESA --------------------
  getFulfillmentMode() {
    return this._read(STORAGE_KEYS.FULFILLMENT, "delivery");
  },

  setFulfillmentMode(mode) {
    this._write(STORAGE_KEYS.FULFILLMENT, mode);
  },

  // -------------------- DADOS DO CLIENTE --------------------
  getCustomer() {
    return this._read(STORAGE_KEYS.CUSTOMER, {
      name: "",
      phone: "",
      street: "",
      reference: "",
      mesa: "",
      payment: "pix",
      changeFor: ""
    });
  },

  saveCustomer(customer) {
    const merged = { ...this.getCustomer(), ...customer };
    this._write(STORAGE_KEYS.CUSTOMER, merged);
    return merged;
  },

  // -------------------- PEDIDOS (LOCAL + SERVIDOR / SUPABASE) --------------------
  getOrders() {
    return this._read(STORAGE_KEYS.ORDERS, []);
  },

  saveOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    this._write(STORAGE_KEYS.ORDERS, orders.slice(0, 25));
    return orders;
  },

  async syncOrderToBackend(order) {
    const backendMode = order.mode === "pickup" ? "retirada" : order.mode === "mesa" ? "mesa" : "delivery";
    const itemsMapped = (order.items || []).map((i) => ({
      productId: i.productId,
      name: i.name,
      image: i.image,
      unitPrice: i.unitPrice,
      qty: i.quantity,
      details: [...(i.selectedOptions || []), ...(i.notes ? [`Obs: ${i.notes}`] : [])]
    }));

    const payload = {
      phone: order.customer.phone || "84000000000",
      customerName: order.customer.name,
      mode: backendMode,
      address: backendMode === "mesa" ? (order.customer.mesa || "Mesa") : (order.customer.street || ""),
      neighborhood: backendMode === "delivery" ? "Centro" : "",
      reference: order.customer.reference || "",
      payment: order.paymentLabel || order.customer.payment || "Pix",
      changeFor: order.customer.changeFor || "",
      notes: "",
      saveAddress: true,
      items: itemsMapped,
      subtotal: order.total,
      serviceFee: order.serviceFee || 0
    };

    // 1. Supabase
    if (getManaCloudConfig()) {
      try {
        const res = await callManaCloudRpc("mana_create_order", {
          p_phone: payload.phone,
          p_customer_name: payload.customerName,
          p_mode: payload.mode,
          p_address: payload.address,
          p_neighborhood: payload.neighborhood,
          p_reference: payload.reference,
          p_payment: payload.payment,
          p_change_for: payload.changeFor,
          p_notes: payload.notes,
          p_save_address: true,
          p_items: payload.items,
          p_subtotal: payload.subtotal
        });
        if (res && res.order && res.order.id) return res.order.id;
      } catch {}
    }

    // 2. Servidor Local Node
    if (window.__MANA_API__) {
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.order && data.order.id) return data.order.id;
        }
      } catch {}
    }

    // 3. Fallback localStorage compartilhado com Painel do Lojista
    try {
      const dbKey = "mana_app_local_db_v1";
      const db = JSON.parse(localStorage.getItem(dbKey) || '{"nextOrderSeq":1001,"accounts":{},"orders":[]}');
      const code = `BD-${db.nextOrderSeq++}`;
      const cleanPhone = String(payload.phone || "").replace(/\D/g, "").slice(0, 11);
      if (cleanPhone.length >= 10) {
        db.accounts[cleanPhone] = {
          phone: cleanPhone,
          name: payload.customerName,
          address: payload.address,
          neighborhood: payload.neighborhood,
          reference: payload.reference,
          favorites: [],
          createdAt: db.accounts[cleanPhone]?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }
      db.orders.unshift({
        id: code,
        ...payload,
        status: "enviado",
        createdAt: new Date().toISOString()
      });
      localStorage.setItem(dbKey, JSON.stringify(db));
      return code;
    } catch {
      return "BD-" + String(Math.floor(1000 + Math.random() * 9000));
    }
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

  clearRecentSearches() {
    this._write(STORAGE_KEYS.RECENT_SEARCHES, []);
  }
};

window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEYS.UNAVAILABLE) {
    Store._unavailableIds = Store._read(STORAGE_KEYS.UNAVAILABLE, []);
    window.dispatchEvent(new CustomEvent("mana:availability-changed"));
  }
});

function formatBRL(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}
