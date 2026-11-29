const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "books-data.json");
const PUBLIC = path.join(__dirname, "public");
// Set ADMIN_TOKEN on any public deploy; local runs work without it.
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

app.use(express.json({ limit: "10mb" }));
app.use(express.static(PUBLIC));

const CATS = {
  dhiirigalin: "Dhiirigalin",
  qiso: "Qisooyin",
  taariikh: "Taariikh",
  jeceyl: "Jacayl",
  dhaqan: "Dhaqan",
  akhris: "Akhris",
  fanka: "Fanka",
  luuqad: "Luuqada",
  suugaan: "Suugaanta",
  diin: "Diin",
  afcarabi: "AfCarabi",
  ganacsi: "Ganacsiga",
  caafimaad: "Caafimaadka",
  top: "Top 20"
};

const LINKS = {
  telegram: [
    ["Buugaagta & PDF", "https://t.me/somalibooks"],
    ["Audio Library", "https://t.me/audiosomalilibrary"],
    ["Somali Audio", "https://t.me/Somali_Audio"],
    ["Library Guud", "https://t.me/Somalilibrary"],
    ["TUSMOBOOK", "https://t.me/TUSMOBOOK"],
    ["English 1", "https://t.me/Somalienglish1"],
    ["Carabi", "https://t.me/Somaliarabic"],
    ["📥 How to download", "https://t.me/somalibooks/4869"],
    ["💬 Caawimo — @Mfaratoon", "https://t.me/Mfaratoon"]
  ],
  web: [
    ["Somali Library (Substack)", "https://somalilibrary.substack.com"],
    ["Dhegeyso Buug (Substack)", "https://dhegeysobuug.substack.com"],
    ["YouTube @AISOMALI", "https://www.youtube.com/@AISOMALI"],
    ["Bot @baadhisbuugbot", "https://t.me/baadhisbuugbot"]
  ]
};

function load() {
  try {
    const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch (err) {
    return [];
  }
}

function save(list) {
  fs.writeFileSync(DATA, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) return next();
  const sent = req.get("x-admin-token") || req.query.token || "";
  if (sent !== ADMIN_TOKEN) return res.status(401).json({ error: "token khaldan" });
  next();
}

function normalize(book) {
  return {
    id: book.id || "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    title: String(book.title || "").trim(),
    link: String(book.link || "").trim(),
    category: String(book.category || "akhris").trim(),
    type: String(book.type || "pdf").trim(),
    source: book.source ? String(book.source) : null
  };
}

app.get("/api/books", (req, res) => {
  const q = String(req.query.q || "").toLowerCase().trim();
  const cat = String(req.query.category || "").trim();
  let list = load();
  if (cat) list = list.filter((b) => b.category === cat);
  if (q) {
    list = list.filter(
      (b) =>
        (b.title || "").toLowerCase().includes(q) ||
        (b.link || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q) ||
        (b.source || "").toLowerCase().includes(q)
    );
  }
  res.json({ count: list.length, books: list });
});

app.get("/api/categories", (req, res) => {
  const list = load();
  const counts = {};
  list.forEach((b) => {
    const c = b.category || "akhris";
    counts[c] = (counts[c] || 0) + 1;
  });
  res.json({
    categories: Object.keys(CATS).map((id) => ({ id, label: CATS[id], count: counts[id] || 0 })),
    links: LINKS,
    total: list.length
  });
});

app.post("/api/books", requireAdmin, (req, res) => {
  const book = normalize(req.body || {});
  if (!book.title || !book.link) return res.status(400).json({ error: "title iyo link waa qasab" });
  const list = load();
  list.push(book);
  save(list);
  res.json({ success: true, book, total: list.length });
});

app.post("/api/import", requireAdmin, (req, res) => {
  const incoming = Array.isArray(req.body) ? req.body : (req.body && req.body.books) || [];
  if (!incoming.length) return res.status(400).json({ error: "liis madhan" });
  const list = load();
  const seen = new Set(list.map((b) => b.link));
  let added = 0;
  incoming.forEach((raw) => {
    const b = normalize(raw);
    if (!b.title || !b.link || seen.has(b.link)) return;
    seen.add(b.link);
    list.push(b);
    added += 1;
  });
  save(list);
  res.json({ success: true, added, skipped: incoming.length - added, total: list.length });
});

app.delete("/api/books/:id", requireAdmin, (req, res) => {
  const list = load();
  const next = list.filter((b) => b.id !== req.params.id);
  if (next.length === list.length) return res.status(404).json({ error: "ma jiro" });
  save(next);
  res.json({ success: true, total: next.length });
});

app.get("/admin", (req, res) => res.sendFile(path.join(PUBLIC, "admin.html")));
app.get("/", (req, res) => res.sendFile(path.join(PUBLIC, "index.html")));
app.get("/health", (req, res) => res.json({ ok: true, books: load().length }));

app.listen(PORT, () => {
  console.log("Baadhis buug — http://localhost:" + PORT + "/");
  console.log("Admin        — http://localhost:" + PORT + "/admin");
  console.log("Books: " + load().length + " | admin token: " + (ADMIN_TOKEN ? "required" : "off (local)"));
});
