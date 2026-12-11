# MotionLab — ZIP texnik auditi

Tekshirilgan manba: `Motionlab-main.zip`
Tekshirilgan asosiy fayllar: `index.html`, `backend/main.py`, `backend/requirements.txt`, `server.js`, `package.json`, `README.md`.

## Tasdiqlangan
- ZIP ichida bitta HTML frontend mavjud.
- Python FastAPI backendda `/`, `/health`, `/api/create-sticker-pack` bor.
- Frontendda ko‘plab UI modullari va animatsiya/canvas kodi mavjud.
- `mlFetch()` so‘rovlarni `https://motionlab.onrender.com` manziliga yo‘naltiradi.
- Asosiy sticker pack oqimi WEBM fayllarni `/api/create-sticker-pack` ga yuboradi.
- Telegram `initData` HMAC-SHA256 tekshiruvi mavjud.
- Node.js Express serveri Recraft API proxy sifatida yozilgan, lekin Render ko‘rsatilgan FastAPI start command bilan uni ishga tushirmaydi.

## Aniqlangan mos kelmasliklar
Frontend chaqirgan, ammo asl FastAPI backendda yo‘q bo‘lgan endpointlar:
- `/api/stickers/upload`
- `/api/stickers/upload-animated`
- `/api/stickers/generate-texture`
- `/api/bg/remove`
- `/api/video/bg/remove`
- `/api/sets/list`
- `/api/sets/create`
- `/api/sets/copy`
- `/api/sets/combine`
- Recraft uchun frontendda placeholder URL ishlatilgan.

## Ushbu paketda qilingan minimal tuzatishlar
- Mavjud FastAPI ilovasi saqlangan.
- Telegram initData uchun kelajakdagi `auth_date` rad etilishi qo‘shilgan.
- WEBM fayl hajmi va EBML konteyner imzosi tekshiriladi.
- Recraft AI proxy FastAPI ichiga qo‘shilgan.
- AI naqsh generatsiyasi uchun Recraft asosidagi endpoint qo‘shilgan.
- Frontenddagi Recraft placeholder URL Render FastAPI manziliga almashtirilgan.
- Hozircha bajarilmagan integratsiyalar 501 bilan aniq sabab qaytaradi; soxta muvaffaqiyat ko‘rsatmaydi.
- `.env.example` va `INSTALLATION.md` yangilangan.

## Cheklov
Bu paket to‘liq ishlab chiqarish sinovidan o‘tgan deb da’vo qilinmaydi. Telegram/Render hisoblariga kirish yo‘q; haqiqiy token, Recraft kaliti, BotFather URL, brauzer WEBM va Telegram qabul qilishini foydalanuvchi deploydan keyin sinaydi.


## 2026-11-27 — VP9 alpha render bosqichi
- `POST /api/render/transparent-webm` alohida sinov endpointi qo‘shildi.
- Kiruvchi PNG kadrlar 512×512, 2–90 dona; FPS 1–60; har bir kadr 2 MB gacha tekshiriladi.
- FFmpeg `libvpx-vp9`, `yuva420p`, `-auto-alt-ref 0` va `alpha_mode=1` bilan WEBM yaratadi.
- API integratsion sinovi: 30 ta shaffof PNG → HTTP 200, VP9 WEBM 4,829 bayt.
- `ffprobe` codec=vp9 va `ALPHA_MODE=1` ni ko‘rsatdi; alpha kanal `libvpx-vp9` dekoderi bilan ochilganda 0–255 diapazoni va shaffof piksellar tasdiqlandi. FFmpeg'ning standart VP9 dekoderi alpha kanalni tashlab yuborishi mumkin, shu sababli testda libvpx dekoderi majburan tanlandi.
- Muhim: bu alohida render endpointi; hozircha mavjud Sticker muharriridagi `/api/stickers/upload-animated` oqimiga ulanmagan va Telegram sticker pack yaratmaydi. UI ulanishi va haqiqiy Telegram sinovi keyingi bosqich.
- Deploy muhitida FFmpeg + libvpx-vp9 mavjudligi alohida tekshirilishi kerak.


## 2026-11-27 — WEBM eksport integratsiyasi
- Sticker muharririning animatsion oqimi `/api/render/transparent-webm` endpointiga ulandi.
- Frontend endi `frames` maydonini takroran yuboradi; backend autentifikatsiyani `X-Telegram-Init-Data` headeridan oladi.
- Muvaffaqiyatli javob `.webm` sifatida yuklanadi; UI endi Telegram pack'iga qo‘shildi deb yolg‘on xabar bermaydi.
- Python compile, Node syntax va 23 ta inline JS parse tekshiruvlari o‘tdi.
- TestClient orqali 30 ta 512×512 PNG kadrdan 2,889 bayt WEBM olindi; VP9 stream va 512×512 o‘lcham ffprobe bilan tasdiqlandi.
- Cheklov: lokal FFmpeg dekoderi alpha plane'ni qayta o‘qiy olmadi; haqiqiy transparency hali tasdiqlanmagan. Telegram ichidagi sinov shart.


