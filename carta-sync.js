/**
 * Lee y guarda precios y platos ocultos para todos los clientes.
 * En GitHub Pages no hay funciones: esa copia le pide los datos a la API de Vercel.
 */
function cartaApiUrl() {
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app")) {
    return "/api/menu-overrides";
  }
  return "https://carta-resto-bodega.vercel.app/api/menu-overrides";
}

async function cartaFetchOverrides() {
  const res = await fetch(cartaApiUrl(), { cache: "no-store" });
  if (!res.ok) throw new Error("read");
  const data = await res.json();
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return data;
}

function cartaApplyMenu(base, overrides) {
  const data = overrides && typeof overrides === "object" ? overrides : {};
  const extras = data.extras && typeof data.extras === "object" ? data.extras : {};
  const items = (base || []).map((item) => {
    const ov = data[String(item.id)] && typeof data[String(item.id)] === "object" ? data[String(item.id)] : {};
    const next = {
      ...item,
      precio: ov.precio != null ? Number(ov.precio) : item.precio,
      hidden: ov.hidden != null ? Number(ov.hidden) : item.hidden,
      nombreFromAdmin: typeof ov.nombre === "string",
      descripcionFromAdmin: typeof ov.descripcion === "string",
      extra: false,
    };
    if (typeof ov.nombre === "string") next.nombre = ov.nombre;
    if (typeof ov.descripcion === "string") next.descripcion = ov.descripcion;
    return next;
  });
  Object.keys(extras).forEach((id) => {
    if (!/^\d{1,8}$/.test(id)) return;
    const extra = extras[id];
    if (!extra || typeof extra !== "object" || !extra.nombre || !extra.tipo || !extra.parent_group) return;
    items.push({
      id: Number(id),
      nombre: String(extra.nombre),
      descripcion: String(extra.descripcion || ""),
      precio: Number(extra.precio) || 0,
      hidden: extra.hidden != null ? Number(extra.hidden) : 0,
      tipo: extra.tipo,
      parent_group: extra.parent_group,
      img_url: "",
      extra: true,
      nombreFromAdmin: true,
      descripcionFromAdmin: true,
    });
  });
  return items;
}

async function cartaPost(body) {
  const res = await fetch(cartaApiUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    const error = new Error("save");
    error.status = res.status;
    throw error;
  }
  return res.json().catch(() => ({}));
}
