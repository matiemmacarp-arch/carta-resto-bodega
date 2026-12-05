/**
 * Ajustes compartidos de la carta.
 * GET es público. POST exige ADMIN_PASSWORD, definida en Vercel y ausente del repo.
 */
const crypto = require("crypto");
const { get, put } = require("@vercel/blob");

const PATHNAME = "menu-overrides.json";

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
}

function passwordOk(given) {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || typeof given !== "string" || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function readOverrides() {
  const result = await get(PATHNAME, { access: "private", useCache: false });
  if (!result || !result.stream) return {};
  const text = await new Response(result.stream).text();
  if (!text) return {};
  const data = JSON.parse(text);
  return data && typeof data === "object" && !Array.isArray(data) ? data : {};
}

async function writeOverrides(data) {
  await put(PATHNAME, JSON.stringify(data), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) return JSON.parse(req.body);
  return {};
}

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method === "GET") {
    try {
      res.status(200).json(await readOverrides());
    } catch {
      res.status(200).json({});
    }
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "method" });
    return;
  }

  if (!process.env.ADMIN_PASSWORD) {
    res.status(503).json({ error: "unconfigured" });
    return;
  }

  let body;
  try {
    body = readBody(req);
  } catch {
    res.status(400).json({ error: "json" });
    return;
  }

  if (!passwordOk(body.password)) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }

  try {
    if (body.action === "login") {
      res.status(200).json({ ok: true });
      return;
    }

    if (body.action === "reset") {
      await writeOverrides({});
      res.status(200).json({ ok: true });
      return;
    }

    const id = String(body.itemId == null ? "" : body.itemId);
    if (!/^\d{1,8}$/.test(id)) {
      res.status(400).json({ error: "item" });
      return;
    }

    const overrides = await readOverrides();
    const current = overrides[id] && typeof overrides[id] === "object" ? overrides[id] : {};
    const next = {};
    if (current.precio != null) next.precio = current.precio;
    if (current.hidden != null) next.hidden = current.hidden;

    if (body.precio != null) {
      const precio = Number(body.precio);
      if (!Number.isInteger(precio) || precio < 0 || precio > 100000000) {
        res.status(400).json({ error: "precio" });
        return;
      }
      next.precio = precio;
    }
    if (body.hidden != null) {
      const hidden = Number(body.hidden);
      if (hidden !== 0 && hidden !== 1) {
        res.status(400).json({ error: "hidden" });
        return;
      }
      next.hidden = hidden;
    }

    if (next.precio == null && next.hidden == null) delete overrides[id];
    else overrides[id] = next;

    await writeOverrides(overrides);
    res.status(200).json({ ok: true });
  } catch {
    res.status(500).json({ error: "store" });
  }
};
