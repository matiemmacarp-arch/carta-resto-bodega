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
