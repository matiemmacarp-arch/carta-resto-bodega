/**
 * Datos del menú - Resto de la Bodega
 * 
 * ========== CONFIGURACIÓN RÁPIDA ==========
 * 
 * SHOW_PRICES = true  → se muestran los precios
 * SHOW_PRICES = false → se ocultan todos los precios
 * 
 * Para ocultar un plato individual:
 *   cambiá  hidden: 0  →  hidden: 1
 * 
 * Para agregar / editar platos:
 * - id: número único
 * - nombre: nombre del plato
 * - precio: número (sin $ ni puntos)
 * - descripcion: texto opcional
 * - tipo: nombre de la sección (ENTRADAS, PRINCIPALES, etc.)
 * - parent_group: "comidas" | "bebidas" | "cafeteria"
 * - img_url: foto optimizada en assets/ ("" si no hay)
 * - hidden: 0 = visible, 1 = oculto
 * - tags: etiquetas opcionales ("para-compartir", "recomendado")
 */

// ▼▼▼ CONFIGURACIÓN ▼▼▼
const SHOW_PRICES = true;   // false = oculta todos los precios
const SHOW_CART   = true;   // false = oculta el botón de pedido / carrito
// ▲▲▲ CONFIGURACIÓN ▲▲▲

const MENU_DATA = [
  // ========== COMIDAS ==========
  // ENTRADAS
  { id: 363, nombre: "Vitel toné", precio: 25000, descripcion: "Peceto en finas láminas con una suave salsa de lomito de atún", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 381, nombre: "Langostinos", precio: 35000, descripcion: "Porción de langostinos apanados y fritos, con alioli cítrico", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 380, nombre: "Rabas", precio: 37000, descripcion: "Calamares rebozados", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 364, nombre: "Lengua a la vinagreta", precio: 15000, descripcion: "Lengua tierna con vinagreta de morrón, cebolla y perejil", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 365, nombre: "Arrollado de pollo", precio: 15000, descripcion: "Pollo arrollado relleno de jamón, queso y morrón", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 366, nombre: "Arrollado de carne", precio: 20000, descripcion: "Matambre arrollado relleno de huevo, morrón y zanahoria", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 367, nombre: "Tortilla de papas", precio: 15000, descripcion: "Tortilla casera de papas y huevo, jugosa", tipo: "ENTRADAS", img_url: "", hidden: 0, parent_group: "comidas" },

  // ENSALADAS
  { id: 401, nombre: "César", precio: 25000, descripcion: "Lechuga, pollo, croutons, parmesano", tipo: "ENSALADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 404, nombre: "Gohan", precio: 35000, descripcion: "Arroz, salmón, langostinos, palta, queso Finlandia, frutillas y frutos secos tostados", tipo: "ENSALADAS", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 405, nombre: "Peras y queso azul", precio: 25000, descripcion: "Hojas verdes, peras, queso azul y nueces", tipo: "ENSALADAS", img_url: "", hidden: 0, parent_group: "comidas" },

  // PRINCIPALES (con papas fritas o ensalada)
  { id: 421, nombre: "Ojo de bife", precio: 44500, descripcion: "A punto, con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 436, nombre: "Arrollado de pollo", precio: 25000, descripcion: "Pollo arrollado relleno de jamón, queso y morrón. Con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 437, nombre: "Arrollado de carne", precio: 35000, descripcion: "Matambre arrollado relleno de huevo, morrón y zanahoria. Con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 425, nombre: "Trucha", precio: 45000, descripcion: "Al limón o manteca, con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 438, nombre: "Milanesa", precio: 30000, descripcion: "Milanesa de carne, con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 439, nombre: "Lomo completo", precio: 44000, descripcion: "Con jamón, queso y huevo, con guarnición", tipo: "PRINCIPALES", img_url: "", hidden: 0, parent_group: "comidas" },

  // SUSHI
  { id: 468, nombre: "Mango Fusión", precio: 25000, descripcion: "Langostinos, mango, queso crema y arroz, envuelto en alga. 8 piezas", tipo: "SUSHI", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 469, nombre: "Pankestein", precio: 25000, descripcion: "Langostino rebozado, queso Finlandia con verdeo y arroz, envuelto en alga y empanado en panko. 8 piezas", tipo: "SUSHI", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 470, nombre: "Buenos Aires", precio: 28000, descripcion: "Salmón, langostinos, palta, queso Finlandia y arroz, con cobertura de salmón. 8 piezas", tipo: "SUSHI", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 471, nombre: "Tamago Roll", precio: 28000, descripcion: "Salmón, queso Finlandia y verdeo, envuelto en tamago (omelette japonés). 8 piezas", tipo: "SUSHI", img_url: "", hidden: 0, parent_group: "comidas" },

  // POSTRES
  { id: 467, nombre: "Cheesecake", precio: 13000, descripcion: "Torta de queso con coulis de frutos rojos", tipo: "POSTRES", img_url: "", hidden: 0, parent_group: "comidas" },
  { id: 461, nombre: "Flan (porción grande para compartir)", precio: 18000, descripcion: "Con dulce de leche o crema", tipo: "POSTRES", img_url: "", hidden: 0, parent_group: "comidas", tags: ["para-compartir"] },
  { id: 462, nombre: "Ensalada de fruta con americana", precio: 15000, descripcion: "Fruta fresca de estación con helado de crema americana", tipo: "POSTRES", img_url: "", hidden: 0, parent_group: "comidas" },

  // ========== BEBIDAS ==========
  // VINOS
  { id: 382, nombre: "Pueblada Syrah", precio: 23000, descripcion: "60% Malbec 40% Syrah", tipo: "VINOS", img_url: "assets/vino-pueblada-syrah.webp", hidden: 0, parent_group: "bebidas" },
  { id: 384, nombre: "Malbec Reserva", precio: 35000, descripcion: "", tipo: "VINOS", img_url: "assets/vino-malbec-reserva.webp", hidden: 0, parent_group: "bebidas" },
  { id: 507, nombre: "Pueblada Malbec", precio: 23000, descripcion: "", tipo: "VINOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 508, nombre: "Gran Corte R", precio: 42000, descripcion: "", tipo: "VINOS", img_url: "assets/vino-gran-corte.webp", hidden: 0, parent_group: "bebidas" },
  { id: 501, nombre: "Malbec State", precio: 15800, descripcion: "", tipo: "VINOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 502, nombre: "Chardonnay", precio: 18000, descripcion: "", tipo: "VINOS", img_url: "assets/vino-chardonnay.webp", hidden: 0, parent_group: "bebidas" },
  { id: 503, nombre: "Sauvignon Blanc", precio: 18000, descripcion: "", tipo: "VINOS", img_url: "assets/vino-sauvignon.webp", hidden: 0, parent_group: "bebidas" },
  { id: 504, nombre: "Pueblada Rosé", precio: 23000, descripcion: "Cabernet Franc", tipo: "VINOS", img_url: "assets/vino-rose.webp", hidden: 0, parent_group: "bebidas" },
  { id: 505, nombre: "Vino de la casa (copa)", precio: 4500, descripcion: "", tipo: "VINOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 506, nombre: "Vino de la casa (botella)", precio: 14000, descripcion: "", tipo: "VINOS", img_url: "", hidden: 0, parent_group: "bebidas" },

  // TRAGOS
  { id: 511, nombre: "Fernet con Coca", precio: 12000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 512, nombre: "Gin Tonic", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 513, nombre: "Cuba Libre", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 514, nombre: "Mojito", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 515, nombre: "Aperol Spritz", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 516, nombre: "Negroni", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 517, nombre: "Whisky (medida)", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 518, nombre: "Campari", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 519, nombre: "Vermut", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 520, nombre: "Cynar", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 521, nombre: "Gancia", precio: 10000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 522, nombre: "Caipirinha", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 523, nombre: "Daiquiri", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 524, nombre: "Margarita", precio: 15000, descripcion: "", tipo: "TRAGOS", img_url: "", hidden: 0, parent_group: "bebidas" },

  // CERVEZAS
  { id: 531, nombre: "Cerveza rubia (pinta)", precio: 5500, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 532, nombre: "Cerveza negra (pinta)", precio: 5500, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 533, nombre: "Cerveza IPA (pinta)", precio: 6000, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 534, nombre: "Cerveza en botella", precio: 4500, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 535, nombre: "Cerveza sin alcohol", precio: 4000, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 536, nombre: "Chop (1L)", precio: 9000, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 537, nombre: "Cerveza Corona", precio: 9000, descripcion: "", tipo: "CERVEZAS", img_url: "", hidden: 0, parent_group: "bebidas" },

  // GASEOSAS Y JUGOS
  { id: 541, nombre: "Coca-Cola / Sprite / Fanta", precio: 6000, descripcion: "Lata o vaso", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 542, nombre: "Agua mineral", precio: 5000, descripcion: "Sin gas", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 546, nombre: "Agua con gas", precio: 5000, descripcion: "", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 543, nombre: "Jugo exprimido", precio: 4500, descripcion: "Naranja o pomelo", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 544, nombre: "Limonada", precio: 5000, descripcion: "", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },
  { id: 545, nombre: "Agua saborizada", precio: 5000, descripcion: "", tipo: "GASEOSAS Y JUGOS", img_url: "", hidden: 0, parent_group: "bebidas" },

  // ========== CAFETERÍA ==========
  { id: 551, nombre: "Café solo", precio: 2500, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 552, nombre: "Café con leche", precio: 3000, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 553, nombre: "Cortado", precio: 2800, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 554, nombre: "Capuchino", precio: 3500, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 555, nombre: "Submarino", precio: 4000, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 556, nombre: "Té / Infusión", precio: 2500, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 557, nombre: "Medialunas (2 u)", precio: 3500, descripcion: "De grasa o manteca", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 558, nombre: "Tostado jamón y queso", precio: 5500, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 559, nombre: "Tostadas con mermelada", precio: 4000, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 560, nombre: "Yogur con granola", precio: 5000, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 561, nombre: "Tortilla de huevo", precio: 6000, descripcion: "", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
  { id: 562, nombre: "Jugo de naranja + medialunas", precio: 6500, descripcion: "Combo desayuno", tipo: "DESAYUNOS Y MERIENDAS", img_url: "", hidden: 0, parent_group: "cafeteria" },
];

// Aclaración visible junto al título de la sección (no es la descripción de un plato).
const SECTION_NOTES = {
  PRINCIPALES: "con papas fritas o ensalada",
};

// Premios de la bodega. No agregan platos ni cambian precios.
// menuId enlaza la medalla en la carta. match solo reconoce un Cabernet Franc Reserva si ya existe.
// Para cambiar un dibujo, reemplazá el archivo de medal (un solo path por premio).
const WINE_AWARDS = [
  {
    id: "guarda14",
    menuId: 508,
    lineKey: "awardGuarda",
    medal: "assets/medalla-gran-corte.webp",
    medalAlt: "medalGuardaAlt",
  },
  {
    id: "gilbert",
    match: "cabernet-franc-reserva",
    lineKey: "awardGilbert",
    image: "assets/vino-cabernet-franc.webp",
    medal: "assets/medalla-gilbert.webp",
    medalAlt: "medalGilbertAlt",
    medalDisc: true,
  },
];

const TAG_KEYS = {
  "para-compartir": "tagShare",
  recomendado: "tagRecommended",
};

const PARENT_GROUPS = [
  { id: "comidas", title: "Comidas" },
  { id: "bebidas", title: "Bebidas" },
  { id: "cafeteria", title: "Cafetería" },
];

// Número de WhatsApp del restaurante (formato internacional sin +)
const WHATSAPP_NUMBER = "5492994123456"; // ← CAMBIAR por el número real
