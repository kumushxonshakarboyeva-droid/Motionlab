# MotionLab — o‘rnatish va ishga tushirish

## 1. Loyiha tuzilishi

- `index.html` — mavjud Mini App frontend.
- `backend/main.py` — FastAPI, Telegram sticker pack endpointi va Recraft proxy.
- `backend/requirements.txt` — Python kutubxonalari.
- `server.js` / `package.json` — avvalgi alohida Recraft backend; saqlab qo‘yilgan, lekin asosiy Render konfiguratsiyasi uni ishga tushirmaydi.

## 2. Render sozlamalari

Hozirgi Render Web Service sozlamalarini saqlang:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- `backend/apt.txt` ichida `ffmpeg` paketi ko‘rsatilgan; Render'da Root Directory aynan `backend` bo‘lishi kerak.

Environment Variables:
- `BOT_TOKEN` — BotFather tokeni (maxfiy).
- `BOT_USERNAME` — `MyMotionLab_bot` ( @ belgisiz).
- `MAX_INIT_AGE` — `86400`.
- `ALLOWED_ORIGINS` — Mini App joylashgan aniq origin. GitHub Pages bo‘lsa, masalan `https://USERNAME.github.io`.
- `RECRAFT_API_KEY` — ixtiyoriy, AI funksiyalari uchun Recraft API kaliti.

**BOT_TOKEN yoki RECRAFT_API_KEY ni HTML, GitHub repository yoki chatga yozmang.**
`.env.example` faqat namuna; unda haqiqiy maxfiy qiymatlar bo‘lmasligi kerak.

## 3. Frontend

Backend manzili `config.js` faylida (`window.ML_BACKEND_URL`). Railway manzilingizni shu yerga yozing; `index.html` ni tahrirlash shart emas.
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
- `<backend-manzil>/health`
- `<backend-manzil>/docs`

`/health` javobida `ok: true` va `telegram_configured: true` bo‘lishi kerak.
`/docs` da `/api/create-sticker-pack`, `/api/generate-letter` va `/api/stickers/generate-texture` ko‘rinadi.

Recraft AI ishlashi uchun Render'da `RECRAFT_API_KEY` bo‘lishi, kalit faol va hisobda kredit mavjud bo‘lishi kerak. AI endpointlari ham Telegram `initData` HMAC tekshiruvidan o‘tadi; Mini App Telegram ichidan ochilishi shart.

## 6. Shaffof VP9 WEBM sinov endpointi

`POST /api/render/transparent-webm` PNG kadrlarni serverda FFmpeg + libvpx-vp9 orqali WEBM faylga aylantiradi. Sticker muharriridagi animatsion eksport endi shu endpointga ulanadi va javobni foydalanuvchiga `.webm` sifatida yuklaydi. Bu bosqich hali Telegram sticker pack'iga avtomatik qo‘shmaydi.

Multipart maydonlari: takrorlanuvchi `frames` (512×512 PNG), `fps` (1–60) va `frameCount`. Telegram `initData` esa `X-Telegram-Init-Data` HTTP headerida yuboriladi va serverda HMAC orqali tekshiriladi. Serverda `ffmpeg` hamda `libvpx-vp9` encoderi bo‘lishi shart. Deploy muhitida `ffmpeg -hide_banner -encoders` bilan encoder mavjudligini tekshiring; bo‘lmasa endpoint 503 qaytaradi. Chiqish 256 KB bilan cheklanadi.

Muhim: lokal API integratsion sinovida 75 ta 512×512 PNG kadrdan 2.5 soniyalik VP9 WEBM yaratildi. `ffprobe` codec=vp9 va `ALPHA_MODE=1` ni tasdiqladi; `libvpx-vp9` dekoderi orqali alpha kanalida shaffof piksellar (0) va to‘liq ko‘rinadigan piksellar (255) tekshirildi. Telegram ichidagi haqiqiy pack yaratish hali sinovdan o‘tkazilishi kerak.

## 7. Hozircha ulanmagan funksiyalar — muhim

Quyidagi API yo‘llari hozircha 501 (Not Implemented) qaytaradi. Ular ataylab shunday belgilandi: foydalanuvchiga ishlamayotgan funksiyani muvaffaqiyatli deb ko‘rsatmaslik uchun.

- `/api/bg/remove` — rasm fonini olib tashlash. `rembg` yoki tashqi AI xizmati kerak.
- `/api/video/bg/remove` — video fonini olib tashlash. FFmpeg va segmentatsiya/chroma-key xizmati kerak.
- `/api/stickers/upload` — eski yakka PNG yuklash oqimi.
- `/api/stickers/upload-animated` — eski, ulanmagan endpoint; animatsion eksport endi `/api/render/transparent-webm` dan foydalanadi.
- `/api/sets/*` — to‘plamlarni ro‘yxatlash/nusxalash/birlashtirish uchun doimiy ma’lumotlar bazasi va alohida Telegram integratsiyasi kerak.

Telegram Bot API botga foydalanuvchining barcha mavjud sticker to‘plamlarini umumiy ro‘yxat qilib olish imkonini bermaydi. Shu sababli to‘plamlar boshqaruvi uchun ilova ichida o‘z ma’lumotlar bazasi zarur.

## 8. WEBM / Telegram video sticker cheklovlari

Mini App'dagi asosiy Motion eksporti brauzer `MediaRecorder` orqali WEBM yaratadi. Hozirgi kod shaffof eksportni bloklaydi, chunki brauzer yozuvi VP9 alpha kanalini ishonchli saqlashi kafolatlanmagan.

Backend pack endpointi:
- `.webm` kengaytmasini tekshiradi;
- WEBM konteyner imzosini tekshiradi;
- har bir faylni 256 KB bilan cheklaydi;
- Telegram `createNewStickerSet` metodiga `format=video` bilan yuboradi;
- Telegram qaytargan xatoni foydalanuvchiga uzatadi.

Ammo faylning 512×512 o‘lchami, 3 soniyadan oshmasligi va haqiqiy alpha kanalini backend to‘liq tekshirmaydi. Yakuniy qabul Telegram API tomonidan belgilanadi. Server-side FFmpeg VP9 eksporti integratsiya qilindi, ammo haqiqiy alpha saqlanishi va Telegram qabul qilishi alohida sinovdan o‘tishi kerak.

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
