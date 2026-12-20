/**
 * Resto de la Bodega - Carta Digital
 * Versión propia, limpia y sin dependencias de pago
 */

(function () {
  "use strict";

  // ===== Ajustes compartidos (API) + config de este navegador =====
  const CONFIG_KEY = "bodega_config";
  let remoteOverrides = {};

  async function loadRemoteOverrides() {
    remoteOverrides = {};
    if (typeof cartaFetchOverrides !== "function") return;
    try {
      const data = await Promise.race([
        cartaFetchOverrides(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4000)),
      ]);
      remoteOverrides = data || {};
    } catch {
      remoteOverrides = {};
    }
  }

  function loadConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
      if (saved) return saved;
    } catch {}
    return {
      showPrices: typeof SHOW_PRICES !== "undefined" ? SHOW_PRICES : true,
      showCart: typeof SHOW_CART !== "undefined" ? SHOW_CART : true,
      whatsapp: typeof WHATSAPP_NUMBER !== "undefined" ? WHATSAPP_NUMBER : "",
    };
  }

  const config = loadConfig();

  function getEffectiveMenu() {
    if (typeof cartaApplyMenu === "function") return cartaApplyMenu(MENU_DATA, remoteOverrides);
    return MENU_DATA.map((item) => {
      const ov = remoteOverrides[String(item.id)] || {};
      return {
        ...item,
        precio: ov.precio != null ? Number(ov.precio) : item.precio,
        hidden: ov.hidden != null ? Number(ov.hidden) : item.hidden,
      };
    });
  }

  // ===== Estado =====
  let cart = JSON.parse(localStorage.getItem("cart_bodega") || "{}");

  // ===== Utilidades =====
  function formatPrice(value) {
    if (value == null || isNaN(Number(value))) return "";
    return "$" + Math.floor(Number(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function saveCart() {
    localStorage.setItem("cart_bodega", JSON.stringify(cart));
    updateCartUI();
  }

  function getCartCount() {
    return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartTotal() {
    return Object.values(cart).reduce((sum, item) => sum + item.precio * item.qty, 0);
  }

  function fold(value) {
    return (value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function isCabernetFrancReserva(item) {
    if (!item || item.tipo !== "VINOS") return false;
    const blob = fold(item.nombre + " " + (item.descripcion || ""));
    return /cabernet\s*franc/.test(blob) && /\breserva\b/.test(blob);
  }

  function awardForItem(item) {
    if (typeof WINE_AWARDS === "undefined") return null;
    return (
      WINE_AWARDS.find((award) => {
        if (award.menuId && String(award.menuId) === String(item.id)) return true;
        if (award.match === "cabernet-franc-reserva" && isCabernetFrancReserva(item)) return true;
        return false;
      }) || null
    );
  }

  function medalIcon() {
    const wrap = document.createElement("span");
    wrap.className = "medal";
    wrap.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16"><circle cx="12" cy="12" r="10" fill="#F3E2B8" stroke="#8A6A2F" stroke-width="1.2"/><path d="M12 6.2l1.15 2.5 2.7.3-2 1.85.55 2.7L12 12.3 9.6 13.55l.55-2.7-2-1.85 2.7-.3z" fill="#A53E4C"/></svg>';
    return wrap;
  }

  function renderTags(tags) {
    if (!tags || !tags.length) return null;
    const wrap = document.createElement("div");
    wrap.className = "item-tags";
    tags.forEach((key) => {
      const labelKey = (typeof TAG_KEYS !== "undefined" && TAG_KEYS[key]) || "";
      const span = document.createElement("span");
      span.className = "item-tag";
      span.textContent = labelKey ? t(labelKey) : key;
      wrap.appendChild(span);
    });
    return wrap;
  }

  function closeNav() {
    document.getElementById("navbar-links").classList.remove("open");
  }

  function renderFeatured(menu) {
    const section = document.getElementById("platos");
    const grid = document.getElementById("dish-grid");
    if (!section || !grid) return;
    const dishes = menu.filter(
      (item) => item.parent_group === "comidas" && item.hidden === 0 && item.img_url
    );
    grid.innerHTML = "";
    if (!dishes.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    dishes.forEach((item) => grid.appendChild(createDishCard(item)));
  }

  function syncAwards(menu) {
    const granLink = document.querySelector('.award[data-award="508"] .award-carta');
    const gran = menu.find((item) => String(item.id) === "508");
    if (granLink) granLink.hidden = !gran || gran.hidden !== 0;

    const match = menu.find((item) => isCabernetFrancReserva(item) && item.hidden === 0);
    const note = document.querySelector('.award[data-award="gilbert"] .award-note');
    const link = document.querySelector('.award[data-award="gilbert"] .award-carta');
    if (match && link) {
      link.hidden = false;
      link.href = "#item-" + match.id;
      if (note) note.hidden = true;
    } else {
      if (link) link.hidden = true;
      if (note) note.hidden = false;
    }
  }

  // ===== Render del menú =====
  function renderMenu() {
    const container = document.getElementById("menu");
    const navLinks = document.getElementById("navbar-links");
    container.innerHTML = "";
    navLinks.innerHTML = "";

    const effectiveMenu = getEffectiveMenu();
    renderFeatured(effectiveMenu);
    syncAwards(effectiveMenu);

    const premios = document.createElement("a");
    premios.href = "#premiados";
    premios.textContent = t("awardedTitle");
    premios.addEventListener("click", closeNav);
    navLinks.appendChild(premios);

    PARENT_GROUPS.forEach((group) => {
      const items = effectiveMenu.filter(
        (i) => i.parent_group === group.id && i.hidden === 0
      );
      if (items.length === 0) return;

      // Nav link (traducido). Comidas no se muestra: Ver carta ya abre esa zona.
      const groupLabel = t(group.id) || group.title;
      if (group.id !== "comidas") {
        const navA = document.createElement("a");
        navA.href = `#group-${group.id}`;
        navA.textContent = groupLabel;
        navA.addEventListener("click", closeNav);
        navLinks.appendChild(navA);
      }

      // Parent group
      const groupEl = document.createElement("section");
      groupEl.className = "parent-group";
      groupEl.id = `group-${group.id}`;

      if (group.id !== "comidas") {
        const title = document.createElement("h2");
        title.className = "parent-group-title";
        title.textContent = groupLabel;
        groupEl.appendChild(title);
      }

      // Agrupar por tipo (sección)
      const sections = {};
      items.forEach((item) => {
        if (!sections[item.tipo]) sections[item.tipo] = [];
        sections[item.tipo].push(item);
      });

      Object.entries(sections).forEach(([tipo, sectionItems]) => {
        const sectionEl = document.createElement("div");
        sectionEl.className = "section";

        const sectionTitle = document.createElement("h3");
        sectionTitle.className = "section-title";
        sectionTitle.textContent = t(tipo) || tipo;
        const sectionNote =
          tipo === "PRINCIPALES"
            ? t("notePrincipales")
            : typeof SECTION_NOTES !== "undefined"
              ? SECTION_NOTES[tipo]
              : "";
        if (sectionNote) {
          const noteEl = document.createElement("span");
          noteEl.className = "section-note";
          noteEl.textContent = " (" + sectionNote + ")";
          sectionTitle.appendChild(noteEl);
        }
        sectionEl.appendChild(sectionTitle);

        sectionItems.forEach((item) => {
          sectionEl.appendChild(createMenuItem(item));
        });

        groupEl.appendChild(sectionEl);
      });

      container.appendChild(groupEl);
    });
  }

  function appendPriceAndAdd(footer, item) {
    if (config.showPrices) {
      const price = document.createElement("div");
      price.className = "item-price";
      price.textContent = formatPrice(item.precio);
      footer.appendChild(price);
    }
    if (config.showCart) {
      const addBtn = document.createElement("button");
      addBtn.className = "add-btn";
      addBtn.setAttribute("aria-label", t("addToOrder"));
      addBtn.textContent = "+";
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(item);
      });
      footer.appendChild(addBtn);
    }
  }

  function createDishCard(item) {
    const el = document.createElement("article");
    el.className = "dish-card";

    const photo = document.createElement("div");
    photo.className = "dish-card-photo";
    const img = document.createElement("img");
    img.src = item.img_url;
    img.alt = menuField(item, "nombre");
    img.loading = "lazy";
    img.decoding = "async";
    photo.appendChild(img);
    el.appendChild(photo);

    const body = document.createElement("div");
    body.className = "dish-card-body";
    const tags = renderTags(item.tags);
    if (tags) body.appendChild(tags);
    const name = document.createElement("h3");
    name.className = "dish-card-name";
    name.textContent = menuField(item, "nombre");
    body.appendChild(name);
    const dishDesc = menuField(item, "descripcion");
    if (dishDesc) {
      const desc = document.createElement("p");
      desc.className = "dish-card-desc";
      desc.textContent = dishDesc;
      body.appendChild(desc);
    }
    const footer = document.createElement("div");
    footer.className = "item-footer";
    appendPriceAndAdd(footer, item);
    body.appendChild(footer);
    el.appendChild(body);
    return el;
  }

  function createMenuItem(item) {
    const el = document.createElement("article");
    el.className = "menu-item";
    el.id = "item-" + item.id;
    el.dataset.id = item.id;

    const award = awardForItem(item);
    const photoUrl = item.img_url || (award && award.image) || "";
    if (photoUrl) {
      const photo = document.createElement("div");
      photo.className = "item-photo" + (item.tipo === "VINOS" ? " bottle" : "");
      const img = document.createElement("img");
      img.src = photoUrl;
      img.alt = menuField(item, "nombre");
      img.loading = "lazy";
      img.decoding = "async";
      photo.appendChild(img);
      el.appendChild(photo);
    }

    const body = document.createElement("div");
    body.className = "item-body";

    const tags = renderTags(item.tags);
    if (tags) body.appendChild(tags);

    const nameLine = document.createElement("div");
    nameLine.className = "item-name-line";
    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = menuField(item, "nombre");
    nameLine.appendChild(name);
    if (award && award.medal) {
      const medal = document.createElement("img");
      medal.className = "item-medal" + (award.medalDisc ? " item-medal-disc" : "");
      medal.src = award.medal;
      medal.alt = award.medalAlt ? t(award.medalAlt) : "";
      medal.decoding = "async";
      nameLine.appendChild(medal);
    }
    body.appendChild(nameLine);

    const itemDesc = menuField(item, "descripcion");
    if (itemDesc) {
      const desc = document.createElement("div");
      desc.className = "item-desc";
      desc.textContent = itemDesc;
      body.appendChild(desc);
    }

    if (award) {
      const badge = document.createElement("p");
      badge.className = "award-badge";
      badge.appendChild(medalIcon());
      const label = document.createElement("span");
      label.textContent = t(award.lineKey);
      badge.appendChild(label);
      body.appendChild(badge);
    }

    const footer = document.createElement("div");
    footer.className = "item-footer";
    appendPriceAndAdd(footer, item);
    body.appendChild(footer);
    el.appendChild(body);

    return el;
  }

  // ===== Carrito =====
  function addToCart(item) {
    const key = String(item.id);
    if (cart[key]) {
      cart[key].qty += 1;
    } else {
      cart[key] = {
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        qty: 1,
      };
    }
    saveCart();

    // Feedback visual rápido
    const btn = document.querySelector(`.menu-item[data-id="${item.id}"] .add-btn`);
    if (btn) {
      btn.textContent = "✓";
      setTimeout(() => (btn.textContent = "+"), 600);
    }
  }

  function changeQty(id, delta) {
    const key = String(id);
    if (!cart[key]) return;
    cart[key].qty += delta;
    if (cart[key].qty <= 0) delete cart[key];
    saveCart();
    renderCartItems();
  }

  function clearCart() {
    cart = {};
    saveCart();
    renderCartItems();
  }

  function updateCartUI() {
    const count = getCartCount();
    const countEl = document.getElementById("cart-count");
    if (count > 0) {
      countEl.textContent = count;
      countEl.classList.remove("hidden");
    } else {
      countEl.classList.add("hidden");
    }
  }

  function cartName(item) {
    const source = getEffectiveMenu().find((row) => String(row.id) === String(item.id));
    return menuField(source || item, "nombre") || item.nombre || "";
  }

  function renderCartItems() {
    const container = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");
    const items = Object.values(cart);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="empty-cart">
          <p>${t("emptyCart")}</p>
        </div>`;
      totalEl.textContent = "$0";
      return;
    }

    container.innerHTML = "";
    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${cartName(item)}</div>
          <div class="cart-item-price">${formatPrice(item.precio)} ${t("unitEach")}</div>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn" data-action="minus" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-action="plus" data-id="${item.id}">+</button>
        </div>
      `;
      container.appendChild(row);
    });

    // Eventos de cantidad
    container.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const delta = btn.dataset.action === "plus" ? 1 : -1;
        changeQty(id, delta);
      });
    });

    totalEl.textContent = formatPrice(getCartTotal());
  }

  function openCart() {
    renderCartItems();
    document.getElementById("cart-modal").classList.remove("hidden");
  }

  function closeCart() {
    document.getElementById("cart-modal").classList.add("hidden");
  }

  function confirmOrder() {
    const items = Object.values(cart);
    if (items.length === 0) return;

    const phone = config.whatsapp || (typeof WHATSAPP_NUMBER !== "undefined" ? WHATSAPP_NUMBER : "");
    if (!phone) {
      alert(t("noWhatsapp"));
      return;
    }

    let message = t("orderGreeting") + "%0A%0A";
    items.forEach((item) => {
      message += `• ${item.qty}x ${cartName(item)} — ${formatPrice(item.precio * item.qty)}%0A`;
    });
    message += `%0A*${t("total")}: ${formatPrice(getCartTotal())}*`;

    const url = `https://wa.me/${phone}?text=${message}`;
    window.open(url, "_blank");
  }

  // ===== UI helpers =====
  function handleScroll() {
    const navbar = document.getElementById("navbar");
    const scrollTopBtn = document.getElementById("scroll-top");
    const scrollBottomBtn = document.getElementById("scroll-bottom");
    const y = window.scrollY;

    if (y > 80) navbar.classList.add("visible");
    else navbar.classList.remove("visible");

    if (y > 300) scrollTopBtn.classList.add("visible");
    else scrollTopBtn.classList.remove("visible");

    const nearBottom = window.innerHeight + y >= document.body.offsetHeight - 200;
    if (y > 100 && !nearBottom) scrollBottomBtn.classList.add("visible");
    else scrollBottomBtn.classList.remove("visible");

    const cartBtn = document.getElementById("cart-button");
    const hero = document.getElementById("inicio");
    if (cartBtn && hero && config.showCart) {
      const pastHero = y > hero.offsetHeight - 40;
      cartBtn.classList.toggle("is-away", !pastHero && getCartCount() === 0);
    }
  }

  // ===== Menú del domingo (solo 2026-12-20, hora de Argentina) =====
  const FLYER_DATE = "2026-12-20";
  const AR_TZ = "America/Argentina/Buenos_Aires";
  let flyerLastFocus = null;

  function argentinaDateISO(now) {
    const date = now || new Date();
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: AR_TZ,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);
    } catch {
      // Argentina stays on UTC-3 all year.
      const ar = new Date(date.getTime() - 3 * 60 * 60 * 1000);
      const y = ar.getUTCFullYear();
      const m = String(ar.getUTCMonth() + 1).padStart(2, "0");
      const d = String(ar.getUTCDate()).padStart(2, "0");
      return y + "-" + m + "-" + d;
    }
  }

  function flyerQueryOverride() {
    try {
      return new URLSearchParams(window.location.search).get("flyer");
    } catch {
      return null;
    }
  }

  function isSundayFlyerActive() {
    const override = flyerQueryOverride();
    if (override === "1") return true;
    if (override === "0") return false;
    return argentinaDateISO() === FLYER_DATE;
  }

  function flyerEls() {
    return {
      hero: document.getElementById("flyer-hero"),
      modal: document.getElementById("flyer-modal"),
      openBtn: document.getElementById("flyer-open"),
      closeBtn: document.getElementById("flyer-close"),
      cartaBtn: document.getElementById("flyer-carta"),
    };
  }

  function removeSundayFlyer() {
    const { hero, modal } = flyerEls();
    if (hero) hero.remove();
    if (modal) modal.remove();
    document.body.classList.remove("flyer-open");
  }

  function openSundayFlyer() {
    const { modal, closeBtn } = flyerEls();
    if (!modal) return;
    flyerLastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("flyer-open");
    if (closeBtn) closeBtn.focus();
  }

  function closeSundayFlyer() {
    const { modal, openBtn } = flyerEls();
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("flyer-open");
    const restore = flyerLastFocus && document.contains(flyerLastFocus) ? flyerLastFocus : openBtn;
    if (restore && typeof restore.focus === "function") restore.focus();
  }

  function setupSundayFlyer(autoOpen) {
    if (!isSundayFlyerActive()) {
      removeSundayFlyer();
      return;
    }

    const { hero, modal, openBtn, closeBtn, cartaBtn } = flyerEls();
    if (!hero || !modal) return;

    hero.hidden = false;
    modal.hidden = true;

    if (openBtn) openBtn.addEventListener("click", openSundayFlyer);
    if (closeBtn) closeBtn.addEventListener("click", closeSundayFlyer);
    if (cartaBtn) {
      cartaBtn.addEventListener("click", () => {
        closeSundayFlyer();
        const menu = document.getElementById("menu");
        if (menu) menu.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeSundayFlyer();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.hidden) {
        e.preventDefault();
        closeSundayFlyer();
      }
    });

    if (autoOpen) openSundayFlyer();
  }

  // ===== i18n UI =====
  function applyStaticI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      if (!key) return;
      const value = t(key);
      if (el.tagName === "IMG") el.alt = value;
      else el.setAttribute("aria-label", value);
    });
    // Marcar idioma activo en el switcher
    const current = getLang();
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === current);
    });
    document.documentElement.lang = current;
  }

  function changeLanguage(lang) {
    setLang(lang);
    applyStaticI18n();
    renderMenu();
    updateCartUI();
    const modal = document.getElementById("cart-modal");
    if (modal && !modal.classList.contains("hidden")) renderCartItems();
  }

  // ===== Init =====
  async function init() {
    applyStaticI18n();
    await loadRemoteOverrides();
    renderMenu();
    updateCartUI();

    // Ocultar carrito si está desactivado (desde admin o config)
    if (!config.showCart) {
      const cartBtn = document.getElementById("cart-button");
      if (cartBtn) cartBtn.style.display = "none";
    }

    setupSundayFlyer(false);

    // Loader
    setTimeout(() => {
      document.getElementById("loader").classList.add("hidden");
      if (isSundayFlyerActive()) {
        setTimeout(openSundayFlyer, 420);
      }
    }, 350);

    // Idioma
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => changeLanguage(btn.dataset.lang));
    });

    // Eventos
    document.getElementById("cart-button").addEventListener("click", openCart);
    document.getElementById("close-cart").addEventListener("click", closeCart);
    document.getElementById("clear-cart").addEventListener("click", clearCart);
    document.getElementById("confirm-order").addEventListener("click", confirmOrder);

    document.getElementById("cart-modal").addEventListener("click", (e) => {
      if (e.target.id === "cart-modal") closeCart();
    });

    document.getElementById("hamburger").addEventListener("click", () => {
      document.getElementById("navbar-links").classList.toggle("open");
    });

    document.getElementById("scroll-top").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.getElementById("scroll-bottom").addEventListener("click", () => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    });

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
