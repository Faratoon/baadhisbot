const { Telegraf, Markup } = require("telegraf");
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const https = require("https");
const dns = require("dns");

let ALL = [];
try {
  ALL = JSON.parse(fs.readFileSync(path.join(__dirname, "books-data.json"), "utf-8"));
} catch (e) {
  console.error("books-data.json lama akhrin karin:", e.message);
}

const CATS = {
  dhiirigalin: "Dhiirigalin",
  akhris: "Akhris",
  fanka: "Fanka",
  qiso: "Qisooyin",
  jeceyl: "Jacayl",
  luuqad: "Luuqada",
  suugaan: "Suugaanta",
  diin: "Diin",
  afcarabi: "AfCarabi",
  ganacsi: "Ganacsiga",
  caafimaad: "Caafimaadka",
  taariikh: "Taariikh",
  dhaqan: "Dhaqan",
  top: "Top 20"
};

const CHANNELS = [
  ["@somalibooks", "https://t.me/somalibooks"],
  ["@audiosomalilibrary", "https://t.me/audiosomalilibrary"],
  ["@Somali_Audio", "https://t.me/Somali_Audio"],
  ["@Somalilibrary", "https://t.me/Somalilibrary"],
  ["@TUSMOBOOK", "https://t.me/TUSMOBOOK"],
  ["@Somalienglish1", "https://t.me/Somalienglish1"],
  ["@Somaliarabic", "https://t.me/Somaliarabic"]
];

const WEB = [
  ["🌐 Substack — Somali Library", "https://somalilibrary.substack.com"],
  ["🌐 Substack — Dhegeyso Buug", "https://dhegeysobuug.substack.com"],
  ["▶️ YouTube — @AISOMALI", "https://www.youtube.com/@AISOMALI"]
];

const PAGE = 8;

// WSL's IPv6 route to api.telegram.org hangs, so pin requests to IPv4.
const tgAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 10000,
  lookup: (host, opts, cb) => dns.lookup(host, { ...opts, family: 4 }, cb)
});

const token = process.env.TELEGRAM_BOT_TOKEN;
const bot = token ? new Telegraf(token, { telegram: { agent: tgAgent } }) : null;

const byCat = (cat) => ALL.filter((b) => b.category === cat);
const catsWithBooks = () => Object.keys(CATS).filter((c) => byCat(c).length);

function search(q) {
  const needle = q.toLowerCase().trim();
  if (needle.length < 2) return [];
  return ALL.filter(
    (b) =>
      (b.title || "").toLowerCase().includes(needle) ||
      (b.link || "").toLowerCase().includes(needle) ||
      (b.category || "").toLowerCase().includes(needle) ||
      (b.source || "").toLowerCase().includes(needle)
  );
}

// ---------- menus ----------
const backRow = (to) => [Markup.button.callback("⬅️ Dib", to || "m")];

function mainMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.callback("📚 Buugaagta", "cat"), Markup.button.callback("🎧 Audio", "a")],
    [Markup.button.callback("🔎 Baadh", "s"), Markup.button.callback("🔗 Links", "l")],
    [Markup.button.callback("🌐 Web", "w"), Markup.button.callback("ℹ️ Caawin", "h")],
    [Markup.button.url("📥 Sida buug loo dajiyo", DOWNLOAD_URL)]
  ]);
}

function catsMenu() {
  const cats = catsWithBooks();
  const rows = [];
  for (let i = 0; i < cats.length; i += 2) {
    rows.push(
      cats.slice(i, i + 2).map((c) =>
        Markup.button.callback(CATS[c] + " (" + byCat(c).length + ")", "c:" + c + ":0")
      )
    );
  }
  rows.push(backRow("m"));
  return Markup.inlineKeyboard(rows);
}

function listMenu(cat, page) {
  const books = byCat(cat);
  const pages = Math.max(1, Math.ceil(books.length / PAGE));
  const p = Math.min(Math.max(0, page), pages - 1);
  const rows = [];
  books.slice(p * PAGE, p * PAGE + PAGE).forEach((b, i) => {
    rows.push([Markup.button.url((p * PAGE + i + 1) + ". " + b.title, b.link)]);
  });
  if (pages > 1) {
    const nav = [];
    if (p > 0) nav.push(Markup.button.callback("⬅️", "c:" + cat + ":" + (p - 1)));
    nav.push(Markup.button.callback(p + 1 + "/" + pages, "noop"));
    if (p < pages - 1) nav.push(Markup.button.callback("➡️", "c:" + cat + ":" + (p + 1)));
    rows.push(nav);
  }
  rows.push([Markup.button.callback("⬅️ Dib", "cat"), Markup.button.callback("🏠 Menu", "m")]);
  return Markup.inlineKeyboard(rows);
}

function listText(cat, page) {
  const books = byCat(cat);
  const pages = Math.max(1, Math.ceil(books.length / PAGE));
  const p = Math.min(Math.max(0, page), pages - 1);
  return "📚 " + CATS[cat] + " — " + books.length + " buug" + (pages > 1 ? " (bog " + (p + 1) + "/" + pages + ")" : "") + "\n\nTaabo magaca buugga:";
}

function audioMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.url("🎧 @audiosomalilibrary", "https://t.me/audiosomalilibrary")],
    [Markup.button.url("🎧 @Somali_Audio", "https://t.me/Somali_Audio")],
    [Markup.button.url("📚 @somalibooks", "https://t.me/somalibooks")],
    [Markup.button.callback("⬅️ Dib", "m")]
  ]);
}

const AUDIO_TEXT =
  "🎧 Dhegeysiga buugaagta\n\n" +
  "Audio-yada oo dhan waxaa laga helaa channel-yadan. Taabo mid ka mid ah:";

function linksMenu() {
  const rows = CHANNELS.map(([name, url]) => [Markup.button.url(name, url)]);
  rows.push([Markup.button.callback("⬅️ Dib", "m")]);
  return Markup.inlineKeyboard(rows);
}

const LINKS_TEXT = "🔗 Channel-yada Telegram\n\nKu biir channel-yada buugaagta iyo audio-ga:";

function webMenu() {
  const rows = WEB.map(([name, url]) => [Markup.button.url(name, url)]);
  rows.push([Markup.button.callback("⬅️ Dib", "m")]);
  return Markup.inlineKeyboard(rows);
}

const WEB_TEXT = "🌐 Websaytyada\n\nQoraalo iyo fiidiyowyo cusub:";

const DOWNLOAD_URL = "https://t.me/somalibooks/4869";

const CONTACT_URL = "https://t.me/Mfaratoon";

function helpMenu() {
  return Markup.inlineKeyboard([
    [Markup.button.url("📥 Sida buug loo dajiyo", DOWNLOAD_URL)],
    [Markup.button.url("💬 Caawimo — @Mfaratoon", CONTACT_URL)],
    [Markup.button.callback("⬅️ Dib", "m")]
  ]);
}

const HELP_TEXT =
  "ℹ️ Caawin\n\n" +
  "📥 Sida buug loo dajiyo: taabo badhanka hoose.\n\n" +
  "📚 Buugaagta — dooro qayb, kadib buug\n" +
  "🎧 Audio — channel-yada dhegeysiga\n" +
  "🔎 Baadh — qor magaca buugga\n" +
  "🔗 Links / 🌐 Web — channel iyo websayt\n\n" +
  "Amarro: /bilow /menu /buugaag /baadh /dhegeysobuug /links /dajin /caawin\n\n" +
  "💬 Caawimo & xidhiidh\n" +
  "Wixii ku adkaada, caawimo u baahan tahay, ama aad rabto inaad repo-gan deploy-gareyso — la xidhiidh @Mfaratoon:\n" +
  "👉 https://t.me/Mfaratoon";

function welcomeText() {
  return (
    "👋 Ku soo dhawoow @baadhisbuugbot!\n\n" +
    "📚 " + ALL.length + " buug Soomaaliyeed · " + catsWithBooks().length + " qaybood\n" +
    "PDF · audio · collections · links\n\n" +
    "Waxaad halkan ka heli kartaa:\n" +
    "📖 Buugaagta qayb kasta (Dhiirigalin, Jacayl, Qisooyin, Luuqada, Suugaanta, Diin, AfCarabi, Ganacsiga, Caafimaadka, Top…)\n" +
    "🎧 Audio channels\n" +
    "🔎 Baadhis — magac, qayb ama link\n" +
    "📥 Sida buug loo dajiyo\n" +
    "🔗 Channel-yada Telegram\n\n" +
    "Taabo badhanka hoose, ama qor:\n" +
    "💬 Caawimo: @Mfaratoon\n" +
    "/bilow · /buugaag · /baadh · /caawin"
  );
}

// ---------- helpers ----------
async function show(ctx, text, keyboard) {
  // Always answer the callback, otherwise the button keeps spinning and looks dead.
  if (ctx.callbackQuery) await ctx.answerCbQuery().catch(() => {});
  const opts = { reply_markup: keyboard, link_preview_options: { is_disabled: true } };
  try {
    if (ctx.callbackQuery) await ctx.editMessageText(text, opts);
    else await ctx.reply(text, opts);
  } catch (err) {
    // "message is not modified" is harmless; anything else falls back to a fresh message.
    if (String(err.description || err.message).includes("not modified")) return;
    await ctx.reply(text, opts).catch(() => {});
  }
}

