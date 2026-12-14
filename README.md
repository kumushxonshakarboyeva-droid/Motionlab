# MotionLab

Telegram Mini App. Bo‘limlar: **Motion**, **Emoji** (Grid + Emoji Title bitta menyuda, ikki ustun), **Logo Animation**, **Font**.

## Tuzilma

```
index.html            sahifa skeleti (bosh sahifa + bo‘limlar markupi)
config.js             backend (Railway) manzili — faqat shu qatorni o‘zgartiring
css/
  base.css            umumiy: ranglar, forma elementlari, tugmalar, pack maydonlari
  home.css            bosh sahifa kartalari
  motion.css          Motion: preview, timeline, panel
  emoji.css           Emoji menyusi: ikki ustun / telefonda almashtirgich
  font.css            Font mini-ilova
js/
  common.js           backend manzili, mlFetch, mlCreateEmojiPack (umumiy)
  motion.js           Motion (effektlar, eksport, sticker pack)
  emoji-grid.js       Emoji menyusi, 1-ustun: Grid (rasm / video kadri / animatsiyali matn)
  emoji-title.js      Emoji menyusi, 2-ustun: Emoji Title
  emoji-menu.js       ikki ustunni boshqarish
  logo-animation.js   Logo Animation (360° aylanish)
  font.js             Font (PNG va animatsiyali harf)
  navigation.js       bosh sahifa <-> bo‘limlar
backend/              FastAPI (Railway): main.py, validators.py, Dockerfile, ...
```

## Joylash

- **Frontend (GitHub Pages):** `index.html`, `config.js`, `css/`, `js/` papkalarini repo ildiziga qo‘ying.
- **Backend (Railway):** `backend/` papkasini deploy qiling (Dockerfile bor, ffmpeg o‘rnatiladi).
  Variables: `BOT_TOKEN`, `BOT_USERNAME`, `ALLOWED_ORIGINS=https://LOGIN.github.io`, ixtiyoriy `RECRAFT_API_KEY`.
- BotFather’da Mini App URL’ini GitHub Pages manziliga qo‘ying.
- Tekshirish: `<backend>/health` → `telegram_configured: true`, `ffmpeg: true`.

## Emoji to‘plamlari

Grid va Emoji Title bo‘laklarni 100×100 qilib, bitta so‘rovda **custom emoji** to‘plami sifatida yaratadi
(`sticker_type=custom_emoji`). Animatsiyali bo‘laklar serverda shaffof VP9 WebM qilinadi, shuning uchun
animatsiyali rejim va to‘plam yaratish faqat Telegram ichida ishlaydi. Custom emojini matnda ishlatish Telegram Premium talab qiladi.

## Backend endpointlari

| Endpoint | Kim ishlatadi |
|---|---|
| `POST /api/create-sticker-pack` | Motion, Grid, Emoji Title (butun to‘plam bir so‘rovda; `custom_emoji` yoki oddiy) |
| `POST /api/render/transparent-webm` | Motion, Grid (kadrlar → shaffof VP9 WebM, 100 yoki 512 px) |
| `POST /api/stickers/upload` | Font PNG (bitta 512 px statik stiker qo‘shadi, to‘plam bo‘lmasa yaratadi) |
| `POST /api/stickers/upload-video` | Logo Animation, Font animatsiya (brauzer WebM’ini FFmpeg bilan 512×512 VP9 ≤3 s ≤256 KB ga keltirib, to‘plamga qo‘shadi) |
| `POST /api/generate-letter` | Font AI (Recraft) |
