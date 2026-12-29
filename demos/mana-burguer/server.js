/**
 * Burger Delivery Mobile — Servidor Local (Zero Dependências)
 * Persiste pedidos, clientes, finanças e disponibilidade de itens em data/db.json.
 * Uso: node server.js (porta padrão 4182)
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 4182);
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp"
};

function ensureDb() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(
      DB_PATH,
      JSON.stringify(
        {
          nextOrderSeq: 1001,
          adminPin: "1234",
          unavailableItems: [],
          accounts: {},
          orders: [],
          expenses: [],
          supplyCosts: {}
        },
        null,
        2
      ),
      "utf-8"
    );
  }
}

function readDb() {
  ensureDb();
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    return {
      nextOrderSeq: Number(parsed.nextOrderSeq || 1001),
      adminPin: String(parsed.adminPin || "1234"),
      unavailableItems: Array.isArray(parsed.unavailableItems) ? parsed.unavailableItems : [],
      accounts: parsed.accounts || {},
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      supplyCosts: parsed.supplyCosts && typeof parsed.supplyCosts === "object" ? parsed.supplyCosts : {}
    };
  } catch {
    return {
      nextOrderSeq: 1001,
      adminPin: "1234",
      unavailableItems: [],
      accounts: {},
      orders: [],
      expenses: [],
      supplyCosts: {}
    };
  }
}

function writeDb(db) {
  ensureDb();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function normalizePhone(raw) {
  return String(raw || "").replace(/\D/g, "").slice(0, 11);
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;

  if (pathname === "/js/api-config.js") {
    res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" });
    res.end("window.__MANA_API__ = true;\n");
    return;
  }

  // API Pública: Disponibilidade do cardápio
  if (pathname === "/api/availability" && req.method === "GET") {
    const db = readDb();
    return sendJson(res, 200, { unavailableItems: db.unavailableItems });
  }

  // API Lojista: Salvar itens indisponíveis
  if (pathname === "/api/admin/availability" && req.method === "PUT") {
    try {
      const body = await parseBody(req);
      const db = readDb();
      if (String(body.pin || "") !== db.adminPin) {
        return sendJson(res, 401, { error: "PIN do lojista incorreto." });
      }
      const list = Array.isArray(body.unavailableItems)
        ? Array.from(new Set(body.unavailableItems.map(String)))
        : [];
      db.unavailableItems = list;
      writeDb(db);
      return sendJson(res, 200, { ok: true, unavailableItems: db.unavailableItems });
    } catch {
      return sendJson(res, 400, { error: "Erro ao salvar disponibilidade." });
    }
  }

  // API: Registrar novo pedido vindo do App Mobile
  if (pathname === "/api/orders" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const rawPhone = normalizePhone(body.phone);
      const phone = rawPhone.length >= 10 ? rawPhone : "00000000000";
      const name = String(body.customerName || "").trim();
      const items = Array.isArray(body.items) ? body.items : [];
      if (!name || items.length === 0) {
        return sendJson(res, 400, { error: "Nome e ao menos 1 item são obrigatórios." });
      }

      const db = readDb();
      const now = new Date().toISOString();
      const prev = db.accounts[phone];

      if (rawPhone.length >= 10) {
        db.accounts[phone] = {
          phone,
          name,
          address: body.address ? String(body.address).trim() : prev?.address || "",
          neighborhood: body.neighborhood ? String(body.neighborhood).trim() : prev?.neighborhood || "",
          reference: body.reference ? String(body.reference).trim() : prev?.reference || "",
          favorites: prev?.favorites || [],
          createdAt: prev?.createdAt || now,
          updatedAt: now
        };
      }

      const orderCode = `BD-${db.nextOrderSeq++}`;
      const allowedModes = ["delivery", "retirada", "mesa"];
      const mode = allowedModes.includes(body.mode) ? body.mode : "delivery";
      const order = {
        id: orderCode,
        phone: rawPhone || "",
        customerName: name,
        mode,
        address: String(body.address || "").trim(),
        neighborhood: String(body.neighborhood || "").trim(),
        reference: String(body.reference || "").trim(),
        payment: String(body.payment || "Pix"),
        changeFor: String(body.changeFor || "").trim(),
        notes: String(body.notes || "").trim(),
        items,
        subtotal: Number(body.subtotal || 0),
        serviceFee: Number(body.serviceFee || 0),
        status: "enviado",
        createdAt: now
      };

      db.orders.unshift(order);
      writeDb(db);

      return sendJson(res, 201, { order });
    } catch {
      return sendJson(res, 400, { error: "Erro ao registrar pedido." });
    }
  }

  if (pathname.startsWith("/api/orders/") && req.method === "PATCH") {
    try {
      const orderId = decodeURIComponent(pathname.replace("/api/orders/", ""));
      const body = await parseBody(req);
      const db = readDb();
      const order = db.orders.find((o) => o.id === orderId);
      if (!order) return sendJson(res, 404, { error: "Pedido não encontrado." });
      const allowed = ["enviado", "preparando", "saiu", "concluido", "cancelado"];
      if (allowed.includes(body.status)) {
        order.status = body.status;
        order.updatedAt = new Date().toISOString();
      }
      writeDb(db);
      return sendJson(res, 200, { order });
    } catch {
      return sendJson(res, 400, { error: "Dados inválidos." });
    }
  }

  if (pathname.startsWith("/api/orders/") && req.method === "DELETE") {
    const orderId = decodeURIComponent(pathname.replace("/api/orders/", ""));
    const db = readDb();
    const before = db.orders.length;
    db.orders = db.orders.filter((o) => o.id !== orderId);
    if (db.orders.length === before) return sendJson(res, 404, { error: "Pedido não encontrado." });
    writeDb(db);
    return sendJson(res, 200, { ok: true, id: orderId });
  }

  if (pathname === "/api/admin/overview" && req.method === "GET") {
    const db = readDb();
    const pin = parsedUrl.searchParams.get("pin") || "";
    if (pin !== db.adminPin) return sendJson(res, 401, { error: "PIN do lojista incorreto." });
    return sendJson(res, 200, {
      orders: db.orders,
      accounts: Object.values(db.accounts),
      unavailableItems: db.unavailableItems,
      nextOrderSeq: db.nextOrderSeq
    });
  }

  if (pathname === "/api/admin/pin" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const db = readDb();
      if (String(body.currentPin || "") !== db.adminPin) return sendJson(res, 401, { error: "PIN atual incorreto." });
      const nextPin = String(body.newPin || "").trim();
      if (nextPin.length < 4 || nextPin.length > 12) return sendJson(res, 400, { error: "O novo PIN deve ter entre 4 e 12 caracteres." });
      db.adminPin = nextPin;
      writeDb(db);
      return sendJson(res, 200, { ok: true });
    } catch {
      return sendJson(res, 400, { error: "Dados inválidos." });
    }
  }

  if (pathname === "/api/admin/finance" && req.method === "GET") {
    const db = readDb();
    const pin = parsedUrl.searchParams.get("pin") || "";
    if (pin !== db.adminPin) return sendJson(res, 401, { error: "PIN do lojista incorreto." });
    return sendJson(res, 200, { expenses: db.expenses, supplyCosts: db.supplyCosts });
  }

  if (pathname === "/api/admin/expenses" && req.method === "POST") {
    try {
      const body = await parseBody(req);
      const db = readDb();
      if (String(body.pin || "") !== db.adminPin) return sendJson(res, 401, { error: "PIN do lojista incorreto." });
      const exp = body.expense || {};
      const itemName = String(exp.itemName || "").trim();
      const totalCost = Number(exp.totalCost || 0);
      if (!itemName || !isFinite(totalCost) || totalCost <= 0) return sendJson(res, 400, { error: "Informe o nome e um valor válido." });
      const now = new Date().toISOString();
      const record = {
        id: exp.id ? String(exp.id) : `EXP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date: String(exp.date || now.slice(0, 10)).slice(0, 10),
        category: String(exp.category || "operacional"),
        supplyId: String(exp.supplyId || ""),
        itemName,
        qty: Math.max(0.01, Number(exp.qty || 1)),
        unit: String(exp.unit || "un").trim(),
        unitPrice: Number(exp.unitPrice || totalCost),
        totalCost: Number(totalCost.toFixed(2)),
        supplier: String(exp.supplier || "").trim(),
        payment: String(exp.payment || "Pix").trim(),
        notes: String(exp.notes || "").trim(),
        createdAt: exp.createdAt || now,
        updatedAt: now
      };
      const idx = db.expenses.findIndex((e) => e.id === record.id);
      if (idx !== -1) db.expenses[idx] = record;
      else db.expenses.unshift(record);
      writeDb(db);
      return sendJson(res, 200, { ok: true, expense: record, expenses: db.expenses });
    } catch {
      return sendJson(res, 400, { error: "Erro ao salvar despesa." });
    }
  }

  if (pathname.startsWith("/api/admin/expenses/") && req.method === "DELETE") {
    const expId = decodeURIComponent(pathname.replace("/api/admin/expenses/", ""));
    const db = readDb();
    const pin = parsedUrl.searchParams.get("pin") || "";
    if (pin !== db.adminPin) return sendJson(res, 401, { error: "PIN do lojista incorreto." });
    db.expenses = db.expenses.filter((e) => e.id !== expId);
    writeDb(db);
    return sendJson(res, 200, { ok: true, id: expId, expenses: db.expenses });
  }

  if (pathname === "/api/admin/supply-costs" && req.method === "PUT") {
    try {
      const body = await parseBody(req);
      const db = readDb();
      if (String(body.pin || "") !== db.adminPin) return sendJson(res, 401, { error: "PIN do lojista incorreto." });
      db.supplyCosts = body.supplyCosts && typeof body.supplyCosts === "object" ? body.supplyCosts : {};
      writeDb(db);
      return sendJson(res, 200, { ok: true, supplyCosts: db.supplyCosts });
    } catch {
      return sendJson(res, 400, { error: "Erro ao salvar custos." });
    }
  }

  let filePath = path.join(ROOT, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(ROOT, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Burger Delivery Mobile (Delivo) ativo em http://127.0.0.1:${PORT}`);
});