function attach(b) {
  const downloadScreen = (ctx) =>
    ctx.reply("📥 Sida buug loo dajiyo\n\nTaabo badhanka hoose, kadib raac tilmaamaha:", {
      reply_markup: Markup.inlineKeyboard([
        [Markup.button.url("📥 How to download", DOWNLOAD_URL)],
        [Markup.button.callback("⬅️ Dib", "m")]
      ])
    });
  const welcome = (ctx) => show(ctx, welcomeText(), mainMenu());
  const cats = (ctx) => show(ctx, "📚 Dooro qaybta:", catsMenu());
  const audio = (ctx) => show(ctx, AUDIO_TEXT, audioMenu());
  const linksScreen = (ctx) => show(ctx, LINKS_TEXT, linksMenu());
  const helpScreen = (ctx) => show(ctx, HELP_TEXT, helpMenu());
  const searchPrompt = (ctx) => ctx.reply("🔎 Qor magaca buugga (ugu yaraan 2 xaraf):\nTusaale: Bilowga");

  const COMMANDS = {
    bilow: welcome,
    start: welcome,
    menu: welcome,
    jooji: welcome,
    cancel: welcome,
    buugaag: cats,
    buugaagta: cats,
    baadh: searchPrompt,
    dhegeysobuug: audio,
    audiobooks: audio,
    links: linksScreen,
    dajin: downloadScreen,
    download: downloadScreen,
    caawin: helpScreen,
    help: helpScreen
  };
  Object.keys(COMMANDS).forEach((cmd) => b.command(cmd, COMMANDS[cmd]));

  b.action("m", (ctx) => show(ctx, welcomeText(), mainMenu()));
  b.action("cat", (ctx) => show(ctx, "📚 Dooro qaybta:", catsMenu()));
  b.action("a", (ctx) => show(ctx, AUDIO_TEXT, audioMenu()));
  b.action("l", (ctx) => show(ctx, LINKS_TEXT, linksMenu()));
  b.action("w", (ctx) => show(ctx, WEB_TEXT, webMenu()));
  b.action("h", (ctx) => show(ctx, HELP_TEXT, helpMenu()));
  b.action("s", (ctx) => show(ctx, "🔎 Qor magaca buugga (ugu yaraan 2 xaraf):\nTusaale: Bilowga", helpMenu()));
  b.action("noop", (ctx) => ctx.answerCbQuery().catch(() => {}));

  b.action(/^c:([a-z]+):(\d+)$/, (ctx) => {
    const cat = ctx.match[1];
    const page = Number(ctx.match[2]);
    if (!CATS[cat] || !byCat(cat).length) return show(ctx, "Qaybtaan waa madhan.", catsMenu());
    return show(ctx, listText(cat, page), listMenu(cat, page));
  });

  b.on("text", (ctx) => {
    const text = ctx.message.text || "";
    if (text.startsWith("/")) return;
    const results = search(text);
    if (!results.length) {
      return ctx.reply('🔎 "' + text + '"\nWaxba lama helin.\nTijaabo: Bilowga, Jacayl, Luuqada', {
        reply_markup: helpMenu(),
        link_preview_options: { is_disabled: true }
      });
    }
    const lines = results.slice(0, 10).map((b, i) => i + 1 + ". " + b.title + "\n" + b.link);
    const more = results.length > 10 ? "\n\n... iyo " + (results.length - 10) + " kuwo kale" : "";
    return ctx.reply("🔎 " + results.length + " natiijo:\n\n" + lines.join("\n\n") + more, {
      reply_markup: helpMenu(),
      link_preview_options: { is_disabled: true }
    });
  });

  b.catch((err, ctx) => {
    console.error("[error]", err.description || err.message);
    ctx.answerCbQuery("Cilad: " + (err.description || err.message)).catch(() => {});
  });

  b.use((ctx, next) => {
    const what = ctx.callbackQuery ? "cb " + ctx.callbackQuery.data : (ctx.message && ctx.message.text) || ctx.updateType;
    console.log("[update]", ctx.update.update_id, what);
    return next();
  });
}

function launch(b) {
  function tgClose() {
    return new Promise((resolve) => {
      const req = https.request(
        { hostname: "api.telegram.org", path: "/bot" + token + "/close", method: "POST", agent: tgAgent },
        (res) => { res.resume(); res.on("end", resolve); }
      );
      req.on("error", resolve);
      req.setTimeout(8000, () => { req.destroy(); resolve(); });
      req.end();
    });
  }

  (async () => {
    await tgClose();
    for (let attempt = 1; ; attempt++) {
      try {
        await b.launch({}, () => console.log("Bot started (long polling) — books: " + ALL.length));
        console.log("Polling stopped");
        return;
      } catch (err) {
        const fatal = err.response && err.response.error_code === 401;
        console.error("Launch failed (" + attempt + "): " + (err.code || err.message));
        if (fatal) throw err;
        await new Promise((r) => setTimeout(r, Math.min(attempt, 10) * 3000));
      }
    }
  })();

  process.once("SIGINT", () => b.stop("SIGINT"));
  process.once("SIGTERM", () => b.stop("SIGTERM"));
}

if (require.main === module) {
  if (!token) {
    console.error("TELEGRAM_BOT_TOKEN ma jiro .env");
    process.exit(1);
  }
  attach(bot);
  launch(bot);
}

module.exports = { welcomeText, mainMenu, catsMenu, listMenu, listText, audioMenu, linksMenu, webMenu, helpMenu, search, CATS, byCat, catsWithBooks };
