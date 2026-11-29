<div align="center">

# 📚 Baadhis Buug

**Buugaagta Soomaaliyeed — hal bog oo la baadhayo + Telegram bot.**

[![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![Telegraf](https://img.shields.io/badge/Telegraf-4-26A5E4?style=flat-square&logo=telegram&logoColor=white)](https://telegraf.js.org)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](Dockerfile)

[Bot](https://t.me/baadhisbuugbot) · [YouTube](https://www.youtube.com/channel/UC7OY_kBXf3Xr8aDZoc6tXZQ) · [Substack](https://somalilibrary.substack.com) · [GitHub](https://github.com/Faratoon)

![Baadhis Buug](docs/screenshot.png)

</div>

---

## Waxa uu yahay

Mid keliya oo buugaagta Soomaaliyeed lagu baadho: **web app** casri ah (search + qaybo + admin panel) iyo **Telegram bot** isla xogtaas akhriya.

- **304 buug** oo 12 qaybood ah — PDF, audio, video iyo collections
- **Baadhis degdeg ah** — magac, qayb ama link
- **Admin panel** — ku dar / tirtir / import JSON (token leh marka la deploy-gareeyo)
- **Bot** — menu is hoos taga, `⬅️ Dib` walba, 8 buug/bog

---

## Qaybaha hadda

| Qayb | Buug | Qayb | Buug |
|---|---:|---|---:|
| **Diin** | **52** | **Top / ugu akhriska** | **50** |
| Qisooyin | 38 | Suugaanta | 35 |
| Dhiirigalin | 28 | Luuqada | 24 |
| Jacayl | 24 | AfCarabi | 20 |
| Ganacsiga | 20 | Caafimaadka | 8 |
| Akhris | 5 | Fanka / Taariikh / Dhaqan | — |

**Wadarta: 304 buug**

---

## Quick start

```bash
git clone https://github.com/Faratoon/baadhisbot.git
cd baadhisbot
npm install

cp env.example .env      # BOT_TOKEN geli
node server.js           # web  -> http://localhost:3000
node telegram-bot.js     # bot  -> @baadhisbuugbot
```

Windows: `start-web.bat` (web) iyo `start-bot.bat` (bot).

### `.env`

```ini
TELEGRAM_BOT_TOKEN=123456:ABC...
PORT=3000
# ADMIN_TOKEN=...        # qasab marka public la deploy-gareeyo
```

---

## Bogga

| Bog | Wax |
|---|---|
| `/` | Baadhista: search, chips qaybaha, kaarar buug, links Telegram/Web |
| `/admin` | Admin panel: ku dar, tirtir, import JSON, filter |

**Admin token:** haddii `ADMIN_TOKEN` la dhigay (deploy), `/admin` wuxuu weydiinayaa token-ka — session kaliya ayuu ku keydsadaa.

---

## Bot — @baadhisbuugbot

```
📚 Buugaagta   🎧 Audio
🔎 Baadh       🔗 Links
🌐 Web         ℹ️ Caawin
```

- Buugaagta → qayb (2 column) → buug kasta (8/bog, ⬅️➡️)
- `⬅️ Dib` iyo `🏠 Menu` mar walba
- Qor magac kasta (≥2 xaraf) → natiijooyin

Amarro: `/start` `/menu` `/buugaagta` `/audiobooks` `/baadh` `/links` `/help`

---

## Xogta — `books-data.json`

```json
{
  "id": "b_jc1",
  "title": "Shil Jacayl",
  "link": "https://t.me/somalibooks/7414",
  "category": "jeceyl",
  "type": "pdf",
  "source": "somalibooks"
}
```

- `category`: `dhiirigalin` `akhris` `qiso` `jeceyl` `luuqad` `suugaan` `diin` `afcarabi` `ganacsi` `caafimaad` `fanka` `taariikh` `dhaqan` `top`
- `type`: `pdf` `audio` `video` `collection` `guide`
- `title` + `link` ayaa qasab; links-ka horey u jiray import-ku wuu boodaa

Template: [`links-template.json`](links-template.json)

**Import:** admin panel → *Import badan (JSON)*, ama:

```bash
curl -X POST http://localhost:3000/api/import \
  -H "Content-Type: application/json" -H "x-admin-token: $ADMIN_TOKEN" \
  -d @links.json
```

---

## Deploy

```bash
docker build -t baadhis-buug .
docker run -p 3000:3000 -e ADMIN_TOKEN=secret baadhis-buug
```

ama `render.yaml` (Render, free): `ADMIN_TOKEN` si otomaatig ah ayaa loo abuuraa.

> Render free wuxuu leeyahay filesystem ephemeral — admin-ka waxaad ku dartaa waxay lumaan deploy cusub. Edit-ka local ku samee, kadib push.

---

## Qaab-dhismeedka

```
baadhisbot/
├── server.js            # Express: API + bog + admin
├── telegram-bot.js      # Telegraf bot (menu, search, pagination)
├── books-data.json      # xogta buugaagta (304)
├── links-template.json  # qaabka import-ka
├── public/
│   ├── index.html       # bogga (neon theme, data-driven)
│   └── admin.html       # admin panel
├── docs/screenshot.png
├── Dockerfile · render.yaml · start-web.bat · start-bot.bat
└── _archive/            # faylal hore (ma jiraan repo-ga)
```

---

## Follow

<p>
  <a href="https://www.youtube.com/channel/UC7OY_kBXf3Xr8aDZoc6tXZQ"><img alt="YouTube" src="https://img.shields.io/badge/YouTube-ISBAR%20AI%20Af--Soomaali-FF0000?style=flat-square&logo=youtube&logoColor=white"></a>
  <a href="https://somalilibrary.substack.com"><img alt="Substack" src="https://img.shields.io/badge/Substack-Somali%20Library-FF6719?style=flat-square&logo=substack&logoColor=white"></a>
  <a href="https://github.com/Faratoon"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-Faratoon-181717?style=flat-square&logo=github&logoColor=white"></a>
</p>
