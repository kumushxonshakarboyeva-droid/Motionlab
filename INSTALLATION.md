# MotionLab — o‘rnatish va ishga tushirish

## 1. Loyiha tuzilishi

- `index.html` — mavjud Mini App frontend.
- `backend/main.py` — FastAPI, Telegram sticker pack endpointi va Recraft proxy.
- `backend/requirements.txt` — Python kutubxonalari.
- `server.js` / `package.json` — avvalgi alohida Recraft backend; saqlab qo‘yilgan, lekin asosiy Render konfiguratsiyasi uni ishga tushirmaydi.

## 2. Render sozlamalari

Hozirgi ishlayotgan Render Web Service sozlamalarini saqlang:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

Environment Variables:
- `BOT_TOKEN` — BotFather tokeni (maxfiy).
- `BOT_USERNAME` — `MyMotionLab_bot` ( @ belgisiz).
- `MAX_INIT_AGE` — `86400`.
- `ALLOWED_ORIGINS` — Mini App joylashgan aniq origin. GitHub Pages bo‘lsa, masalan `https://USERNAME.github.io`.
- `RECRAFT_API_KEY` — ixtiyoriy, AI funksiyalari uchun Recraft API kaliti.

**BOT_TOKEN yoki RECRAFT_API_KEY ni HTML, GitHub repository yoki chatga yozmang.**
`.env.example` faqat namuna; unda haqiqiy maxfiy qiymatlar bo‘lmasligi kerak.

## 3. Frontend

`index.html` ichida `window.ML_BACKEND_URL` qiymati `https://motionlab.onrender.com` qilib saqlangan.
Frontendni GitHub Pages yoki boshqa HTTPS hostingga joylang. Render'dagi `ALLOWED_ORIGINS` qiymati frontendning haqiqiy originiga mos bo‘lishi shart.

## 4. Telegram Mini App

BotFather'da:
1. `@MyMotionLab_bot` ni tanlang.
2. Mini App / Main App yoki Menu Button sozlamasiga kiring.
3. HTTPS frontend URL manzilini kiriting.
4. Bot menyusidan Mini App'ni ochib sinang.

BotFather sozlamalari ushbu ZIP orqali avtomatik o‘zgarmaydi. Buni bot egasi qo‘lda bajaradi.

## 5. Tekshirish

Deploydan so‘ng:
- `https://motionlab.onrender.com/health`
- `https://motionlab.onrender.com/docs`

`/health` javobida `ok: true` va `telegram_configured: true` bo‘lishi kerak.
`/docs` da `/api/create-sticker-pack`, `/api/generate-letter` va `/api/stickers/generate-texture` ko‘rinadi.

Recraft AI ishlashi uchun Render'da `RECRAFT_API_KEY` bo‘lishi, kalit faol va hisobda kredit mavjud bo‘lishi kerak. AI endpointlari ham Telegram `initData` HMAC tekshiruvidan o‘tadi; Mini App Telegram ichidan ochilishi shart.

## 6. Hozircha ulanmagan funksiyalar — muhim

Quyidagi API yo‘llari hozircha 501 (Not Implemented) qaytaradi. Ular ataylab shunday belgilandi: foydalanuvchiga ishlamayotgan funksiyani muvaffaqiyatli deb ko‘rsatmaslik uchun.

- `/api/bg/remove` — rasm fonini olib tashlash. `rembg` yoki tashqi AI xizmati kerak.
- `/api/video/bg/remove` — video fonini olib tashlash. FFmpeg va segmentatsiya/chroma-key xizmati kerak.
- `/api/stickers/upload` — eski yakka PNG yuklash oqimi.
- `/api/stickers/upload-animated` — PNG kadrlarni shaffof VP9 WEBM ga aylantirish.
- `/api/sets/*` — to‘plamlarni ro‘yxatlash/nusxalash/birlashtirish uchun doimiy ma’lumotlar bazasi va alohida Telegram integratsiyasi kerak.

Telegram Bot API botga foydalanuvchining barcha mavjud sticker to‘plamlarini umumiy ro‘yxat qilib olish imkonini bermaydi. Shu sababli to‘plamlar boshqaruvi uchun ilova ichida o‘z ma’lumotlar bazasi zarur.

## 7. WEBM / Telegram video sticker cheklovlari

Mini App'dagi asosiy Motion eksporti brauzer `MediaRecorder` orqali WEBM yaratadi. Hozirgi kod shaffof eksportni bloklaydi, chunki brauzer yozuvi VP9 alpha kanalini ishonchli saqlashi kafolatlanmagan.

Backend pack endpointi:
- `.webm` kengaytmasini tekshiradi;
- WEBM konteyner imzosini tekshiradi;
- har bir faylni 256 KB bilan cheklaydi;
- Telegram `createNewStickerSet` metodiga `format=video` bilan yuboradi;
- Telegram qaytargan xatoni foydalanuvchiga uzatadi.

Ammo faylning 512×512 o‘lchami, 3 soniyadan oshmasligi va haqiqiy alpha kanalini backend to‘liq tekshirmaydi. Yakuniy qabul Telegram API tomonidan belgilanadi. Shaffof animatsiya uchun server-side FFmpeg VP9 alpha eksporti keyingi alohida bosqich bo‘ladi.

100×100 emoji eksporti hozircha lokal eksport sifatida qaraladi; bu kod custom emoji sticker pack yaratishni amalga oshirmaydi.

## 8. Mahalliy ishga tushirish (ixtiyoriy)

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

`.env.example` ni `.env` ga nusxalab, maxfiy qiymatlarni faqat lokal sinov uchun kiriting.
