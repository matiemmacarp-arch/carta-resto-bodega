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
  let openForm = null;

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
    if (typeof cartaApplyMenu === "function") return cartaApplyMenu(MENU_DATA, overrides);
    return MENU_DATA.map((item) => {
      const ov = overrides[String(item.id)] || {};
      return {
        ...item,
        precio: ov.precio != null ? Number(ov.precio) : item.precio,
        hidden: ov.hidden != null ? Number(ov.hidden) : item.hidden,
      };
    });
  }

  function sectionsInOrder() {
    const list = [];
    MENU_DATA.forEach((item) => {
      if (!list.some((row) => row.tipo === item.tipo)) {
        list.push({ tipo: item.tipo, parent_group: item.parent_group });
      }
    });
    return list;
  }

  function extraRecord(id) {
    return overrides.extras && overrides.extras[String(id)];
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

    list.innerHTML = "";
    const filtering = search !== "" || visFilter !== "all";
    let shown = 0;

    sectionsInOrder().forEach((section) => {
      if (groupFilter !== "all" && section.parent_group !== groupFilter) return;
      const sectionItems = items.filter((item) => item.tipo === section.tipo);
      if (filtering && sectionItems.length === 0) return;
      shown += sectionItems.length;

      const head = document.createElement("div");
      head.className = "admin-section-head";
      const title = document.createElement("div");
      title.className = "admin-section-title";
      title.textContent = section.tipo;
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "text-btn section-add";
      addBtn.textContent = "+ Nuevo plato";
      addBtn.addEventListener("click", () => {
        openForm = { mode: "create", tipo: section.tipo };
        renderItems();
      });
      head.appendChild(title);
      head.appendChild(addBtn);
      list.appendChild(head);

      if (openForm && openForm.mode === "create" && openForm.tipo === section.tipo) {
        list.appendChild(buildCreateForm(section));
      }

      sectionItems.forEach((item) => {
        list.appendChild(buildItemRow(item));
        if (openForm && openForm.mode === "edit" && String(openForm.id) === String(item.id)) {
          list.appendChild(buildEditForm(item));
        }
      });
    });

    if (shown === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-list";
      empty.textContent = "No se encontraron platos";
      list.appendChild(empty);
    }

    list.querySelectorAll(".price-input").forEach((input) => {
      input.addEventListener("change", onPriceChange);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") input.blur();
      });
    });
    list.querySelectorAll(".toggle-vis").forEach((btn) => {
      btn.addEventListener("click", onToggleVisibility);
    });
    list.querySelectorAll(".edit-text").forEach((btn) => {
      btn.addEventListener("click", () => {
        openForm = { mode: "edit", id: btn.dataset.id };
        renderItems();
      });
    });
    list.querySelectorAll(".delete-extra").forEach((btn) => {
      btn.addEventListener("click", onDeleteExtra);
    });
  }

  function buildItemRow(item) {
    const row = document.createElement("div");
    row.className = "admin-item" + (item.hidden === 1 ? " is-hidden" : "");
    row.dataset.id = item.id;
    const stock = item.hidden === 1 ? " · sin stock" : "";
    const created = item.extra ? " · creado" : "";
    row.innerHTML = `
      <div class="admin-item-info">
        <div class="admin-item-name">${escapeHtml(item.nombre)}</div>
        <div class="admin-item-meta">${item.parent_group} · ${item.tipo}${stock}${created}</div>
      </div>
      <div class="admin-item-price">
        <span>$</span>
        <input type="number" value="${item.precio}" min="0" step="100" data-id="${item.id}" class="price-input">
      </div>
      <div class="admin-item-actions">
        <button type="button" class="text-btn edit-text" data-id="${item.id}">Editar</button>
        <button type="button" class="text-btn toggle-vis ${item.hidden === 1 ? "" : "active"}" data-id="${item.id}">
          ${item.hidden === 1 ? "Mostrar" : "Ocultar"}
        </button>
        ${item.extra ? `<button type="button" class="text-btn danger delete-extra" data-id="${item.id}">Borrar</button>` : ""}
      </div>
    `;
    return row;
  }

  function buildCreateForm(section) {
    const form = document.createElement("form");
    form.className = "dish-form";
    form.innerHTML = `
      <p class="dish-form-title">Nuevo plato en ${escapeHtml(section.tipo)}</p>
      <label>Nombre<input name="nombre" class="text-input" maxlength="80" required></label>
      <label>Descripción<textarea name="descripcion" class="text-input" maxlength="240" rows="2" placeholder="Opcional"></textarea></label>
      <label>Precio<input name="precio" class="text-input" type="number" min="0" step="100" required></label>
      <div class="dish-form-actions">
        <button type="submit" class="text-btn active">Guardar</button>
        <button type="button" class="text-btn form-cancel">Cancelar</button>
      </div>
    `;
    form.querySelector(".form-cancel").addEventListener("click", () => {
      openForm = null;
      renderItems();
    });
    form.addEventListener("submit", (e) => onCreate(e, section));
    return form;
  }

  function buildEditForm(item) {
    const form = document.createElement("form");
    form.className = "dish-form";
    form.innerHTML = `
      <p class="dish-form-title">Editar nombre y descripción</p>
      <label>Nombre<input name="nombre" class="text-input" maxlength="80" required></label>
      <label>Descripción<textarea name="descripcion" class="text-input" maxlength="240" rows="2" placeholder="Opcional"></textarea></label>
      <div class="dish-form-actions">
        <button type="submit" class="text-btn active">Guardar texto</button>
        <button type="button" class="text-btn form-cancel">Cancelar</button>
      </div>
    `;
    form.elements.nombre.value = item.nombre || "";
    form.elements.descripcion.value = item.descripcion || "";
    form.querySelector(".form-cancel").addEventListener("click", () => {
      openForm = null;
      renderItems();
    });
    form.addEventListener("submit", (e) => onEditText(e, item));
    return form;
  }

  async function onCreate(e, section) {
    e.preventDefault();
    const form = e.currentTarget;
    const nombre = form.elements.nombre.value.trim();
    const descripcion = form.elements.descripcion.value.trim();
    const precio = parseInt(form.elements.precio.value, 10);
    if (!nombre || isNaN(precio) || precio < 0) {
      toast("Completá nombre y precio", true);
      return;
    }
    try {
      const result = await cartaPost({
        password: sessionPassword(),
        action: "create",
        nombre,
        descripcion,
        precio,
        tipo: section.tipo,
      });
      if (!overrides.extras) overrides.extras = {};
      overrides.extras[result.id] = {
        nombre,
        descripcion,
        precio,
        tipo: section.tipo,
        parent_group: section.parent_group,
        hidden: 0,
      };
      openForm = null;
      renderItems();
      toast("Plato creado para todos");
    } catch {
      toast("No se pudo crear el plato", true);
    }
  }

  async function onEditText(e, item) {
    e.preventDefault();
    const form = e.currentTarget;
    const nombre = form.elements.nombre.value.trim();
    const descripcion = form.elements.descripcion.value.trim();
    if (!nombre) {
      toast("El nombre no puede quedar vacío", true);
      return;
    }
    const id = String(item.id);
    const prevExtra = extraRecord(id) ? { ...extraRecord(id) } : null;
    const prev = !item.extra && overrides[id] ? { ...overrides[id] } : null;
    if (item.extra) {
      overrides.extras[id].nombre = nombre;
      overrides.extras[id].descripcion = descripcion;
    } else {
      if (!overrides[id]) overrides[id] = {};
      overrides[id].nombre = nombre;
      overrides[id].descripcion = descripcion;
    }
    try {
      await cartaPost({
        password: sessionPassword(),
        action: "edit",
        itemId: id,
        nombre,
        descripcion,
      });
      openForm = null;
      renderItems();
      toast("Texto actualizado para todos");
    } catch {
      if (item.extra && prevExtra) overrides.extras[id] = prevExtra;
      else if (prev) overrides[id] = prev;
      else delete overrides[id];
      renderItems();
      toast("No se pudo guardar el texto", true);
    }
  }

  async function onDeleteExtra(e) {
    const id = String(e.currentTarget.dataset.id);
    const current = getEffectiveMenu().find((item) => String(item.id) === id);
    if (!current || !current.extra) return;
    if (!confirm("¿Borrar este plato de la carta?")) return;
    const prev = extraRecord(id) ? { ...extraRecord(id) } : null;
    delete overrides.extras[id];
    if (openForm && String(openForm.id) === id) openForm = null;
    renderItems();
    try {
      await cartaPost({ password: sessionPassword(), action: "delete", itemId: id });
      toast("Plato borrado para todos");
    } catch {
      if (prev) {
        if (!overrides.extras) overrides.extras = {};
        overrides.extras[id] = prev;
      }
      renderItems();
      toast("No se pudo borrar el plato", true);
    }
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
    const extra = extraRecord(id);
    const prev = extra ? { ...extra } : overrides[id] ? { ...overrides[id] } : null;
    if (extra) extra.precio = value;
    else {
      if (!overrides[id]) overrides[id] = {};
      overrides[id].precio = value;
    }
    try {
      await cartaPost({ password: sessionPassword(), itemId: id, precio: value });
      toast("Precio actualizado para todos");
    } catch {
      if (extra && prev) overrides.extras[id] = prev;
      else if (prev) overrides[id] = prev;
      else delete overrides[id];
      renderItems();
      toast("No se pudo guardar el precio", true);
    }
  }

  async function onToggleVisibility(e) {
    const id = e.currentTarget.dataset.id;
    const current = getEffectiveMenu().find((i) => String(i.id) === String(id));
    const newHidden = current.hidden === 1 ? 0 : 1;
    const extra = extraRecord(id);
    const prev = extra ? { ...extra } : overrides[id] ? { ...overrides[id] } : null;
    if (extra) extra.hidden = newHidden;
    else {
      if (!overrides[id]) overrides[id] = {};
      overrides[id].hidden = newHidden;
    }
    renderItems();
    try {
      await cartaPost({ password: sessionPassword(), itemId: id, hidden: newHidden });
      toast(newHidden === 1 ? "Oculto para todos" : "Visible para todos");
    } catch {
      if (extra && prev) overrides.extras[id] = prev;
      else if (prev) overrides[id] = prev;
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
