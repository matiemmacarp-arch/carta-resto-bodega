/**
 * Panel de administración - Resto de la Bodega
 * Precios y platos ocultos se guardan en la API y los ven todos los clientes.
 * La contraseña se comprueba en el servidor (ADMIN_PASSWORD). No está en este archivo.
 */

(function () {
  "use strict";

  const PASS_KEY = "bodega_admin_pass";
  const CONFIG_KEY = "bodega_config";

  let overrides = {};
  let config = loadConfig();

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

  function saveConfig() {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }

  function sessionPassword() {
    return sessionStorage.getItem(PASS_KEY) || "";
  }

  async function reloadOverrides() {
    overrides = await cartaFetchOverrides();
  }

  function getEffectiveMenu() {
    return MENU_DATA.map((item) => {
      const ov = overrides[String(item.id)] || {};
      return {
        ...item,
        precio: ov.precio != null ? Number(ov.precio) : item.precio,
        hidden: ov.hidden != null ? Number(ov.hidden) : item.hidden,
      };
    });
  }

  async function login(password) {
    await cartaPost({ action: "login", password: password });
    sessionStorage.setItem(PASS_KEY, password);
  }

  function logout() {
    sessionStorage.removeItem(PASS_KEY);
    document.getElementById("admin-panel").classList.add("hidden");
    document.getElementById("login-screen").classList.remove("hidden");
    document.getElementById("admin-password").value = "";
  }

  async function showPanel() {
    document.getElementById("login-screen").classList.add("hidden");
    document.getElementById("admin-panel").classList.remove("hidden");
    try {
      await reloadOverrides();
    } catch {
      toast("No se pudo leer la carta compartida", true);
    }
    renderItems();
    loadSettingsUI();
    window.scrollTo(0, 0);
  }

  function toast(msg, isError) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.toggle("error", !!isError);
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 2200);
  }

  function renderItems() {
    const list = document.getElementById("items-list");
    const search = (document.getElementById("search-items").value || "").toLowerCase().trim();
    const groupFilter = document.getElementById("filter-group").value;
    const visFilter = document.getElementById("filter-visibility").value;

    let items = getEffectiveMenu();

    if (groupFilter !== "all") {
      items = items.filter((i) => i.parent_group === groupFilter);
    }
    if (visFilter === "visible") {
      items = items.filter((i) => i.hidden === 0);
    } else if (visFilter === "hidden") {
      items = items.filter((i) => i.hidden === 1);
    }
    if (search) {
      items = items.filter(
        (i) =>
          i.nombre.toLowerCase().includes(search) ||
          (i.tipo || "").toLowerCase().includes(search) ||
          (i.descripcion || "").toLowerCase().includes(search)
      );
    }

    if (items.length === 0) {
      list.innerHTML = `<div class="empty-list">No se encontraron platos</div>`;
      return;
    }

    list.innerHTML = "";
    let lastTipo = null;

    items.forEach((item) => {
      if (item.tipo !== lastTipo) {
        lastTipo = item.tipo;
        const header = document.createElement("div");
        header.style.cssText =
          "font-size:0.75rem;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:var(--text-muted);padding:0.75rem 0.25rem 0.35rem;";
        header.textContent = item.tipo;
        list.appendChild(header);
      }

      const row = document.createElement("div");
      row.className = "admin-item" + (item.hidden === 1 ? " is-hidden" : "");
      row.dataset.id = item.id;
      const stock = item.hidden === 1 ? " · sin stock" : "";

      row.innerHTML = `
        <div class="admin-item-info">
          <div class="admin-item-name">${escapeHtml(item.nombre)}</div>
          <div class="admin-item-meta">${item.parent_group} · ${item.tipo}${stock}</div>
        </div>
        <div class="admin-item-price">
          <span>$</span>
          <input type="number" value="${item.precio}" min="0" step="100" data-id="${item.id}" class="price-input">
        </div>
        <div class="admin-item-actions">
          <button class="text-btn toggle-vis ${item.hidden === 1 ? "" : "active"}" data-id="${item.id}">
            ${item.hidden === 1 ? "Mostrar" : "Ocultar"}
          </button>
        </div>
      `;
      list.appendChild(row);
    });

    list.querySelectorAll(".price-input").forEach((input) => {
      input.addEventListener("change", onPriceChange);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") input.blur();
      });
    });
    list.querySelectorAll(".toggle-vis").forEach((btn) => {
      btn.addEventListener("click", onToggleVisibility);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function onPriceChange(e) {
    const id = e.target.dataset.id;
    const value = parseInt(e.target.value, 10);
    if (isNaN(value) || value < 0) {
      toast("Precio inválido", true);
      renderItems();
      return;
    }
    const prev = overrides[id] ? { ...overrides[id] } : null;
    if (!overrides[id]) overrides[id] = {};
    overrides[id].precio = value;
    try {
      await cartaPost({ password: sessionPassword(), itemId: id, precio: value });
      toast("Precio actualizado para todos");
    } catch {
      if (prev) overrides[id] = prev;
      else delete overrides[id];
      renderItems();
      toast("No se pudo guardar el precio", true);
    }
  }

  async function onToggleVisibility(e) {
    const id = e.currentTarget.dataset.id;
    const current = getEffectiveMenu().find((i) => String(i.id) === String(id));
    const newHidden = current.hidden === 1 ? 0 : 1;
    const prev = overrides[id] ? { ...overrides[id] } : null;
    if (!overrides[id]) overrides[id] = {};
    overrides[id].hidden = newHidden;
    renderItems();
    try {
      await cartaPost({ password: sessionPassword(), itemId: id, hidden: newHidden });
      toast(newHidden === 1 ? "Oculto para todos" : "Visible para todos");
    } catch {
      if (prev) overrides[id] = prev;
      else delete overrides[id];
      renderItems();
      toast("No se pudo cambiar la visibilidad", true);
    }
  }

  function loadSettingsUI() {
    document.getElementById("cfg-show-prices").checked = config.showPrices;
    document.getElementById("cfg-show-cart").checked = config.showCart;
    document.getElementById("cfg-whatsapp").value = config.whatsapp || "";
  }

  function saveSettings() {
    config.showPrices = document.getElementById("cfg-show-prices").checked;
    config.showCart = document.getElementById("cfg-show-cart").checked;
    config.whatsapp = document.getElementById("cfg-whatsapp").value.trim();
    saveConfig();
    toast("Configuración guardada en este navegador");
  }

  async function resetAll() {
    if (!confirm("¿Borrar los precios editados y los platos ocultos para todos los clientes?")) return;
    try {
      await cartaPost({ password: sessionPassword(), action: "reset" });
      overrides = {};
      localStorage.removeItem(CONFIG_KEY);
      config = loadConfig();
      renderItems();
      loadSettingsUI();
      toast("Carta restablecida para todos");
    } catch {
      toast("No se pudo restablecer", true);
    }
  }

  function setupTabs() {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach((c) => c.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById("tab-" + tab.dataset.tab).classList.add("active");
      });
    });
  }

  function init() {
    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const pass = document.getElementById("admin-password").value;
      document.getElementById("login-error").classList.add("hidden");
      try {
        await login(pass);
        await showPanel();
      } catch {
        document.getElementById("login-error").classList.remove("hidden");
      }
    });

    document.getElementById("logout-btn").addEventListener("click", logout);
    document.getElementById("save-settings").addEventListener("click", saveSettings);
    document.getElementById("reset-btn").addEventListener("click", resetAll);

    document.getElementById("search-items").addEventListener("input", renderItems);
    document.getElementById("filter-group").addEventListener("change", renderItems);
    document.getElementById("filter-visibility").addEventListener("change", renderItems);

    setupTabs();

    const saved = sessionPassword();
    if (!saved) return;
    cartaPost({ action: "login", password: saved })
      .then(() => showPanel())
      .catch(() => sessionStorage.removeItem(PASS_KEY));
  }

  document.addEventListener("DOMContentLoaded", init);
})();