## 2026-11-27 — Sticker muharriri bilan VP9 Alpha integratsiyasi
- Asosiy Telegram Export panelida shaffof eksport endi bloklanmaydi: `Export Telegram WebM` tugmasi 512×512 PNG kadrlarni `/api/render/transparent-webm` ga yuboradi.
- Kadrlar soni animatsiya davomiyligiga qarab 30 FPS da 2–90 oralig‘ida tanlanadi (Telegram video sticker 3 soniyadan oshmaydi).
- `Add to Pack` oqimi ham shu shaffof WEBM blobni ishlatadi; keyin mavjud `Create Sticker Pack` endpointiga yuboriladi.
- Oddiy `Export WebM` tugmasi shaffof rejimda o‘chiriladi; shaffof bo‘lmagan fon uchun eski MediaRecorder oqimi saqlanadi.
- Emoji rejimida shaffof video eksporti bloklangan, chunki server endpointi 512×512 video sticker uchun mo‘ljallangan.
- Backend integration test: 75 PNG frame, 2.5s, 512×512; HTTP 200, 8,385-byte WEBM; ffprobe VP9 + ALPHA_MODE=1; libvpx-vp9 decode alpha 0–255 va 257,445 ta to‘liq shaffof pikselni ko‘rsatdi.
- JavaScript: 23 inline script syntax check PASS. Python `py_compile` PASS.
- `backend/apt.txt` ga `ffmpeg` qo‘shildi.
- Telegram Bot API orqali haqiqiy pack yaratish hali bot tokeni bilan foydalanuvchi Telegram muhitida tekshirilmagan.


## 2026-12-10 — Phase 2 (core stability)
- `/api/stickers/upload` endi stub emas: PNG/WebP (haqiqiy bayt imzosi bilan), ≤512 KB, bir tomoni 512 px, so‘ng `getStickerSet` → `addStickerToSet` yoki `createNewStickerSet` (format=static).
- Sof validatorlar `backend/validators.py` da; `backend/tests/test_validators.py` — 10 ta unit test PASS.
- Frontend 3 ta chaqiruv `pack_name`/`title` yuboradi va server xabarini ko‘rsatadi (avval umumiy "namunaviy chaqiruv" xatosi edi).
- `gitignore` → `.gitignore`, takroriy `env.example` va `__pycache__` olib tashlandi.
- Tekshirilmagan: FastAPI endpoint integratsiya testi (bu muhitda fastapi o‘rnatilmagan, tarmoq yo‘q) va haqiqiy Telegram chaqiruvi — deploydan keyin sinaladi.
- Hali 501: bg/remove, video/bg/remove, sets/*, upload-animated.


## 2026-12-11 — Phase 4 (rasm fonini olib tashlash)
- `/api/bg/remove` endi stub emas: OpenCV GrabCut + rang bo‘yicha boshlang‘ich belgilash (AI model yo‘q, Render bepul rejasiga sig‘adi). Kirish: PNG/JPEG/WebP (haqiqiy bayt imzosi), ≤8 MB, ≤25 Mpx. Chiqish: o‘sha o‘lchamdagi shaffof PNG.
- Mantiq `backend/bgremove.py` da (FastAPI’siz). Ishlov 640 px gacha kichraytirilgan nusxada bajariladi, natija asl o‘lchamga qaytariladi; endpoint thread pool’da ishlaydi.
- Ixtiyoriy `color` (#rrggbb) maydoni fon rangini aniq beradi.
- Frontend server xabarini (`detail`) aniq ko‘rsatadi.
- `requirements.txt` ga `opencv-python-headless`, `numpy` qo‘shildi; testlar uchun `requirements-dev.txt` (pillow).
- Testlar: `tests/test_bgremove.py` 13 ta PASS (bir xil/gradient/shovqinli fon, JPEG/WebP, katta rasm, mavjud alfa, xato holatlar). Sintetik rasmlarda: teksturali fon + markazdan chetda obyekt IoU≈0.91; 4000×3000 rasm ≈0.8 s, ~213 MB RAM.
- Cheklov: obyekt rangi fonga juda yaqin bo‘lsa yoki fon murakkab bo‘lsa sifat pasayadi (aniq xato xabari qaytariladi). Haqiqiy fotosuratlarda (odam, mahsulot) sifat hali sinalmagan.
- Tekshirilmagan: FastAPI endpoint integratsiyasi (fastapi bu muhitda yo‘q) va Render’dagi xotira/vaqt.
- Hali 501: video/bg/remove, sets/*, upload-animated.


## 2026-12-11 — Railway ko‘chishi
- Backend manzili `index.html` dan `config.js` ga ko‘chirildi (Render manzili olib tashlandi). Manzil sozlanmagan bo‘lsa, ilova aniq xabar beradi.
- Railway: Root Directory `backend`, Start Command `uvicorn main:app --host 0.0.0.0 --port $PORT`. `apt.txt` Railway'da ishlamaydi — FFmpeg alohida o‘rnatilishi kerak (shaffof WebM uchun).
