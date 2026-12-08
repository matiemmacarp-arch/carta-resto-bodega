/**
 * Ajustes compartidos de la carta.
 * GET es público. POST exige ADMIN_PASSWORD, definida en Vercel y ausente del repo.
 */
const crypto = require("crypto");
const { get, put } = require("@vercel/blob");

const PATHNAME = "menu-overrides.json";

const SECTION_GROUP = {
  ENTRADAS: "comidas",
  ENSALADAS: "comidas",
  PRINCIPALES: "comidas",
  SUSHI: "comidas",
  POSTRES: "comidas",
  VINOS: "bebidas",
  TRAGOS: "bebidas",
  CERVEZAS: "bebidas",
  "GASEOSAS Y JUGOS": "bebidas",
  "DESAYUNOS Y MERIENDAS": "cafeteria",
};

function cleanText(value, max) {
  if (value == null) return "";
  return String(value).replace(/[\u0000-\u001F]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function readPrecio(value) {
  const precio = Number(value);
  if (!Number.isInteger(precio) || precio < 0 || precio > 100000000) return null;
  return precio;
}

function knownFields(current) {
  const next = {};
  if (!current || typeof current !== "object") return next;
  if (current.precio != null) next.precio = current.precio;
  if (current.hidden != null) next.hidden = current.hidden;
  if (typeof current.nombre === "string") next.nombre = current.nombre;
  if (typeof current.descripcion === "string") next.descripcion = current.descripcion;
  return next;
}

function nextExtraId(overrides) {
  const used = new Set();
  Object.keys(overrides).forEach((key) => {
    if (/^\d+$/.test(key)) used.add(Number(key));
  });
  const extras = overrides.extras && typeof overrides.extras === "object" ? overrides.extras : {};
  Object.keys(extras).forEach((key) => used.add(Number(key)));
  let id = 100000;
  while (used.has(id)) id += 1;
  return String(id);
}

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
  if (data.extras && Object.keys(data.extras).length === 0) delete data.extras;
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

    const overrides = await readOverrides();
    if (!overrides.extras || typeof overrides.extras !== "object" || Array.isArray(overrides.extras)) {
      delete overrides.extras;
    }

    if (body.action === "create") {
      if (!overrides.extras) overrides.extras = {};
      const nombre = cleanText(body.nombre, 80);
      const descripcion = cleanText(body.descripcion, 240);
      const precio = readPrecio(body.precio);
      const tipo = typeof body.tipo === "string" ? body.tipo : "";
      const parent = SECTION_GROUP[tipo];
      if (!nombre || precio == null || !parent) {
        res.status(400).json({ error: "create" });
        return;
      }
      const id = nextExtraId(overrides);
      overrides.extras[id] = {
        nombre,
        descripcion,
        precio,
        tipo,
        parent_group: parent,
        hidden: 0,
      };
      await writeOverrides(overrides);
      res.status(200).json({ ok: true, id });
      return;
    }

    const id = String(body.itemId == null ? "" : body.itemId);
    if (!/^\d{1,8}$/.test(id)) {
      res.status(400).json({ error: "item" });
      return;
    }

    const extra = overrides.extras && overrides.extras[id];

    if (body.action === "delete") {
      if (!extra) {
        res.status(400).json({ error: "not-extra" });
        return;
      }
      delete overrides.extras[id];
      await writeOverrides(overrides);
      res.status(200).json({ ok: true });
      return;
    }

    if (body.action === "edit") {
      if (body.clearText && !extra) {
        const current = knownFields(overrides[id]);
        delete current.nombre;
        delete current.descripcion;
        if (current.precio == null && current.hidden == null) delete overrides[id];
        else overrides[id] = current;
        await writeOverrides(overrides);
        res.status(200).json({ ok: true });
        return;
      }
      const nombre = cleanText(body.nombre, 80);
      const descripcion = cleanText(body.descripcion, 240);
      if (!nombre) {
        res.status(400).json({ error: "nombre" });
        return;
      }
      if (extra) {
        extra.nombre = nombre;
        extra.descripcion = descripcion;
      } else {
        const current = knownFields(overrides[id]);
        current.nombre = nombre;
        current.descripcion = descripcion;
        overrides[id] = current;
      }
      await writeOverrides(overrides);
      res.status(200).json({ ok: true });
      return;
    }

    if (extra) {
      if (body.precio != null) {
        const precio = readPrecio(body.precio);
        if (precio == null) {
          res.status(400).json({ error: "precio" });
          return;
        }
        extra.precio = precio;
      }
      if (body.hidden != null) {
        const hidden = Number(body.hidden);
        if (hidden !== 0 && hidden !== 1) {
          res.status(400).json({ error: "hidden" });
          return;
        }
        extra.hidden = hidden;
      }
      await writeOverrides(overrides);
      res.status(200).json({ ok: true });
      return;
    }

    const next = knownFields(overrides[id]);

    if (body.precio != null) {
      const precio = readPrecio(body.precio);
      if (precio == null) {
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

    if (next.precio == null && next.hidden == null && next.nombre == null && next.descripcion == null) {
      delete overrides[id];
    } else {
      overrides[id] = next;
    }

    await writeOverrides(overrides);
    res.status(200).json({ ok: true });
  } catch {
    res.status(500).json({ error: "store" });
  }
};
