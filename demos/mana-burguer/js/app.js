// ============================================================
// Burger Delivery — App Mobile Estilo Delivo (Tema Claro)
// Inclui: Disponibilidade em tempo real (Painel do Lojista)
//         e sugestão de instalação PWA que some após instalar.
// ============================================================

(function () {
  "use strict";

  const PWA_INSTALLED_KEY = "mana_pwa_installed_v1";
  const PWA_DISMISSED_KEY = "mana_pwa_dismissed_session_v1";

  const state = {
    activeTab: "home",
    selectedCategory: "todos",
    searchQuery: "",
    maxPrice: 60,
    sortBy: "default",
    detailProduct: null,
    detailQty: 1,
    detailSelections: {},
    detailNotes: "",
    deferredInstallPrompt: null
  };

  const els = {
    splash: document.getElementById("splashScreen"),
    toast: document.getElementById("appToast"),
    toastText: document.getElementById("toastText"),

    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    openFilterBtn: document.getElementById("openFilterBtn"),
    activeFilterBar: document.getElementById("activeFilterBar"),
    categoriesStrip: document.getElementById("categoriesStrip"),
    resetCatBtn: document.getElementById("resetCatBtn"),
    recentSearchesBlock: document.getElementById("recentSearchesBlock"),
    recentSearchesList: document.getElementById("recentSearchesList"),
    clearRecentsBtn: document.getElementById("clearRecentsBtn"),
    featuredSection: document.getElementById("featuredSection"),
    featuredCarousel: document.getElementById("featuredCarousel"),
    promoBanner: document.getElementById("promoBanner"),
    bannerGoBurgers: document.getElementById("bannerGoBurgers"),
    menuSectionHeading: document.getElementById("menuSectionHeading"),
    menuResultCount: document.getElementById("menuResultCount"),
    menuContainer: document.getElementById("menuContainer"),
    headerAddressBtn: document.getElementById("headerAddressBtn"),

    pwaInstallBanner: document.getElementById("pwaInstallBanner"),
    pwaInstallActionBtn: document.getElementById("pwaInstallActionBtn"),
    pwaDismissBtn: document.getElementById("pwaDismissBtn"),
    openInstallFromHeader: document.getElementById("openInstallFromHeader"),
    installGuideModal: document.getElementById("installGuideModal"),
    installGuideBody: document.getElementById("installGuideBody"),
    closeInstallGuideBtn: document.getElementById("closeInstallGuideBtn"),

    navItems: document.querySelectorAll(".nav-item"),
    viewPanels: document.querySelectorAll(".view-panel"),
    navCartBadge: document.getElementById("navCartBadge"),
    floatingCartBar: document.getElementById("floatingCartBar"),
    floatingCartCount: document.getElementById("floatingCartCount"),
    floatingCartTotal: document.getElementById("floatingCartTotal"),

    cartContainer: document.getElementById("cartContainer"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    favoritesContainer: document.getElementById("favoritesContainer"),
    favoritesCountLabel: document.getElementById("favoritesCountLabel"),
    profileContainer: document.getElementById("profileContainer"),

    detailModal: document.getElementById("detailModal"),
    detailScrollContent: document.getElementById("detailScrollContent"),
    detailQtyMinus: document.getElementById("detailQtyMinus"),
    detailQtyPlus: document.getElementById("detailQtyPlus"),
    detailQtyValue: document.getElementById("detailQtyValue"),
    detailAddBtn: document.getElementById("detailAddBtn"),

    filterModal: document.getElementById("filterModal"),
    closeFilterBtn: document.getElementById("closeFilterBtn"),
    filterPriceRange: document.getElementById("filterPriceRange"),
    filterPriceLabel: document.getElementById("filterPriceLabel"),
    filterSortPills: document.getElementById("filterSortPills"),
    filterCategoryPills: document.getElementById("filterCategoryPills"),
    clearFiltersModalBtn: document.getElementById("clearFiltersModalBtn"),
    applyFiltersModalBtn: document.getElementById("applyFiltersModalBtn"),

    orderSuccessModal: document.getElementById("orderSuccessModal"),
    orderSuccessContent: document.getElementById("orderSuccessContent")
  };

  // -------------------- UTILITÁRIOS --------------------
  function normalizeText(str) {
    return (str || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(message) {
    els.toastText.textContent = message;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2400);
  }

  function heartSvg(filled) {
    return filled
      ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
  }

  function getOptionHint(product) {
    if (product.priceNote) return product.priceNote;
    if (!product.optionGroups || !product.optionGroups.length) return "";
    const req = product.optionGroups.find((g) => g.required);
    if (req) return req.title;
    return "Personalizável";
  }

  function hasRequiredOptions(product) {
    return (product.optionGroups || []).some((g) => g.required);
  }

  // -------------------- PWA: AUTO-HIDE APÓS INSTALAÇÃO --------------------
  function isAppRunningStandalone() {
    return (
      (window.matchMedia &&
        (window.matchMedia("(display-mode: standalone)").matches ||
          window.matchMedia("(display-mode: fullscreen)").matches ||
          window.matchMedia("(display-mode: minimal-ui)").matches)) ||
      window.navigator.standalone === true ||
      document.referrer.startsWith("android-app://") ||
      window.location.search.includes("source=pwa")
    );
  }

  function markPwaInstalled() {
    try {
      localStorage.setItem(PWA_INSTALLED_KEY, "1");
    } catch {}
    document.documentElement.classList.add("pwa-installed");
    if (els.pwaInstallBanner) els.pwaInstallBanner.style.display = "none";
    if (els.openInstallFromHeader) els.openInstallFromHeader.style.display = "none";
    const profInstall = document.getElementById("profileInstallBtn");
    if (profInstall) profInstall.style.display = "none";
  }

  function isPwaInstalled() {
    return isAppRunningStandalone() || localStorage.getItem(PWA_INSTALLED_KEY) === "1";
  }

  function syncPwaBanner() {
    if (isPwaInstalled()) {
      markPwaInstalled();
      return;
    }
    if (sessionStorage.getItem(PWA_DISMISSED_KEY) === "1") {
      if (els.pwaInstallBanner) els.pwaInstallBanner.style.display = "none";
    } else if (els.pwaInstallBanner) {
      els.pwaInstallBanner.style.display = "flex";
    }
  }

  // -------------------- NAVEGAÇÃO ENTRE ABAS --------------------
  function switchTab(tabName) {
    state.activeTab = tabName;
    els.viewPanels.forEach((panel) => panel.classList.toggle("is-active", panel.id === `view-${tabName}`));
    els.navItems.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.tab === tabName));

    if (tabName === "cart") renderCart();
    if (tabName === "favorites") renderFavorites();
    if (tabName === "profile") renderProfile();

    updateCartIndicators();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function updateCartIndicators() {
    const { count, total } = Store.getCartTotals();
    els.navCartBadge.textContent = count;
    els.navCartBadge.classList.toggle("is-visible", count > 0);
    els.floatingCartCount.textContent = count;
    els.floatingCartTotal.textContent = formatBRL(total);
    els.floatingCartBar.classList.toggle("is-visible", count > 0 && state.activeTab !== "cart");
  }

  // -------------------- RENDER: CATEGORIAS --------------------
  function renderCategories() {
    els.categoriesStrip.innerHTML = CATEGORIES.map((cat) => {
      const active = state.selectedCategory === cat.id ? "is-active" : "";
      return `
        <button class="category-pill ${active}" data-cat="${cat.id}">
          <span class="cat-emoji">${cat.emoji}</span>
          <span>${cat.name}</span>
        </button>
      `;
    }).join("");
  }

  function renderRecentSearches() {
    const list = Store.getRecentSearches();
    if (!list.length) {
      els.recentSearchesList.innerHTML = '<span style="font-size:0.78rem;color:var(--text-muted);">Nenhuma busca recente.</span>';
      return;
    }
    els.recentSearchesList.innerHTML = list
      .map((term) => `<button class="recent-chip" data-recent-term="${escapeHtml(term)}"><span>${escapeHtml(term)}</span></button>`)
      .join("");
  }

  // -------------------- RENDER: DESTAQUES --------------------
  function renderFeatured() {
    const featuredItems = MENU_ITEMS.filter((i) => i.featured && Store.isAvailable(i.id));
    els.featuredCarousel.innerHTML = featuredItems
      .map((item) => {
        const fav = Store.isFavorite(item.id);
        return `
        <article class="deal-card" data-open-product="${item.id}">
          <div class="deal-media">
            <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
            ${item.badge ? `<span class="deal-badge">${escapeHtml(item.badge)}</span>` : ""}
            <button class="fav-float-btn ${fav ? "is-fav" : ""}" data-toggle-fav="${item.id}" aria-label="Favoritar ${escapeHtml(item.name)}">
              ${heartSvg(fav)}
            </button>
          </div>
          <div class="deal-body">
            <h3 class="deal-title">${escapeHtml(item.name)}</h3>
            <div class="deal-meta">
              <span>⏱ ${item.prepTime}</span>
              <span class="meta-star">★ ${item.rating.toFixed(1)}</span>
            </div>
            <div class="deal-footer">
              <span class="price-tag">${formatBRL(item.price)}</span>
              <button class="btn-buy-pill" data-quick-action="${item.id}">Pedir</button>
            </div>
          </div>
        </article>
      `;
      })
      .join("");
  }

  // -------------------- FILTRAGEM & RENDER DO CARDÁPIO --------------------
  function getFilteredItems() {
    const q = normalizeText(state.searchQuery.trim());
    let items = MENU_ITEMS.filter((item) => {
      if (state.selectedCategory !== "todos" && item.category !== state.selectedCategory) return false;
      if (item.price > state.maxPrice) return false;
      if (q) {
        const catObj = CATEGORIES.find((c) => c.id === item.category);
        const haystack = normalizeText(`${item.code || ""} ${item.name} ${item.description} ${item.priceNote || ""} ${catObj ? catObj.name : ""}`);
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (state.sortBy === "price-asc") items = [...items].sort((a, b) => a.price - b.price);
    else if (state.sortBy === "price-desc") items = [...items].sort((a, b) => b.price - a.price);
    else if (state.sortBy === "featured") items = [...items].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating);
    return items;
  }

  function renderMenuCardHtml(item) {
    const available = Store.isAvailable(item.id);
    const fav = Store.isFavorite(item.id);
    const hint = getOptionHint(item);
    const needsChoice = hasRequiredOptions(item);

    return `
      <article class="menu-card ${available ? "" : "is-unavailable"}" ${available ? `data-open-product="${item.id}"` : ""}>
        <div class="menu-thumb">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" loading="lazy" />
        </div>
        <div class="menu-info">
          <div class="menu-title-row">
            <h3 class="menu-name">${escapeHtml(item.name)}</h3>
            <button class="mini-fav-btn ${fav ? "is-fav" : ""}" data-toggle-fav="${item.id}" aria-label="Favoritar">
              ${heartSvg(fav)}
            </button>
          </div>
          <p class="menu-desc">${escapeHtml(item.description)}</p>
          ${available && hint ? `<span class="menu-option-hint">${escapeHtml(hint)}</span>` : ""}
          ${!available ? `<span class="unavailable-badge">Indisponível no momento</span>` : ""}
          <div class="menu-bottom-row">
            <div class="menu-price-wrap">
              <span class="menu-price">${formatBRL(item.price)}</span>
              ${available && needsChoice ? '<span class="menu-price-sub">Personalizável</span>' : ""}
            </div>
            ${
              available
                ? `<button class="btn-add-compact" data-quick-action="${item.id}"><span>+</span> ${needsChoice ? "Montar" : "Pedir"}</button>`
                : `<button class="btn-add-compact is-disabled" type="button" disabled>Indisponível</button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function renderActiveFilterChips() {
    const chips = [];
    if (state.maxPrice < 60) chips.push(`<button class="filter-tag-chip" data-clear-filter="price">Até ${formatBRL(state.maxPrice)} ✕</button>`);
    if (state.sortBy !== "default") {
      const labels = { "price-asc": "Menor preço", "price-desc": "Maior preço", featured: "Mais pedidos" };
      chips.push(`<button class="filter-tag-chip" data-clear-filter="sort">${labels[state.sortBy]} ✕</button>`);
    }
    if (state.selectedCategory !== "todos") {
      const c = CATEGORIES.find((x) => x.id === state.selectedCategory);
      if (c) chips.push(`<button class="filter-tag-chip" data-clear-filter="cat">${c.emoji} ${c.name} ✕</button>`);
    }
    els.openFilterBtn.classList.toggle("has-filters", state.maxPrice < 60 || state.sortBy !== "default");
    els.activeFilterBar.innerHTML = chips.join("");
    els.activeFilterBar.classList.toggle("is-visible", chips.length > 0);
  }

  function renderMenu() {
    const items = getFilteredItems();
    const isFiltering =
      state.searchQuery.trim().length > 0 ||
      state.selectedCategory !== "todos" ||
      state.maxPrice < 60 ||
      state.sortBy !== "default";

    els.featuredSection.style.display = isFiltering ? "none" : "block";
    els.promoBanner.style.display = isFiltering ? "none" : "grid";

    const activeCatObj = CATEGORIES.find((c) => c.id === state.selectedCategory);
    els.menuSectionHeading.textContent = state.searchQuery.trim()
      ? `Resultados para "${state.searchQuery.trim()}"`
      : state.selectedCategory === "todos"
      ? "Cardápio Completo"
      : `${activeCatObj.emoji} ${activeCatObj.name}`;

    const availCount = items.filter((i) => Store.isAvailable(i.id)).length;
    els.menuResultCount.textContent = `${availCount}/${items.length} disponíveis`;
    renderActiveFilterChips();

    if (!items.length) {
      els.menuContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🍔</div>
          <h3>Nenhum item encontrado</h3>
          <p>Tente limpar os filtros ou buscar outro sabor do cardápio do Burger Delivery.</p>
          <button class="btn-gold-primary" id="emptyResetFiltersBtn">Ver cardápio completo</button>
        </div>
      `;
      return;
    }

    if (state.selectedCategory === "todos" && state.sortBy === "default" && !state.searchQuery.trim()) {
      els.menuContainer.innerHTML = CATEGORIES.filter((c) => c.id !== "todos")
        .map((cat) => {
          const catItems = items.filter((i) => i.category === cat.id);
          if (!catItems.length) return "";
          return `
            <div class="menu-group-header">
              <h3 class="menu-group-title">${cat.emoji} ${cat.name}</h3>
              <span class="menu-group-count">${catItems.length} opções</span>
            </div>
            <div class="menu-list">${catItems.map(renderMenuCardHtml).join("")}</div>
          `;
        })
        .join("");
    } else {
      els.menuContainer.innerHTML = `<div class="menu-list">${items.map(renderMenuCardHtml).join("")}</div>`;
    }
  }

  // -------------------- MODAL DE DETALHE DO PRODUTO --------------------
  function openProductDetail(productId) {
    const product = MENU_ITEMS.find((p) => p.id === productId);
    if (!product) return;
    if (!Store.isAvailable(product.id)) {
      showToast(`"${product.name}" está indisponível no momento.`);
      return;
    }

    state.detailProduct = product;
    state.detailQty = 1;
    state.detailNotes = "";
    state.detailSelections = {};

    (product.optionGroups || []).forEach((group) => {
      if (group.type === "radio" && group.required && group.items.length) {
        state.detailSelections[group.id] = group.items[0].id;
      } else if (group.type === "addon") {
        // Para Açaí, pré-seleciona "Açaí" no grupo de cremes
        state.detailSelections[group.id] = group.id === "acai-cremes" && group.items.length ? [group.items[0].id] : [];
      } else {
        state.detailSelections[group.id] = "";
      }
    });

    renderProductDetailModal();
    els.detailModal.classList.add("is-open");
    els.detailModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProductDetail() {
    els.detailModal.classList.remove("is-open");
    els.detailModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function calculateDetailUnitPrice() {
    const product = state.detailProduct;
    if (!product) return 0;
    let unit = product.price;
    (product.optionGroups || []).forEach((group) => {
      const sel = state.detailSelections[group.id];
      if (group.type === "radio" && sel) {
        const found = group.items.find((i) => i.id === sel);
        if (found) unit += found.price || 0;
      } else if (group.type === "addon" && Array.isArray(sel)) {
        if (typeof group.includedFree === "number") {
          const extras = Math.max(0, sel.length - group.includedFree);
          unit += extras * Number(group.extraUnitPrice || 2);
        } else {
          sel.forEach((id) => {
            const found = group.items.find((i) => i.id === id);
            if (found) unit += found.price || 0;
          });
        }
      }
    });
    return unit;
  }

  function updateDetailFooterPrice() {
    const unit = calculateDetailUnitPrice();
    const total = unit * state.detailQty;
    els.detailQtyValue.textContent = state.detailQty;
    els.detailAddBtn.textContent = `Adicionar • ${formatBRL(total)}`;
    const priceDisplay = document.getElementById("detailLiveUnitPrice");
    if (priceDisplay) priceDisplay.textContent = formatBRL(unit);
  }

  function renderProductDetailModal() {
    const p = state.detailProduct;
    if (!p) return;
    const fav = Store.isFavorite(p.id);
    const unitPrice = calculateDetailUnitPrice();

    const groupsHtml = (p.optionGroups || [])
      .map((group) => {
        const isAddon = group.type === "addon";
        const currentVal = state.detailSelections[group.id];
        const hasFreeLimit = typeof group.includedFree === "number";
        const countSel = Array.isArray(currentVal) ? currentVal.length : 0;

        const choicesHtml = group.items
          .map((opt) => {
            const idxInArr = isAddon && Array.isArray(currentVal) ? currentVal.indexOf(opt.id) : -1;
            const selected = isAddon ? idxInArr >= 0 : currentVal === opt.id;
            let deltaText = "";
            if (hasFreeLimit) {
              if (selected && idxInArr >= group.includedFree) deltaText = `+ ${formatBRL(group.extraUnitPrice || 2)}`;
              else if (!selected && countSel >= group.includedFree) deltaText = `+ ${formatBRL(group.extraUnitPrice || 2)}`;
              else deltaText = "Incluso";
            } else {
              deltaText = opt.price > 0 ? `+ ${formatBRL(opt.price)}` : isAddon ? "" : "Incluso";
            }

            return `
            <div class="option-row ${selected ? "is-selected" : ""}" data-opt-group="${group.id}" data-opt-item="${opt.id}" data-opt-type="${group.type}">
              <div class="option-row-left">
                <span class="option-indicator ${isAddon ? "checkbox" : ""}">
                  ${selected ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5"><polyline points="20 6 9 17 4 12"/></svg>' : ""}
                </span>
                <span class="option-label">${escapeHtml(opt.label)}</span>
              </div>
              ${deltaText ? `<span class="option-price-delta">${deltaText}</span>` : ""}
            </div>
          `;
          })
          .join("");

        const badgeText = hasFreeLimit ? `${countSel}/${group.includedFree} inclusos` : group.subtitle;

        return `
        <div class="option-group" data-group-box="${group.id}">
          <div class="option-group-head">
            <span class="option-group-title">${escapeHtml(group.title)}</span>
            <span class="option-group-badge ${group.required ? "" : "optional"}">${escapeHtml(badgeText)}</span>
          </div>
          <div class="option-choices">${choicesHtml}</div>
        </div>
      `;
      })
      .join("");

    els.detailScrollContent.innerHTML = `
      <div class="detail-hero">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" />
        <div class="detail-top-actions">
          <button class="circle-glass-btn" id="detailCloseBtn" aria-label="Voltar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <button class="circle-glass-btn ${fav ? "is-fav" : ""}" id="detailFavBtn" aria-label="Favoritar">
            ${heartSvg(fav)}
          </button>
        </div>
      </div>

      <div class="detail-body">
        <div class="detail-head-row">
          <h2 class="detail-name">${escapeHtml(p.name)}</h2>
          <span id="detailLiveUnitPrice" class="detail-price">${formatBRL(unitPrice)}</span>
        </div>

        <div class="detail-chips">
          <span class="detail-chip">${escapeHtml((CATEGORIES.find((c) => c.id === p.category) || {}).emoji || "🍔")} <strong>${escapeHtml(p.categoryLabel)}</strong></span>
          <span class="detail-chip">⏱ ${p.prepTime}</span>
          <span class="detail-chip">★ <strong>${p.rating.toFixed(1)}</strong></span>
        </div>

        <p class="detail-description">${escapeHtml(p.description)}</p>

        ${groupsHtml}

        <div class="option-group">
          <div class="option-group-head">
            <span class="option-group-title">Alguma observação?</span>
            <span class="option-group-badge optional">Opcional</span>
          </div>
          <textarea
            id="detailNotesInput"
            class="field-textarea"
            placeholder="Ex: Sem cebola, sem salada, molho à parte..."
          >${escapeHtml(state.detailNotes)}</textarea>
        </div>
      </div>
    `;

    updateDetailFooterPrice();
  }

  function addCurrentDetailToCart() {
    const p = state.detailProduct;
    if (!p) return;

    const selectedLabels = [];
    for (const group of p.optionGroups || []) {
      const val = state.detailSelections[group.id];
      if (group.type === "radio") {
        if (group.required && !val) {
          showToast(`Selecione: ${group.title}`);
          return;
        }
        const opt = group.items.find((i) => i.id === val);
        if (opt) {
          const priceSuffix = opt.price > 0 ? ` (+${formatBRL(opt.price)})` : "";
          selectedLabels.push(`${group.title}: ${opt.label}${priceSuffix}`);
        }
      } else if (group.type === "addon" && Array.isArray(val)) {
        if (group.required && val.length === 0) {
          showToast(`Escolha ao menos 1 opção em ${group.title}.`);
          return;
        }
        if (val.length) {
          const labels = val
            .map((id) => group.items.find((i) => i.id === id))
            .filter(Boolean)
            .map((opt) => (opt.price > 0 ? `${opt.label} (+${formatBRL(opt.price)})` : opt.label));
          selectedLabels.push(`${group.title}: ${labels.join(", ")}`);
        }
      }
    }

    const notesEl = document.getElementById("detailNotesInput");
    const notes = notesEl ? notesEl.value.trim() : state.detailNotes.trim();
    const unitPrice = calculateDetailUnitPrice();

    Store.addToCart({
      productId: p.id,
      name: p.name,
      image: p.image,
      unitPrice,
      quantity: state.detailQty,
      selectedOptions: selectedLabels,
      notes
    });

    closeProductDetail();
    updateCartIndicators();
    showToast(`${p.name} adicionado à sacola!`);
  }

  function handleQuickAction(productId) {
    const product = MENU_ITEMS.find((p) => p.id === productId);
    if (!product) return;
    if (!Store.isAvailable(product.id)) {
      showToast(`"${product.name}" está indisponível no momento.`);
      return;
    }

    if (hasRequiredOptions(product)) {
      openProductDetail(productId);
      return;
    }

    Store.addToCart({
      productId: product.id,
      name: product.name,
      image: product.image,
      unitPrice: product.price,
      quantity: 1,
      selectedOptions: [],
      notes: ""
    });

    updateCartIndicators();
    showToast(`${product.name} adicionado à sacola!`);
  }

  // -------------------- RENDER: SACOLA & CHECKOUT --------------------
  function renderCart() {
    const cart = Store.getCart();
    const mode = Store.getFulfillmentMode();
    const customer = Store.getCustomer();
    const { count, subtotal, serviceFee, total } = Store.getCartTotals(mode);

    els.clearCartBtn.style.display = cart.length ? "inline-block" : "none";

    if (!cart.length) {
      els.cartContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🍔</div>
          <h3>Sua sacola está vazia</h3>
          <p>Explore nossos Burguers Artesanais, Petiscos, Baguets, Pastéis e Açaí!</p>
          <button class="btn-gold-primary" data-go-tab="home">Explorar Cardápio</button>
        </div>
      `;
      return;
    }

    const itemsHtml = cart
      .map((item) => {
        const avail = Store.isAvailable(item.productId);
        return `
      <div class="cart-item-card" style="${avail ? "" : "border-color:#FCA5A5;background:#FFF5F5;"}">
        <img class="cart-item-thumb" src="${item.image}" alt="${escapeHtml(item.name)}" />
        <div class="cart-item-body">
          <div class="cart-item-top">
            <span class="cart-item-name">${escapeHtml(item.name)} ${avail ? "" : '<span style="color:#B91C1C;font-size:0.72rem;">(Indisponível)</span>'}</span>
            <button class="cart-item-remove" data-remove-uid="${item.uid}" aria-label="Remover item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
              </svg>
            </button>
          </div>
          ${item.selectedOptions && item.selectedOptions.length ? `<div class="cart-item-opts">${item.selectedOptions.map(escapeHtml).join("<br>")}</div>` : ""}
          ${item.notes ? `<div class="cart-item-note">Obs: ${escapeHtml(item.notes)}</div>` : ""}
          <div class="cart-item-bottom">
            <span class="price-tag">${formatBRL(item.unitPrice * item.quantity)}</span>
            <div class="qty-stepper">
              <button class="qty-btn" data-cart-qty="${item.uid}" data-delta="-1">−</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn plus" data-cart-qty="${item.uid}" data-delta="1">+</button>
            </div>
          </div>
        </div>
      </div>
    `;
      })
      .join("");

    const inCartIds = new Set(cart.map((c) => c.productId));
    const upsellItems = UPSELL_IDS.map((id) => MENU_ITEMS.find((m) => m.id === id)).filter(
      (m) => m && !inCartIds.has(m.id) && Store.isAvailable(m.id)
    );

    const upsellHtml = upsellItems.length
      ? `
        <div>
          <div class="section-header" style="margin-bottom:8px;">
            <span class="section-title" style="font-size:0.9rem;">Que tal acompanhar? 🥤</span>
          </div>
          <div class="upsell-strip">
            ${upsellItems
              .map(
                (u) => `
              <div class="upsell-card">
                <img src="${u.image}" alt="${escapeHtml(u.name)}" />
                <span class="upsell-name">${escapeHtml(u.name)}</span>
                <div class="upsell-bottom">
                  <span class="upsell-price">${formatBRL(u.price)}</span>
                  <button class="upsell-add" data-upsell-add="${u.id}" aria-label="Adicionar ${escapeHtml(u.name)}">+</button>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `
      : "";

    const paymentHtml = STORE_CONFIG.paymentMethods
      .map((pm) => {
        const active = (customer.payment || "pix") === pm.id;
        return `
        <button type="button" class="payment-option ${active ? "is-active" : ""}" data-select-payment="${pm.id}">
          <span class="payment-radio"></span>
          <div class="payment-info">
            <strong>${pm.label}</strong>
            <span>${pm.desc}</span>
          </div>
        </button>
      `;
      })
      .join("");

    els.cartContainer.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;">${itemsHtml}</div>
      ${upsellHtml}

      <div class="checkout-card">
        <div class="checkout-card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          Como deseja receber?
        </div>

        <div class="fulfillment-toggle three-cols">
          <button type="button" class="fulfillment-btn ${mode === "delivery" ? "is-active" : ""}" data-set-mode="delivery">
            <strong>🛵 Entrega</strong>
            <span>Delivery</span>
          </button>
          <button type="button" class="fulfillment-btn ${mode === "pickup" ? "is-active" : ""}" data-set-mode="pickup">
            <strong>🏪 Retirada</strong>
            <span>Grátis</span>
          </button>
          <button type="button" class="fulfillment-btn ${mode === "mesa" ? "is-active" : ""}" data-set-mode="mesa">
            <strong>🪑 Mesa</strong>
            <span>+10% garçom</span>
          </button>
        </div>

        ${
          mode === "mesa"
            ? `<div class="mesa-note-box"><strong>Consumo na Mesa:</strong> Conforme cardápio, aplicamos <strong>10% de taxa do garçom</strong> no atendimento presencial.</div>`
            : ""
        }

        <div class="field-group">
          <label class="field-label" for="custName">Seu nome *</label>
          <input id="custName" class="field-input" type="text" placeholder="Ex: Carlos Eduardo" value="${escapeHtml(customer.name)}" />
        </div>

        <div class="field-group">
          <label class="field-label" for="custPhone">Seu WhatsApp / Telefone *</label>
          <input id="custPhone" class="field-input" type="tel" placeholder="(84) 99999-9999" value="${escapeHtml(customer.phone)}" />
        </div>

        ${
          mode === "delivery"
            ? `
          <div class="field-group">
            <label class="field-label" for="custStreet">Endereço de entrega (Rua, nº e bairro) *</label>
            <input id="custStreet" class="field-input" type="text" placeholder="Ex: Av. Principal, 120 - Centro" value="${escapeHtml(customer.street)}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="custReference">Ponto de referência</label>
            <input id="custReference" class="field-input" type="text" placeholder="Ex: Próximo à praça" value="${escapeHtml(customer.reference)}" />
          </div>
        `
            : mode === "mesa"
            ? `
          <div class="field-group">
            <label class="field-label" for="custMesa">Número da Mesa</label>
            <input id="custMesa" class="field-input" type="text" placeholder="Ex: Mesa 04" value="${escapeHtml(customer.mesa || "")}" />
          </div>
        `
            : `
          <div class="pickup-box">
            <strong>📍 Retirada no Burger Delivery</strong>
            ${STORE_CONFIG.addressFull}<br>
            Tempo médio: ${STORE_CONFIG.pickupTime}.
          </div>
        `
        }
      </div>

      <div class="checkout-card">
        <div class="checkout-card-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <rect x="2" y="5" width="20" height="14" rx="2"/>
            <line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
          Forma de pagamento
        </div>
        <div class="payment-options">${paymentHtml}</div>
        ${
          (customer.payment || "pix") === "dinheiro"
            ? `
          <div class="field-group">
            <label class="field-label" for="custChangeFor">Troco para quanto? (Opcional)</label>
            <input id="custChangeFor" class="field-input" type="text" placeholder="Ex: Troco para R$ 50,00" value="${escapeHtml(customer.changeFor)}" />
          </div>
        `
            : ""
        }
      </div>

      <div class="checkout-card">
        <div class="checkout-card-title">Resumo do Pedido</div>
        <div class="summary-rows">
          <div class="summary-row">
            <span>Subtotal (${count} ${count === 1 ? "item" : "itens"})</span>
            <span>${formatBRL(subtotal)}</span>
          </div>
          ${
            mode === "mesa"
              ? `<div class="summary-row"><span>Taxa do garçom (10%)</span><span>${formatBRL(serviceFee)}</span></div>`
              : `<div class="summary-row"><span>${mode === "delivery" ? "Entrega (Delivery)" : "Retirada no balcão"}</span><span style="color:${mode === "pickup" ? "var(--success)" : "inherit"};font-weight:${mode === "pickup" ? "700" : "500"};">${mode === "delivery" ? "A combinar" : "Grátis"}</span></div>`
          }
          <div class="summary-row total">
            <span>Total a pagar</span>
            <span>${formatBRL(total)}</span>
          </div>
        </div>

        <button id="checkoutWhatsappBtn" class="btn-whatsapp-checkout" type="button">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.88 1.64 5.52L2 22l4.64-1.58A10.02 10.02 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2zm5.82 14.12c-.25.7-1.45 1.34-2.01 1.42-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.64-3.06-1.32-5.06-4.41-5.21-4.61-.15-.2-1.24-1.65-1.24-3.15s.79-2.23 1.07-2.54c.28-.3.61-.38.82-.38h.59c.19 0 .45-.07.7.53.25.61.86 2.11.94 2.26.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.46.53-.15.15-.31.32-.13.62.18.3.79 1.31 1.7 2.12 1.17 1.04 2.16 1.37 2.46 1.52.3.15.48.13.66-.08.18-.2.76-.88.96-1.19.2-.3.4-.25.68-.15.28.1 1.78.84 2.08.99.3.15.51.23.58.35.08.13.08.73-.17 1.43z"/>
          </svg>
          Finalizar Pedido no WhatsApp
        </button>
      </div>
    `;
  }

  function buildWhatsAppMessage(order) {
    const lines = [];
    lines.push(`🍔 *NOVO PEDIDO — ${STORE_CONFIG.name.toUpperCase()}*`);
    lines.push(`*Pedido:* #${order.code} | *Data:* ${order.dateLabel}`);
    lines.push("------------------------------");
    lines.push("*ITENS DO PEDIDO:*");

    order.items.forEach((item) => {
      lines.push(`• *${item.quantity}x ${item.name}* — ${formatBRL(item.unitPrice * item.quantity)}`);
      if (item.selectedOptions && item.selectedOptions.length) {
        item.selectedOptions.forEach((opt) => lines.push(`   ↳ ${opt}`));
      }
      if (item.notes) lines.push(`   Obs: ${item.notes}`);
    });

    lines.push("------------------------------");
    lines.push(`*Subtotal:* ${formatBRL(order.subtotal)}`);
    if (order.mode === "mesa") {
      lines.push(`*Taxa do garçom (10%):* ${formatBRL(order.serviceFee)}`);
    } else if (order.mode === "delivery") {
      lines.push(`*Entrega:* A confirmar no atendimento`);
    } else {
      lines.push(`*Retirada no balcão:* Grátis`);
    }
    lines.push(`*TOTAL A PAGAR:* ${formatBRL(order.total)}`);
    lines.push("------------------------------");

    lines.push(`*Nome:* ${order.customer.name}`);
    if (order.customer.phone) lines.push(`*Telefone:* ${order.customer.phone}`);
    if (order.mode === "delivery") {
      lines.push(`*Endereço:* ${order.customer.street}`);
      if (order.customer.reference) lines.push(`*Referência:* ${order.customer.reference}`);
    } else if (order.mode === "mesa") {
      lines.push(`*Consumo na Mesa:* ${order.customer.mesa || "Local"}`);
    } else {
      lines.push(`*Modalidade:* Retirada no Burger Delivery (${STORE_CONFIG.addressShort})`);
    }

    lines.push(`*Pagamento:* ${order.paymentLabel}`);
    if (order.customer.payment === "dinheiro" && order.customer.changeFor) {
      lines.push(`*Troco para:* ${order.customer.changeFor}`);
    }
    lines.push("");
    lines.push("_Pedido enviado pelo App Burger Delivery — Hamburgueria Artesanal_");
    return lines.join("\n");
  }

  async function finalizeOrder() {
    const cart = Store.getCart();
    if (!cart.length) return;

    const blocked = cart.find((i) => !Store.isAvailable(i.productId));
    if (blocked) {
      showToast(`"${blocked.name}" ficou indisponível. Remova-o para continuar.`);
      return;
    }

    const mode = Store.getFulfillmentMode();
    const customer = Store.getCustomer();

    if (!customer.name || customer.name.trim().length < 2) {
      showToast("Por favor, informe seu nome para o pedido.");
      document.getElementById("custName")?.focus();
      return;
    }

    if (mode === "delivery" && (!customer.street || customer.street.trim().length < 4)) {
      showToast("Informe seu endereço completo para entrega.");
      document.getElementById("custStreet")?.focus();
      return;
    }

    const totals = Store.getCartTotals(mode);
    const now = new Date();
    const dateLabel = now.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
    const pmObj = STORE_CONFIG.paymentMethods.find((p) => p.id === (customer.payment || "pix"));

    const order = {
      code: "BD-" + String(Math.floor(1000 + Math.random() * 9000)),
      dateLabel,
      mode,
      items: cart,
      subtotal: totals.subtotal,
      serviceFee: totals.serviceFee,
      total: totals.total,
      paymentLabel: pmObj ? pmObj.label : "Pix",
      customer: { ...customer }
    };

    // Sincroniza pedido com o Painel do Lojista (servidor / Supabase / local)
    order.code = await Store.syncOrderToBackend(order);

    const message = buildWhatsAppMessage(order);
    const waUrl = `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    order.message = message;
    order.waUrl = waUrl;

    Store.saveOrder(order);
    Store.clearCart();
    updateCartIndicators();
    renderCart();
    openOrderSuccessModal(order);
  }

  function openOrderSuccessModal(order) {
    els.orderSuccessContent.innerHTML = `
      <div class="sheet-handle"></div>
      <div class="success-icon-ring">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </div>
      <h3 style="font-size:1.18rem;font-weight:800;margin-bottom:4px;">Pedido #${escapeHtml(order.code)} Registrado!</h3>
      <p style="font-size:0.82rem;color:var(--text-secondary);">
        Envie a mensagem abaixo no WhatsApp do Burger Delivery <strong>${STORE_CONFIG.whatsappDisplay}</strong>.
      </p>

      <div class="order-msg-preview">${escapeHtml(order.message)}</div>

      <div class="success-actions">
        <a href="${order.waUrl}" target="_blank" rel="noopener" class="btn-whatsapp-checkout">
          Enviar no WhatsApp Agora
        </a>
        <button type="button" class="btn-outline-gold" id="copyOrderMsgBtn">
          Copiar resumo do pedido
        </button>
        <button type="button" class="page-top-action" id="closeSuccessModalBtn" style="margin-top:2px;">
          Voltar ao cardápio
        </button>
      </div>
    `;

    els.orderSuccessModal.classList.add("is-open");
    els.orderSuccessModal.setAttribute("aria-hidden", "false");

    document.getElementById("copyOrderMsgBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(order.message)
        .then(() => showToast("Resumo copiado!"))
        .catch(() => showToast("Não foi possível copiar."));
    });

    document.getElementById("closeSuccessModalBtn")?.addEventListener("click", () => {
      els.orderSuccessModal.classList.remove("is-open");
      els.orderSuccessModal.setAttribute("aria-hidden", "true");
      switchTab("home");
    });
  }

  // -------------------- RENDER: FAVORITOS --------------------
  function renderFavorites() {
    const favIds = Store.getFavorites();
    const favItems = MENU_ITEMS.filter((i) => favIds.includes(i.id));
    els.favoritesCountLabel.textContent = `${favItems.length} ${favItems.length === 1 ? "salvo" : "salvos"}`;

    if (!favItems.length) {
      els.favoritesContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🧡</div>
          <h3>Nenhum favorito ainda</h3>
          <p>Toque no coração nos seus burguers, petiscos ou sobremesas preferidos para encontrá-los rapidinho aqui.</p>
          <button class="btn-gold-primary" data-go-tab="home">Ver Cardápio</button>
        </div>
      `;
      return;
    }

    els.favoritesContainer.innerHTML = `<div class="menu-list">${favItems.map(renderMenuCardHtml).join("")}</div>`;
  }

  // -------------------- RENDER: A CASA / PERFIL --------------------
  function renderProfile() {
    const orders = Store.getOrders();
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE_CONFIG.mapsQuery)}`;

    const ordersHtml = orders.length
      ? orders
          .map((ord, idx) => {
            const preview = ord.items.map((i) => `${i.quantity}x ${i.name}`).join(", ");
            return `
            <div class="order-history-card">
              <div class="order-history-top">
                <span class="order-code">#${escapeHtml(ord.code)}</span>
                <span class="order-date">${escapeHtml(ord.dateLabel)}</span>
              </div>
              <div class="order-items-preview">${escapeHtml(preview)}</div>
              <div class="order-history-bottom">
                <span class="price-tag">${formatBRL(ord.total)}</span>
                <div style="display:flex;gap:8px;">
                  <a href="${ord.waUrl}" target="_blank" rel="noopener" class="btn-reorder" style="border-color:#16A34A;color:#15803D;background:#ECFDF3;">WhatsApp</a>
                  <button class="btn-reorder" data-reorder-idx="${idx}">Pedir de novo</button>
                </div>
              </div>
            </div>
          `;
          })
          .join("")
      : `<div style="padding:16px;text-align:center;font-size:0.82rem;color:var(--text-muted);background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-md);">Você ainda não finalizou pedidos neste aparelho.</div>`;

    els.profileContainer.innerHTML = `
      <div class="store-hero-card">
        <img src="./assets/images/logo-burger-delivery.png" alt="Burger Delivery" />
        <div class="store-hero-meta">
          <h3>${STORE_CONFIG.name}</h3>
          <p>${STORE_CONFIG.subtitle}</p>
          <p style="margin-top:4px;font-weight:700;color:#FFF;">★ ${STORE_CONFIG.rating} • Hamburgueria & Delivery</p>
        </div>
      </div>

      <div class="info-list-card">
        <button class="info-list-item pwa-only-uninstalled" id="profileInstallBtn" style="${isPwaInstalled() ? "display:none;" : ""}">
          <div class="info-icon-box">📲</div>
          <div class="info-text">
            <strong>Instalar App no Celular</strong>
            <span>Adicione na tela inicial para pedir em 1 toque</span>
          </div>
          <span style="color:var(--gold-600);font-weight:800;">→</span>
        </button>

        <a class="info-list-item" href="${mapsUrl}" target="_blank" rel="noopener">
          <div class="info-icon-box">📍</div>
          <div class="info-text">
            <strong>Nosso Endereço</strong>
            <span>${STORE_CONFIG.addressFull}</span>
          </div>
          <span style="color:var(--gold-600);font-weight:800;">Mapa</span>
        </a>

        <a class="info-list-item" href="https://wa.me/${STORE_CONFIG.whatsappNumber}" target="_blank" rel="noopener">
          <div class="info-icon-box" style="color:#15803D;background:#ECFDF3;">📱</div>
          <div class="info-text">
            <strong>WhatsApp Delivery</strong>
            <span>${STORE_CONFIG.whatsappDisplay}</span>
          </div>
          <span style="color:#15803D;font-weight:800;">Chamar</span>
        </a>

        <a class="info-list-item" href="${STORE_CONFIG.whatsappCatalogUrl}" target="_blank" rel="noopener">
          <div class="info-icon-box">🛍️</div>
          <div class="info-text">
            <strong>Catálogo no WhatsApp</strong>
            <span>Abrir catálogo oficial do Burger Delivery</span>
          </div>
          <span style="color:var(--gold-600);font-weight:800;">Abrir</span>
        </a>

        <div class="info-list-item">
          <div class="info-icon-box">🕒</div>
          <div class="info-text">
            <strong>Horário de Funcionamento</strong>
            <span>${STORE_CONFIG.hours}</span>
          </div>
        </div>

        <a class="info-list-item" href="lojista.html">
          <div class="info-icon-box">⚙️</div>
          <div class="info-text">
            <strong>Painel do Lojista</strong>
            <span>Gerenciar pedidos, disponibilidade de itens e finanças</span>
          </div>
          <span style="color:var(--gold-600);font-weight:800;">Abrir</span>
        </a>
      </div>

      <div class="verse-box-light">
        <strong>✨ ${STORE_CONFIG.verseTitle}</strong>
        ${STORE_CONFIG.verseText}
        <cite>— ${STORE_CONFIG.verseRef}</cite>
      </div>

      <div>
        <div class="section-header" style="margin-bottom:10px;">
          <h3 class="section-title">Meus Pedidos Recentes</h3>
          <span class="section-action">${orders.length} ${orders.length === 1 ? "pedido" : "pedidos"}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">${ordersHtml}</div>
      </div>
    `;
  }

  // -------------------- MODAL DE FILTROS --------------------
  function renderFilterModalPills() {
    els.filterPriceRange.value = state.maxPrice;
    els.filterPriceLabel.textContent = state.maxPrice >= 60 ? "Qualquer preço (até R$ 60)" : `Até ${formatBRL(state.maxPrice)}`;

    els.filterSortPills.querySelectorAll(".filter-pill-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.sort === state.sortBy);
    });

    els.filterCategoryPills.innerHTML = CATEGORIES.map(
      (cat) => `
      <button class="filter-pill-btn ${state.selectedCategory === cat.id ? "is-active" : ""}" data-filter-cat="${cat.id}">
        ${cat.emoji} ${cat.name}
      </button>
    `
    ).join("");
  }

  function openFilterModal() {
    renderFilterModalPills();
    els.filterModal.classList.add("is-open");
    els.filterModal.setAttribute("aria-hidden", "false");
  }

  function closeFilterModal() {
    els.filterModal.classList.remove("is-open");
    els.filterModal.setAttribute("aria-hidden", "true");
  }

  // -------------------- INSTALAÇÃO PWA --------------------
  function triggerPwaInstall() {
    if (isPwaInstalled()) {
      markPwaInstalled();
      return;
    }

    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      state.deferredInstallPrompt.userChoice.then((choice) => {
        if (choice && choice.outcome === "accepted") {
          markPwaInstalled();
          showToast("App Burger Delivery instalado na tela inicial! 🎉");
        }
        state.deferredInstallPrompt = null;
      });
      return;
    }

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    els.installGuideBody.innerHTML = `
      ${
        isIOS
          ? `
        <p>No <strong>iPhone / Safari</strong>, instale o app em 3 toques:</p>
        <div class="pickup-box">
          <strong>1.</strong> Toque em <strong>Compartilhar</strong> (ícone com seta para cima).<br>
          <strong>2.</strong> Selecione <strong>Adicionar à Tela de Início</strong>.<br>
          <strong>3.</strong> Confirme em <strong>Adicionar</strong>.
        </div>
      `
          : `
        <p>Para instalar o <strong>Burger Delivery</strong> como aplicativo no seu celular:</p>
        <div class="pickup-box">
          <strong>Android (Chrome):</strong> Toque nos <strong>3 pontinhos (⋮)</strong> no canto superior direito e escolha <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.<br><br>
          <strong>iPhone (Safari):</strong> Toque em <strong>Compartilhar</strong> e escolha <strong>Adicionar à Tela de Início</strong>.
        </div>
      `
      }
      <p style="font-size:0.78rem;color:var(--text-muted);">Assim que abrir pelo ícone instalado na tela inicial, esta sugestão desaparece automaticamente.</p>
      <button type="button" class="btn-gold-primary" id="confirmManualInstalledBtn" style="width:100%;">✓ Já instalei no meu celular</button>
    `;

    document.getElementById("confirmManualInstalledBtn")?.addEventListener("click", () => {
      markPwaInstalled();
      els.installGuideModal.classList.remove("is-open");
      els.installGuideModal.setAttribute("aria-hidden", "true");
      showToast("Sugestão de instalação ocultada!");
    });

    els.installGuideModal.classList.add("is-open");
    els.installGuideModal.setAttribute("aria-hidden", "false");
  }

  // -------------------- EVENTOS GLOBAIS --------------------
  function bindEvents() {
    els.navItems.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
    els.floatingCartBar.addEventListener("click", () => switchTab("cart"));
    els.headerAddressBtn.addEventListener("click", () => switchTab("profile"));

    els.openInstallFromHeader?.addEventListener("click", triggerPwaInstall);
    els.pwaInstallActionBtn?.addEventListener("click", triggerPwaInstall);
    els.pwaDismissBtn?.addEventListener("click", () => {
      sessionStorage.setItem(PWA_DISMISSED_KEY, "1");
      if (els.pwaInstallBanner) els.pwaInstallBanner.style.display = "none";
    });
    els.closeInstallGuideBtn?.addEventListener("click", () => {
      els.installGuideModal.classList.remove("is-open");
      els.installGuideModal.setAttribute("aria-hidden", "true");
    });

    els.bannerGoBurgers.addEventListener("click", () => {
      state.selectedCategory = "burguers";
      renderCategories();
      renderMenu();
      els.menuSectionHeading.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    els.resetCatBtn.addEventListener("click", () => {
      state.selectedCategory = "todos";
      state.searchQuery = "";
      state.maxPrice = 60;
      state.sortBy = "default";
      els.searchInput.value = "";
      els.clearSearchBtn.classList.remove("is-visible");
      renderCategories();
      renderMenu();
    });

    els.searchInput.addEventListener("focus", () => {
      if (!els.searchInput.value.trim()) {
        renderRecentSearches();
        els.recentSearchesBlock.style.display = "block";
      }
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      els.clearSearchBtn.classList.toggle("is-visible", state.searchQuery.length > 0);
      els.recentSearchesBlock.style.display = state.searchQuery.trim() ? "none" : "block";
      renderMenu();
    });

    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && state.searchQuery.trim()) {
        Store.addRecentSearch(state.searchQuery);
        els.searchInput.blur();
      }
    });

    els.clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      els.searchInput.value = "";
      els.clearSearchBtn.classList.remove("is-visible");
      els.recentSearchesBlock.style.display = "none";
      renderMenu();
    });

    els.clearRecentsBtn.addEventListener("click", () => {
      Store.clearRecentSearches();
      renderRecentSearches();
    });

    // Filtros
    let tempPrice = state.maxPrice;
    let tempSort = state.sortBy;
    let tempCat = state.selectedCategory;

    els.openFilterBtn.addEventListener("click", () => {
      tempPrice = state.maxPrice;
      tempSort = state.sortBy;
      tempCat = state.selectedCategory;
      openFilterModal();
    });
    els.closeFilterBtn.addEventListener("click", closeFilterModal);
    els.filterModal.addEventListener("click", (e) => {
      if (e.target === els.filterModal) closeFilterModal();
    });

    els.filterPriceRange.addEventListener("input", (e) => {
      tempPrice = Number(e.target.value);
      els.filterPriceLabel.textContent = tempPrice >= 60 ? "Qualquer preço (até R$ 60)" : `Até ${formatBRL(tempPrice)}`;
    });

    els.filterSortPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort]");
      if (!btn) return;
      tempSort = btn.dataset.sort;
      els.filterSortPills.querySelectorAll(".filter-pill-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
    });

    els.filterCategoryPills.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-cat]");
      if (!btn) return;
      tempCat = btn.dataset.filterCat;
      els.filterCategoryPills.querySelectorAll(".filter-pill-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
    });

    els.applyFiltersModalBtn.addEventListener("click", () => {
      state.maxPrice = tempPrice;
      state.sortBy = tempSort;
      state.selectedCategory = tempCat;
      closeFilterModal();
      renderCategories();
      renderMenu();
    });

    els.clearFiltersModalBtn.addEventListener("click", () => {
      state.maxPrice = 60;
      state.sortBy = "default";
      state.selectedCategory = "todos";
      closeFilterModal();
      renderCategories();
      renderMenu();
    });

    els.clearCartBtn.addEventListener("click", () => {
      Store.clearCart();
      updateCartIndicators();
      renderCart();
      showToast("Sacola esvaziada.");
    });

    els.detailQtyMinus.addEventListener("click", () => {
      if (state.detailQty > 1) {
        state.detailQty -= 1;
        updateDetailFooterPrice();
      }
    });
    els.detailQtyPlus.addEventListener("click", () => {
      state.detailQty += 1;
      updateDetailFooterPrice();
    });
    els.detailAddBtn.addEventListener("click", addCurrentDetailToCart);

    els.detailModal.addEventListener("click", (e) => {
      if (e.target === els.detailModal || e.target.closest("#detailCloseBtn")) {
        closeProductDetail();
        return;
      }
      if (e.target.closest("#detailFavBtn") && state.detailProduct) {
        const { added } = Store.toggleFavorite(state.detailProduct.id);
        showToast(added ? "Salvo nos favoritos! 🧡" : "Removido dos favoritos.");
        renderProductDetailModal();
        renderFeatured();
        renderMenu();
        if (state.activeTab === "favorites") renderFavorites();
        return;
      }
      const optRow = e.target.closest("[data-opt-group]");
      if (optRow) {
        const groupId = optRow.dataset.optGroup;
        const itemId = optRow.dataset.optItem;
        const type = optRow.dataset.optType;
        const notesEl = document.getElementById("detailNotesInput");
        if (notesEl) state.detailNotes = notesEl.value;

        if (type === "radio") {
          state.detailSelections[groupId] = itemId;
        } else if (type === "addon") {
          const arr = Array.isArray(state.detailSelections[groupId]) ? [...state.detailSelections[groupId]] : [];
          const idx = arr.indexOf(itemId);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(itemId);
          state.detailSelections[groupId] = arr;
        }
        renderProductDetailModal();
      }
    });

    els.installGuideModal.addEventListener("click", (e) => {
      if (e.target === els.installGuideModal) els.installGuideModal.classList.remove("is-open");
    });
    els.orderSuccessModal.addEventListener("click", (e) => {
      if (e.target === els.orderSuccessModal) els.orderSuccessModal.classList.remove("is-open");
    });

    document.addEventListener("click", (e) => {
      const goTab = e.target.closest("[data-go-tab]");
      if (goTab) return switchTab(goTab.dataset.goTab);

      const catPill = e.target.closest("[data-cat]");
      if (catPill) {
        state.selectedCategory = catPill.dataset.cat;
        els.recentSearchesBlock.style.display = "none";
        renderCategories();
        renderMenu();
        return;
      }

      const recentChip = e.target.closest("[data-recent-term]");
      if (recentChip) {
        state.searchQuery = recentChip.dataset.recentTerm;
        els.searchInput.value = state.searchQuery;
        els.clearSearchBtn.classList.add("is-visible");
        els.recentSearchesBlock.style.display = "none";
        renderMenu();
        return;
      }

      const clearChip = e.target.closest("[data-clear-filter]");
      if (clearChip) {
        if (clearChip.dataset.clearFilter === "price") state.maxPrice = 60;
        if (clearChip.dataset.clearFilter === "sort") state.sortBy = "default";
        if (clearChip.dataset.clearFilter === "cat") state.selectedCategory = "todos";
        renderCategories();
        renderMenu();
        return;
      }

      if (e.target.closest("#emptyResetFiltersBtn")) return els.resetCatBtn.click();

      const favBtn = e.target.closest("[data-toggle-fav]");
      if (favBtn) {
        e.stopPropagation();
        const { added } = Store.toggleFavorite(favBtn.dataset.toggleFav);
        showToast(added ? "Adicionado aos favoritos! 🧡" : "Removido dos favoritos.");
        renderFeatured();
        renderMenu();
        if (state.activeTab === "favorites") renderFavorites();
        return;
      }

      const quickBtn = e.target.closest("[data-quick-action]");
      if (quickBtn) {
        e.stopPropagation();
        handleQuickAction(quickBtn.dataset.quickAction);
        return;
      }

      const prodCard = e.target.closest("[data-open-product]");
      if (prodCard) return openProductDetail(prodCard.dataset.openProduct);

      const qtyBtn = e.target.closest("[data-cart-qty]");
      if (qtyBtn) {
        Store.updateCartQty(qtyBtn.dataset.cartQty, Number(qtyBtn.dataset.delta));
        updateCartIndicators();
        renderCart();
        return;
      }

      const remBtn = e.target.closest("[data-remove-uid]");
      if (remBtn) {
        Store.removeFromCart(remBtn.dataset.removeUid);
        updateCartIndicators();
        renderCart();
        showToast("Item removido da sacola.");
        return;
      }

      const upsellBtn = e.target.closest("[data-upsell-add]");
      if (upsellBtn) {
        handleQuickAction(upsellBtn.dataset.upsellAdd);
        renderCart();
        return;
      }

      const modeBtn = e.target.closest("[data-set-mode]");
      if (modeBtn) {
        Store.setFulfillmentMode(modeBtn.dataset.setMode);
        updateCartIndicators();
        renderCart();
        return;
      }

      const payBtn = e.target.closest("[data-select-payment]");
      if (payBtn) {
        Store.saveCustomer({ payment: payBtn.dataset.selectPayment });
        renderCart();
        return;
      }

      if (e.target.closest("#checkoutWhatsappBtn")) return finalizeOrder();
      if (e.target.closest("#profileInstallBtn")) return triggerPwaInstall();

      const reorderBtn = e.target.closest("[data-reorder-idx]");
      if (reorderBtn) {
        const ord = Store.getOrders()[Number(reorderBtn.dataset.reorderIdx)];
        if (ord && ord.items) {
          let added = 0;
          const skipped = [];
          ord.items.forEach((item) => {
            if (!Store.isAvailable(item.productId)) {
              skipped.push(item.name);
              return;
            }
            Store.addToCart({
              productId: item.productId,
              name: item.name,
              image: item.image,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              selectedOptions: item.selectedOptions || [],
              notes: item.notes || ""
            });
            added++;
          });
          updateCartIndicators();
          showToast(skipped.length ? `Adicionados ${added}. Indisponíveis: ${skipped.join(", ")}` : "Itens do pedido adicionados à sacola!");
          if (added > 0) switchTab("cart");
        }
      }
    });

    document.addEventListener("input", (e) => {
      const id = e.target.id;
      if (id === "custName") Store.saveCustomer({ name: e.target.value });
      if (id === "custPhone") Store.saveCustomer({ phone: e.target.value });
      if (id === "custStreet") Store.saveCustomer({ street: e.target.value });
      if (id === "custReference") Store.saveCustomer({ reference: e.target.value });
      if (id === "custMesa") Store.saveCustomer({ mesa: e.target.value });
      if (id === "custChangeFor") Store.saveCustomer({ changeFor: e.target.value });
    });

    window.addEventListener("mana:availability-changed", () => {
      renderFeatured();
      renderMenu();
      if (state.activeTab === "cart") renderCart();
      if (state.activeTab === "favorites") renderFavorites();
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) Store.loadAvailability();
    });
  }

  // -------------------- PWA INIT --------------------
  function initPWA() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    syncPwaBanner();

    if (typeof navigator.getInstalledRelatedApps === "function") {
      navigator.getInstalledRelatedApps().then((apps) => {
        if (Array.isArray(apps) && apps.length > 0) markPwaInstalled();
      }).catch(() => {});
    }

    if (window.matchMedia) {
      const mq = window.matchMedia("(display-mode: standalone)");
      const onChange = (e) => {
        if (e.matches) markPwaInstalled();
      };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange);
      else if (typeof mq.addListener === "function") mq.addListener(onChange);
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      syncPwaBanner();
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      markPwaInstalled();
      els.installGuideModal.classList.remove("is-open");
      showToast("App Burger Delivery instalado! 🎉");
    });
  }

  // -------------------- BOOT --------------------
  async function init() {
    initPWA();
    await Store.loadAvailability();
    renderCategories();
    renderFeatured();
    renderMenu();
    updateCartIndicators();
    bindEvents();

    const alreadySeen = sessionStorage.getItem("mb_splash_seen");
    if (alreadySeen) {
      els.splash.classList.add("is-hidden");
    } else {
      sessionStorage.setItem("mb_splash_seen", "1");
      setTimeout(() => els.splash.classList.add("is-hidden"), 700);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
