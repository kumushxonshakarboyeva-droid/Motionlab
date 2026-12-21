import hashlib
import hmac
import json
import math
import os
import re
import shutil
import struct
import subprocess
import tempfile
import time
from typing import Dict, List, Optional
from urllib.parse import parse_qsl

import httpx
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field

from validators import StickerError, inspect_emoji_static, inspect_static_sticker


# ============================================================
# ENVIRONMENT
# ============================================================

BOT_TOKEN = os.getenv("BOT_TOKEN", "").strip()
BOT_USERNAME = os.getenv("BOT_USERNAME", "MyMotionLab_bot").strip().lstrip("@")
MAX_INIT_AGE = int(os.getenv("MAX_INIT_AGE", "86400"))
RECRAFT_API_KEY = os.getenv("RECRAFT_API_KEY", "").strip()
RECRAFT_URL = "https://external.api.recraft.ai/v1/images/generations"

if not BOT_TOKEN:
    print("WARNING: BOT_TOKEN is not configured.")

app = FastAPI(
    title="MotionLab Telegram Sticker Backend",
    version="2.0.0",
)

# GitHub Pages origin. If your Pages URL uses another GitHub account,
# set ALLOWED_ORIGINS in Render.
ALLOWED_ORIGINS = [
    x.strip()
    for x in os.getenv(
        "ALLOWED_ORIGINS",
        "https://kumushxonshakarboyeva-droid.github.io",
    ).split(",")
    if x.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# ============================================================
# TELEGRAM WEB APP AUTH
# ============================================================

def telegram_secret_key() -> bytes:
    return hmac.new(
        b"WebAppData",
        BOT_TOKEN.encode("utf-8"),
        hashlib.sha256,
    ).digest()


def validate_init_data(init_data: str) -> dict:
    if not BOT_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="BOT_TOKEN is not configured on the server.",
        )

    if not init_data:
        raise HTTPException(
            status_code=401,
            detail="Telegram initData is missing. Open MotionLab from Telegram.",
        )

    pairs = {}
    received_hash = None

    for key, value in parse_qsl(init_data, keep_blank_values=True):
        if key == "hash":
            received_hash = value
        else:
            pairs[key] = value

    if not received_hash:
        raise HTTPException(
            status_code=401,
            detail="Telegram initData hash is missing.",
        )

    data_check_string = "\n".join(
        f"{key}={pairs[key]}"
        for key in sorted(pairs)
    )

    calculated_hash = hmac.new(
        telegram_secret_key(),
        data_check_string.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()

    if not hmac.compare_digest(calculated_hash, received_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid Telegram initData.",
        )

    try:
        auth_date = int(pairs.get("auth_date", "0"))
    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid Telegram auth_date.",
        )

    if auth_date <= 0:
        raise HTTPException(
            status_code=401,
            detail="Telegram auth_date is missing.",
        )

    if auth_date > time.time() + 30:
        raise HTTPException(
            status_code=401,
            detail="Telegram auth_date is in the future.",
        )

    if time.time() - auth_date > MAX_INIT_AGE:
        raise HTTPException(
            status_code=401,
            detail="Telegram initData has expired. Reopen the Mini App.",
        )

    user_raw = pairs.get("user")
    if not user_raw:
        raise HTTPException(
            status_code=401,
            detail="Telegram user data is missing.",
        )

    try:
        user = json.loads(user_raw)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=401,
            detail="Invalid Telegram user data.",
        )

    if not user.get("id"):
        raise HTTPException(
            status_code=401,
            detail="Telegram user ID is missing.",
        )

    return user


# ============================================================
# STICKER PACK NAME
# ============================================================

def normalize_pack_name(raw_name: str) -> str:
    """
    Telegram bot-created sticker set names must:
      - be 1..64 characters
      - contain English letters, digits and underscores
      - start with a letter
      - not contain consecutive underscores
      - end with _by_<bot_username>
    """

    raw = (raw_name or "").strip()

    # Keep only Telegram-safe characters.
    raw = re.sub(r"[^A-Za-z0-9_]+", "_", raw)
    raw = re.sub(r"_+", "_", raw).strip("_")

    if not raw:
        raw = "motionlab"

    # Must start with a letter.
    if not raw[0].isalpha():
        raw = "motionlab_" + raw

    suffix = f"_by_{BOT_USERNAME}"

    # Remove an already supplied suffix first.
    if raw.lower().endswith(suffix.lower()):
        raw = raw[: -len(suffix)].rstrip("_")

    if not raw:
        raw = "motionlab"

    # Leave room for the required suffix.
    max_base_length = 64 - len(suffix)
    raw = raw[:max_base_length].rstrip("_")

    if not raw:
        raw = "motionlab"

    # Final name. Telegram accepts bot username case-insensitively.
    final_name = f"{raw}{suffix}"

    if len(final_name) > 64:
        raise HTTPException(
            status_code=400,
            detail="Sticker pack name is too long.",
        )

    if not re.match(r"^[A-Za-z][A-Za-z0-9_]*$", final_name):
        raise HTTPException(
            status_code=400,
            detail="Invalid sticker pack name.",
        )

    if "__" in final_name:
        raise HTTPException(
            status_code=400,
            detail="Sticker pack name cannot contain consecutive underscores.",
        )

    return final_name


# ============================================================
# TELEGRAM API
# ============================================================

async def telegram_api(method: str, data=None, files=None):
    if not BOT_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="BOT_TOKEN is not configured on the server.",
        )

    url = f"https://api.telegram.org/bot{BOT_TOKEN}/{method}"

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(90.0, connect=20.0)
        ) as client:
            response = await client.post(
                url,
                data=data,
                files=files,
            )
    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="Telegram request timed out. Please try again.",
        )
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to Telegram: {exc}",
        )

    try:
        payload = response.json()
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Telegram returned an invalid response.",
        )

    if not payload.get("ok"):
        description = payload.get(
            "description",
            "Telegram API error",
        )

        # Make the most common pack errors understandable in the Mini App.
        if "SHORT_NAME_OCCUPIED" in description.upper():
            description = (
                "This sticker pack name is already taken. "
                "Change the Pack name and try again."
            )
        elif "STICKER_VIDEO_BIG" in description.upper():
            description = (
                "A sticker is larger than Telegram's 256 KB limit."
            )
        elif "STICKER_VIDEO_NOWEBM" in description.upper():
            description = (
                "Telegram did not receive a valid WEBM video sticker. "
                "Export again with Telegram Sticker selected."
            )
        elif "STICKER_VIDEO_NODOC" in description.upper():
            description = (
                "Telegram could not read the uploaded video sticker."
            )
        elif "STICKER_GIF_DIMENSIONS" in description.upper():
            description = (
                "Sticker dimensions are invalid. Use 512×512."
            )
        elif "STICKER_VIDEO_DIMENSIONS" in description.upper() or "STICKER_PNG_DIMENSIONS" in description.upper():
            description = (
                "Sticker/emoji o‘lchami noto‘g‘ri. Custom emoji aniq 100×100, video sticker 512×512 bo‘lishi kerak."
            )
        elif "STICKER_EMOJI_INVALID" in description.upper():
            description = (
                "The sticker emoji is invalid. Use a normal emoji such as ✨."
            )

        raise HTTPException(
            status_code=400,
            detail=description,
        )

    return payload["result"]


# ============================================================
# BASIC ROUTES
# ============================================================

@app.get("/")
async def root():
    return {
        "ok": True,
        "service": "MotionLab Telegram Sticker Backend",
        "version": "2.0.0",
    }


@app.get("/health")
async def health():
    return {
        "ok": True,
        "telegram_configured": bool(BOT_TOKEN),
        "bot_username": BOT_USERNAME,
        "ffmpeg": bool(shutil.which("ffmpeg")),
        "ffprobe": bool(shutil.which("ffprobe")),
    }


# ============================================================
# CREATE TELEGRAM STICKER PACK
# ============================================================

@app.post("/api/create-sticker-pack")
async def create_sticker_pack(
    init_data: str = Header(
        default="",
        alias="X-Telegram-Init-Data",
    ),
    title: str = Form(...),
    pack_name: str = Form(...),
    emoji: str = Form("✨"),
    sticker_type: str = Form("regular"),
    sticker_format: str = Form("video"),
    stickers: List[UploadFile] = File(...),
):
    # 1. Verify the Mini App really came from Telegram.
    user = validate_init_data(init_data)

    # 2. Validate pack title.
    title = title.strip()

    if not 1 <= len(title) <= 64:
        raise HTTPException(
            status_code=400,
            detail="Pack title must be 1–64 characters.",
        )

    # 3. Validate emoji.
    emoji = (emoji or "").strip()

    if not emoji:
        emoji = "✨"

    if len(emoji) > 20:
        emoji = emoji[:20]

    # 4. Validate number of stickers.
    if not stickers:
        raise HTTPException(
            status_code=400,
            detail="Add at least one sticker first.",
        )

    sticker_type = (sticker_type or "regular").strip()
    sticker_format = (sticker_format or "video").strip()

    if sticker_type not in ("regular", "custom_emoji"):
        raise HTTPException(status_code=400, detail="Noto‘g‘ri sticker_type.")
    if sticker_format not in ("video", "static"):
        raise HTTPException(status_code=400, detail="Noto‘g‘ri sticker_format.")
    if sticker_format == "static" and sticker_type != "custom_emoji":
        raise HTTPException(
            status_code=400,
            detail="Statik rasm bu yerda faqat custom emoji uchun. Oddiy statik stiker uchun /api/stickers/upload ishlating.",
        )

    # Telegram: up to 120 stickers in a regular set, 200 in a custom emoji set.
    max_count = 200 if sticker_type == "custom_emoji" else 120
    if len(stickers) > max_count:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum {max_count} stickers can be added to one pack.",
        )

    # 5. Normalize the short name.
    pack_short_name = normalize_pack_name(pack_name)

    # 6. Read and validate every file before calling Telegram.
    prepared = []
    is_static = sticker_format == "static"

    for i, upload in enumerate(stickers):
        filename = upload.filename or f"sticker_{i + 1}.{'png' if is_static else 'webm'}"
        lower = filename.lower()

        if is_static:
            if not lower.endswith((".png", ".webp")):
                raise HTTPException(
                    status_code=400,
                    detail=f"{filename}: only PNG or WEBP are supported.",
                )
            content = await upload.read(512 * 1024 + 1)
            try:
                info = inspect_emoji_static(content)
            except StickerError as exc:
                raise HTTPException(status_code=400, detail=f"{filename}: {exc}")
            ext = info["type"]
            mime = "image/png" if ext == "png" else "image/webp"
            prepared.append((f"sticker{i}", f"emoji_{i + 1}.{ext}", content, mime))
            continue

        if not lower.endswith(".webm"):
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: only WEBM stickers are supported.",
            )

        # Read one byte beyond Telegram limit to reject oversized uploads safely.
        content = await upload.read(256 * 1024 + 1)

        if not content:
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: file is empty.",
            )

        # Telegram video sticker limit.
        if not content.startswith(bytes.fromhex("1A45DFA3")):
            raise HTTPException(
                status_code=400,
                detail=f"{filename}: file does not look like a valid WEBM container.",
            )

        if len(content) > 256 * 1024:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"{filename}: {len(content) / 1024:.0f} KB. "
                    "Telegram allows a maximum of 256 KB."
                ),
            )

        prepared.append((f"sticker{i}", filename, content, "video/webm"))

    # 7. Build Telegram InputSticker objects.
    #
    # format="video" is required for WEBM, "static" for PNG/WEBP.
    tg_format = "static" if is_static else "video"

    def input_sticker(field_name: str) -> dict:
        return {
            "sticker": f"attach://{field_name}",
            "format": tg_format,
            "emoji_list": [emoji],
        }

    def multipart(items):
        return [
            (field_name, (filename, content, mime))
            for field_name, filename, content, mime in items
        ]

    # 8. createNewStickerSet accepts at most 50 initial stickers; the rest
    #    are appended one by one with addStickerToSet.
    # Agar to'plam allaqachon bor bo'lsa, yangi belgilar unga qo'shiladi (yo'qsa yangi yaratiladi).
    exists = True
    try:
        await telegram_api("getStickerSet", data={"name": pack_short_name})
    except HTTPException as exc:
        if "STICKERSET_INVALID" in str(exc.detail).upper():
            exists = False
        else:
            raise

    result = None
    if exists:
        first, rest = [], prepared
    else:
        # createNewStickerSet accepts at most 50 initial stickers; the rest
        # are appended one by one with addStickerToSet.
        first, rest = prepared[:50], prepared[50:]
        result = await telegram_api(
            "createNewStickerSet",
            data={
                "user_id": str(user["id"]),
                "name": pack_short_name,
                "title": title,
                "sticker_type": sticker_type,
                "stickers": json.dumps(
                    [input_sticker(item[0]) for item in first],
                    ensure_ascii=False,
                    separators=(",", ":"),
                ),
            },
            files=multipart(first),
        )

    for item in rest:
        result = await telegram_api(
            "addStickerToSet",
            data={
                "user_id": str(user["id"]),
                "name": pack_short_name,
                "sticker": json.dumps(
                    input_sticker(item[0]),
                    ensure_ascii=False,
                    separators=(",", ":"),
                ),
            },
            files=multipart([item]),
        )

    pack_url = (
        f"https://t.me/addstickers/{pack_short_name}"
    )

    return {
        "ok": True,
        "action": "added" if exists else "created",
        "message": "Added to the existing pack." if exists else "Sticker Pack created successfully.",
        "pack_name": pack_short_name,
        "pack_url": pack_url,
        "title": title,
        "sticker_count": len(prepared),
        "sticker_type": sticker_type,
        "user_id": user["id"],
        "telegram_result": result,
    }


# ============================================================
# EMOJI SET COPY / COMBINE
# Boshqa to'plam(lar)dagi emoji/stikerlarni foydalanuvchining yangi to'plamiga ko'chiradi.
# Ilova ishni bo'laklab (offset/limit) chaqiradi: /info -> /copy (takroran).
# ============================================================

_SET_LINK_RE = re.compile(r"(?:t(?:elegram)?\.me/(?:addemoji|addstickers)/|tg://addemoji\?set=|tg://addstickers\?set=)([A-Za-z0-9_]+)", re.I)


def _parse_set_sources(raw: str) -> List[str]:
    """Havola yoki oddiy nomlardan to'plam nomlarini ajratadi (takrorlarsiz, tartibni saqlab)."""
    names: List[str] = []
    for part in re.split(r"[\s,;]+", raw or ""):
        part = part.strip()
        if not part:
            continue
        m = _SET_LINK_RE.search(part)
        name = m.group(1) if m else (part if re.fullmatch(r"[A-Za-z0-9_]{1,64}", part) else "")
        if not name:
            raise HTTPException(status_code=400, detail=f"Havola noto‘g‘ri: {part[:60]}")
        if name.lower() not in [n.lower() for n in names]:
            names.append(name)
    if not names:
        raise HTTPException(status_code=400, detail="To‘plam havolasini kiriting.")
    if len(names) > 10:
        raise HTTPException(status_code=400, detail="Bir vaqtda ko‘pi bilan 10 ta to‘plam.")
    return names


async def _get_set(name: str) -> dict:
    try:
        return await telegram_api("getStickerSet", data={"name": name})
    except HTTPException as exc:
        if "STICKERSET_INVALID" in str(exc.detail).upper():
            raise HTTPException(status_code=404, detail=f"To‘plam topilmadi: {name}")
        raise


def _set_kind(st: dict) -> str:
    return st.get("sticker_type") or "regular"


def _set_limit(kind: str) -> int:
    return 200 if kind == "custom_emoji" else 120


async def _load_sets(raw: str) -> List[dict]:
    sets = [await _get_set(n) for n in _parse_set_sources(raw)]
    kinds = {_set_kind(s) for s in sets}
    if "mask" in kinds:
        raise HTTPException(status_code=400, detail="Mask to‘plamlarni ko‘chirib bo‘lmaydi.")
    if len(kinds) > 1:
        raise HTTPException(status_code=400, detail="Emoji va stiker to‘plamlarini birlashtirib bo‘lmaydi. Bir turdagilarni tanlang.")
    return sets


def _sticker_format(stk: dict) -> str:
    if stk.get("is_video"):
        return "video"
    if stk.get("is_animated"):
        return "animated"
    return "static"


@app.post("/api/emoji-set/info")
async def emoji_set_info(
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    sources: str = Form(...),
):
    validate_init_data(init_data)
    sets = await _load_sets(sources)
    kind = _set_kind(sets[0])
    total = sum(len(s.get("stickers", [])) for s in sets)
    limit = _set_limit(kind)
    return {
        "ok": True,
        "sticker_type": kind,
        "sets": [
            {"name": s["name"], "title": s.get("title", s["name"]),
             "count": len(s.get("stickers", [])), "sticker_type": _set_kind(s)}
            for s in sets
        ],
        "total": total,
        "limit": limit,
        "over_limit": total > limit,
    }


async def _download_file(file_id: str) -> tuple:
    info = await telegram_api("getFile", data={"file_id": file_id})
    path = info.get("file_path")
    if not path:
        raise HTTPException(status_code=502, detail="Telegram fayl yo‘lini bermadi.")
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=20.0)) as client:
            r = await client.get(f"https://api.telegram.org/file/bot{BOT_TOKEN}/{path}")
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Faylni yuklab bo‘lmadi: {exc}")
    if r.status_code != 200:
        raise HTTPException(status_code=502, detail="Telegram faylni bermadi.")
    return path.rsplit("/", 1)[-1], r.content


async def _add_copied(user_id: int, short_name: str, title: str, kind: str, stk: dict, create: bool):
    """Bitta stiker/emojini yangi (create=True) yoki mavjud to'plamga qo'shadi. Avval file_id, bo'lmasa fayl qayta yuklanadi."""
    emoji = stk.get("emoji") or "✨"
    fmt = _sticker_format(stk)

    async def attempt(ref, files):
        item = {"sticker": ref, "format": fmt, "emoji_list": [emoji]}
        if create:
            await telegram_api("createNewStickerSet", data={
                "user_id": str(user_id), "name": short_name, "title": title, "sticker_type": kind,
                "stickers": json.dumps([item], ensure_ascii=False, separators=(",", ":"))}, files=files)
        else:
            await telegram_api("addStickerToSet", data={
                "user_id": str(user_id), "name": short_name,
                "sticker": json.dumps(item, ensure_ascii=False, separators=(",", ":"))}, files=files)

    try:
        await attempt(stk["file_id"], None)
    except HTTPException as first:
        # file_id qabul qilinmadi: faylni yuklab, qayta jo'natamiz
        try:
            fname, content = await _download_file(stk["file_id"])
            await attempt("attach://f0", [("f0", (fname, content, "application/octet-stream"))])
        except HTTPException:
            raise first


@app.post("/api/emoji-set/copy")
async def emoji_set_copy(
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    sources: str = Form(...),
    title: str = Form(...),
    pack_name: str = Form(...),
    offset: int = Form(0),
    limit: int = Form(10),
):
    user = validate_init_data(init_data)
    title = title.strip()
    if not 1 <= len(title) <= 64:
        raise HTTPException(status_code=400, detail="To‘plam nomi 1–64 belgi bo‘lsin.")
    offset = max(0, offset)
    limit = max(1, min(limit, 20))

    sets = await _load_sets(sources)
    kind = _set_kind(sets[0])
    flat: List[dict] = []
    for s in sets:
        flat.extend(s.get("stickers", []))
    total = len(flat)
    cap = _set_limit(kind)
    if total > cap:
        raise HTTPException(status_code=400, detail=f"Bitta to‘plamga ko‘pi bilan {cap} ta sig‘adi (jami {total}).")

    short_name = normalize_pack_name(pack_name)
    exists = True
    try:
        await telegram_api("getStickerSet", data={"name": short_name})
    except HTTPException as exc:
        if "STICKERSET_INVALID" in str(exc.detail).upper():
            exists = False
        else:
            raise

    chunk = flat[offset: offset + limit]
    processed = 0
    for stk in chunk:
        await _add_copied(user["id"], short_name, title, kind, stk, create=not exists)
        exists = True
        processed += 1

    next_offset = offset + processed
    base = "addemoji" if kind == "custom_emoji" else "addstickers"
    return {
        "ok": True,
        "pack_name": short_name,
        "pack_url": f"https://t.me/{base}/{short_name}",
        "processed": processed,
        "next_offset": next_offset,
        "total": total,
        "done": next_offset >= total,
    }


# ============================================================
# RECRAFT AI — optional server-side image generation
# ============================================================

class RecraftRequest(BaseModel):
    letter: Optional[str] = Field(default=None, max_length=8)
    prompt: Optional[str] = Field(default=None, max_length=400)
    style: str = Field(default="digital_illustration", max_length=64)


# Lightweight per-process rate limit. For multi-instance production,
# replace with a shared store such as Redis.
_recraft_hits: Dict[str, List[float]] = {}


def _check_recraft_limit(client_key: str) -> None:
    now = time.time()
    recent = [t for t in _recraft_hits.get(client_key, []) if now - t < 60]
    if len(recent) >= 12:
        raise HTTPException(
            status_code=429,
            detail="AI so‘rovlari limiti tugadi. Bir daqiqadan keyin urinib ko‘ring.",
        )
    recent.append(now)
    _recraft_hits[client_key] = recent


async def _recraft_generate(prompt: str, style: str = "digital_illustration") -> str:
    if not RECRAFT_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Recraft AI sozlanmagan. Render Environment'da RECRAFT_API_KEY qo‘shing.",
        )

    payload = {
        "prompt": prompt[:400],
        "style": style or "digital_illustration",
        "model": "recraftv3",
        "size": "1024x1024",
        "n": 1,
        "response_format": "url",
    }

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(90.0, connect=20.0)) as client:
            response = await client.post(
                RECRAFT_URL,
                headers={
                    "Authorization": f"Bearer {RECRAFT_API_KEY}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            if response.status_code >= 400:
                # Do not return upstream response body: it may contain internal details.
                raise HTTPException(
                    status_code=502,
                    detail=f"Recraft API xatosi (HTTP {response.status_code}). API krediti va kalitini tekshiring.",
                )
            data = response.json()
    except HTTPException:
        raise
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Recraft javobi kechikdi. Qayta urinib ko‘ring.")
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Recraft xizmatiga ulanib bo‘lmadi.")

    image_url = (((data or {}).get("data") or [{}])[0]).get("url")
    if not image_url:
        raise HTTPException(status_code=502, detail="Recraft javobida rasm manzili topilmadi.")
    return image_url


@app.post("/api/generate-letter")
async def generate_letter(
    request: RecraftRequest,
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    x_forwarded_for: Optional[str] = Header(default=None),
):
    user = validate_init_data(init_data)
    client_key = str(user["id"])
    _check_recraft_limit(client_key)

    prompt = (request.prompt or "").strip()
    letter = (request.letter or "").strip()
    if not prompt and not letter:
        raise HTTPException(status_code=400, detail="letter yoki prompt kiriting.")

    if not prompt:
        prompt = (
            f'A single stylish decorative letter "{letter[:2]}", centered, '
            "isolated on a plain background, bold clean typography, high detail"
        )

    image_url = await _recraft_generate(prompt, request.style)
    return {"ok": True, "url": image_url}


@app.post("/api/stickers/generate-texture")
async def generate_texture(
    payload: dict,
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    x_forwarded_for: Optional[str] = Header(default=None),
):
    user = validate_init_data(init_data)
    client_key = str(user["id"])
    _check_recraft_limit(client_key)

    prompt = str(payload.get("prompt") or "").strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Naqsh tavsifini kiriting.")
    image_url = await _recraft_generate(
        f"Seamless decorative texture pattern, tileable, {prompt[:300]}. No text, no watermark.",
        "digital_illustration",
    )

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=15.0), follow_redirects=True) as client:
            image_response = await client.get(image_url)
            image_response.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="AI yaratgan rasmni yuklab bo‘lmadi.")

    content_type = image_response.headers.get("content-type", "image/png").split(";")[0]
    if not content_type.startswith("image/"):
        raise HTTPException(status_code=502, detail="Recraft rasm o‘rniga noto‘g‘ri format qaytardi.")

    return Response(
        content=image_response.content,
        media_type=content_type,
        headers={"Cache-Control": "no-store"},
    )


# ============================================================
# TRANSPARENT VP9 WEBM RENDER (standalone conversion/test endpoint)
# ============================================================

def _png_dimensions(content: bytes) -> tuple[int, int]:
    """Read PNG dimensions from IHDR without trusting the client filename."""
    if len(content) < 24 or content[:8] != b"\x89PNG\r\n\x1a\n" or content[12:16] != b"IHDR":
        raise HTTPException(status_code=400, detail="Har bir kadr haqiqiy PNG bo‘lishi kerak.")
    return struct.unpack(">II", content[16:24])


def _encode_transparent_webm(ffmpeg: str, temp_dir: str, fps: int, frame_count: int, output_path: str,
                             limit: int = 256 * 1024, budget_s: float = 80.0) -> bytes:
    """Encode PNG frames to a VP9 WEBM with alpha. If the file is over Telegram's size limit,
    re-encode with a higher CRF (lower quality) - the next CRF is estimated from the size ratio,
    so usually only one retry is needed. Raises HTTPException when it cannot fit."""
    started = time.monotonic()
    crf = 35
    for _attempt in range(5):
        remaining = budget_s - (time.monotonic() - started)
        if remaining < 8:
            raise HTTPException(status_code=504, detail="WEBM kodlash vaqti tugadi. Animatsiyani soddalashtiring.")
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-framerate", str(fps), "-i", os.path.join(temp_dir, "frame_%03d.png"),
            "-frames:v", str(frame_count),
            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
            "-auto-alt-ref", "0", "-b:v", "0", "-crf", str(crf),
            "-deadline", "good", "-cpu-used", "4", "-an",
            "-metadata:s:v:0", "alpha_mode=1", "-f", "webm", output_path,
        ]
        try:
            result = subprocess.run(command, capture_output=True, text=True, timeout=remaining, check=False)
        except subprocess.TimeoutExpired:
            raise HTTPException(status_code=504, detail="WEBM kodlash vaqti tugadi. Kadrlar sonini kamaytirib qayta urinib ko\u2018ring.")
        if result.returncode != 0 or not os.path.exists(output_path):
            # Keep server paths and environment details out of the client response.
            raise HTTPException(status_code=500, detail="FFmpeg VP9-alpha kodlashni bajara olmadi. Serverda libvpx mavjudligini tekshirish kerak.")
        size = os.path.getsize(output_path)
        if size <= limit:
            with open(output_path, "rb") as output_file:
                data = output_file.read()
            if not data.startswith(bytes.fromhex("1A45DFA3")):
                raise HTTPException(status_code=500, detail="FFmpeg haqiqiy WEBM konteyner qaytarmadi.")
            return data
        if crf >= 63:
            break
        # size shrinks ~0.72x per +5 CRF; aim a little under the limit
        ratio = (limit * 0.92) / size
        crf = min(63, crf + max(3, math.ceil(math.log(ratio) / math.log(0.72)) * 5))
    raise HTTPException(status_code=413, detail="WEBM 256 KB limitdan katta. Animatsiyani soddalashtiring (kamroq zarracha/effekt).")



def _first_pixel_rgba(ffmpeg: str, src: str, decoder: Optional[list] = None) -> Optional[tuple]:
    """Return the RGBA value of the top-left pixel of the first frame (None when it cannot be read)."""
    try:
        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error"] + (decoder or []) + [
            "-i", src, "-frames:v", "1", "-pix_fmt", "rgba", "-f", "rawvideo", "-"]
        result = subprocess.run(cmd, capture_output=True, timeout=20, check=False)
        if result.returncode == 0 and len(result.stdout) >= 4:
            return tuple(result.stdout[:4])
    except Exception:
        pass
    return None


def _alpha_survived(ffmpeg: str, first_frame: str, webm_path: str) -> Optional[bool]:
    """Compare the corner alpha of the input PNG with the decoded WEBM (libvpx-vp9 decoder keeps alpha).
    True/False when it can be determined, None when it cannot (the check then never blocks an export)."""
    src = _first_pixel_rgba(ffmpeg, first_frame)
    out = _first_pixel_rgba(ffmpeg, webm_path, ["-c:v", "libvpx-vp9"])
    if src is None or out is None or src[3] >= 250:
        return None  # input corner is opaque (or unreadable): nothing to compare
    return out[3] < 250


@app.post("/api/render/transparent-webm")
async def render_transparent_webm(
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    frames: List[UploadFile] = File(...),
    fps: int = Form(30),
    frame_count: int = Form(0, alias="frameCount"),
    size: int = Form(512),
):
    """Convert ordered transparent PNG frames to VP9-alpha WEBM. Does not create a Telegram pack."""
    validate_init_data(init_data)

    if size not in (100, 512):
        raise HTTPException(status_code=400, detail="size faqat 100 (emoji) yoki 512 (sticker) bo‘lishi mumkin.")
    if not 1 <= fps <= 60:
        raise HTTPException(status_code=400, detail="FPS 1 dan 60 gacha bo‘lishi kerak.")
    if frame_count not in (0, len(frames)):
        raise HTTPException(status_code=400, detail="frameCount yuborilgan PNG kadrlar soniga mos emas.")
    if not 2 <= len(frames) <= 90:
        raise HTTPException(status_code=400, detail="Kadrlar soni 2 dan 90 tagacha bo‘lishi kerak.")

    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise HTTPException(
            status_code=503,
            detail="Serverda FFmpeg topilmadi. Shaffof WEBM eksporti uchun FFmpeg va libvpx kerak.",
        )

    with tempfile.TemporaryDirectory(prefix="motionlab_vp9_") as temp_dir:
        frame_paths = []
        for index, upload in enumerate(frames):
            content = await upload.read(2 * 1024 * 1024 + 1)
            if not content or len(content) > 2 * 1024 * 1024:
                raise HTTPException(status_code=400, detail=f"{index + 1}-kadr bo‘sh yoki 2 MB dan katta.")
            width, height = _png_dimensions(content)
            if (width, height) != (size, size):
                raise HTTPException(status_code=400, detail=f"Kadrlar {size}×{size} bo‘lishi kerak.")
            frame_path = os.path.join(temp_dir, f"frame_{index:03d}.png")
            with open(frame_path, "wb") as frame_file:
                frame_file.write(content)
            frame_paths.append(frame_path)

        output_path = os.path.join(temp_dir, "motionlab-transparent.webm")
        webm = _encode_transparent_webm(ffmpeg, temp_dir, fps, len(frame_paths), output_path)
        if _alpha_survived(ffmpeg, frame_paths[0], output_path) is False:
            raise HTTPException(
                status_code=500,
                detail="Shaffoflik saqlanmadi: serverdagi FFmpeg/libvpx-vp9 alfa kanalini yozmayapti. Server FFmpeg'ini yangilang (libvpx-vp9 bilan).",
            )

        return Response(
            content=webm,
            media_type="video/webm",
            headers={"Content-Disposition": 'attachment; filename="motionlab-transparent.webm"', "Cache-Control": "no-store"},
        )


async def _put_in_pack(user: dict, short_name: str, title: str, item: dict, files: list) -> str:
    """Add ONE sticker to the user's regular pack; create the pack if it does not exist yet."""
    exists = True
    try:
        await telegram_api("getStickerSet", data={"name": short_name})
    except HTTPException as exc:
        if "STICKERSET_INVALID" in str(exc.detail).upper():
            exists = False
        else:
            raise

    if exists:
        await telegram_api(
            "addStickerToSet",
            data={"user_id": str(user["id"]), "name": short_name,
                  "sticker": json.dumps(item, ensure_ascii=False)},
            files=files,
        )
        return "added"

    await telegram_api(
        "createNewStickerSet",
        data={"user_id": str(user["id"]), "name": short_name, "title": title,
              "sticker_type": "regular",
              "stickers": json.dumps([item], ensure_ascii=False)},
        files=files,
    )
    return "created"


@app.post("/api/stickers/upload")
async def sticker_upload(
    init_data_header: str = Header(default="", alias="X-Telegram-Init-Data"),
    init_data_form: str = Form("", alias="initData"),
    sticker: UploadFile = File(...),
    pack_name: str = Form("motionlab"),
    title: str = Form(""),
    emoji: str = Form("✨"),
):
    """Add ONE static (PNG/WebP, 512px) sticker to the user's pack.
    Creates the pack if it does not exist yet, otherwise calls addStickerToSet."""
    user = validate_init_data(init_data_header or init_data_form)

    content = await sticker.read(512 * 1024 + 1)
    try:
        info = inspect_static_sticker(content)
    except StickerError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    emoji = (emoji or "").strip()[:20] or "✨"
    short_name = normalize_pack_name(pack_name)
    title = (title or pack_name or "MotionLab").strip()[:64] or "MotionLab"
    mime = "image/png" if info["type"] == "png" else "image/webp"
    ext = info["type"]

    item = {"sticker": "attach://file0", "format": "static", "emoji_list": [emoji]}
    files = [("file0", (f"sticker.{ext}", content, mime))]
    action = await _put_in_pack(user, short_name, title, item, files)

    return {
        "ok": True,
        "action": action,
        "pack_name": short_name,
        "pack_url": f"https://t.me/addstickers/{short_name}",
        "sticker": info,
    }


# ============================================================
# VIDEO STICKER (browser MediaRecorder WebM -> valid Telegram VP9 WebM)
# ============================================================

def _input_decoder_args(src_path: str) -> list:
    """FFmpeg's built-in VP9 decoder drops the alpha plane of WebM files (result: black background).
    When the input is VP9 (our own transparent renders), force libvpx-vp9 as the *decoder* so alpha survives.
    Falls back to parsing `ffmpeg -i` output when ffprobe is not installed."""
    codec = ""
    try:
        ffprobe = shutil.which("ffprobe")
        if ffprobe:
            probe = subprocess.run(
                [ffprobe, "-v", "error", "-select_streams", "v:0",
                 "-show_entries", "stream=codec_name", "-of", "csv=p=0", src_path],
                capture_output=True, text=True, timeout=15, check=False)
            codec = probe.stdout.strip()
        else:
            ffmpeg = shutil.which("ffmpeg")
            if ffmpeg:
                probe = subprocess.run([ffmpeg, "-hide_banner", "-i", src_path],
                                       capture_output=True, text=True, timeout=15, check=False)
                m = re.search(r"Video:\s*([a-z0-9_]+)", probe.stderr or "")
                codec = m.group(1) if m else ""
    except Exception:
        return []
    return ["-c:v", "libvpx-vp9"] if codec.startswith("vp9") else []


def _normalize_video_sticker(src_path: str, out_path: str) -> bytes:
    """Re-encode any browser-recorded WebM into a Telegram video sticker:
    512x512 canvas, VP9, 30 fps, <=3 s, no audio, <=256 KB.

    Alpha (transparency) must survive: FFmpeg's built-in VP9 decoder silently drops the alpha plane (the result is
    a BLACK background), so libvpx-vp9 is always tried first as the *decoder*; plain VP8/H.264 inputs fall back to the
    default decoder. After encoding, the corner alpha is compared with the input, so a lost alpha raises an explicit
    error instead of silently producing a black sticker."""
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise HTTPException(status_code=503, detail="Serverda FFmpeg topilmadi.")

    vf = (
        "fps=30,format=yuva420p,"
        "scale=512:512:force_original_aspect_ratio=decrease,"
        "pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000"
    )
    src_px = _first_pixel_rgba(ffmpeg, src_path, ["-c:v", "libvpx-vp9"])
    too_big = False
    for decoder in (["-c:v", "libvpx-vp9"], []):
        decoder_failed = False
        for crf in (33, 38, 43, 48, 54):
            command = [
                ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
                *decoder, "-i", src_path, "-t", "3", "-an", "-vf", vf,
                "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
                "-auto-alt-ref", "0", "-b:v", "0", "-crf", str(crf),
                "-deadline", "good", "-cpu-used", "4",
                "-metadata:s:v:0", "alpha_mode=1", "-f", "webm", out_path,
            ]
            try:
                result = subprocess.run(command, capture_output=True, text=True, timeout=90, check=False)
            except subprocess.TimeoutExpired:
                raise HTTPException(status_code=504, detail="Video qayta kodlash vaqti tugadi.")
            if result.returncode != 0 or not os.path.exists(out_path):
                decoder_failed = True
                break
            with open(out_path, "rb") as fh:
                data = fh.read(256 * 1024 + 1)
            if len(data) <= 256 * 1024:
                if src_px is not None and src_px[3] < 250:
                    out_px = _first_pixel_rgba(ffmpeg, out_path, ["-c:v", "libvpx-vp9"])
                    if out_px is not None and out_px[3] >= 250:
                        raise HTTPException(
                            status_code=500,
                            detail="Shaffoflik saqlanmadi: serverdagi FFmpeg/libvpx-vp9 alfa kanalini yozmayapti. Server FFmpeg'ini yangilang.",
                        )
                return data
        if not decoder_failed:
            too_big = True
            break
    if too_big:
        raise HTTPException(status_code=413, detail="Video 256 KB dan katta bo‘lib qoldi. Qisqaroq yoki soddaroq animatsiya tanlang.")
    raise HTTPException(status_code=400, detail="Videoni o‘qib bo‘lmadi yoki libvpx mavjud emas.")


@app.post("/api/stickers/upload-video")
async def video_sticker_upload(
    init_data_header: str = Header(default="", alias="X-Telegram-Init-Data"),
    init_data_form: str = Form("", alias="initData"),
    sticker: UploadFile = File(...),
    pack_name: str = Form("motionlab"),
    title: str = Form(""),
    emoji: str = Form("✨"),
):
    """Add ONE video sticker (WebM from the browser) to the user's pack.
    The video is normalised with FFmpeg first; the pack is created if needed."""
    user = validate_init_data(init_data_header or init_data_form)

    raw = await sticker.read(8 * 1024 * 1024 + 1)
    if not raw:
        raise HTTPException(status_code=400, detail="Video fayl bo‘sh.")
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Video 8 MB dan katta.")
    if not raw.startswith(bytes.fromhex("1A45DFA3")):
        raise HTTPException(status_code=400, detail="Fayl haqiqiy WEBM emas.")

    emoji = (emoji or "").strip()[:20] or "✨"
    short_name = normalize_pack_name(pack_name)
    title = (title or pack_name or "MotionLab").strip()[:64] or "MotionLab"

    with tempfile.TemporaryDirectory(prefix="motionlab_vs_") as temp_dir:
        src_path = os.path.join(temp_dir, "in.webm")
        with open(src_path, "wb") as fh:
            fh.write(raw)
        content = _normalize_video_sticker(src_path, os.path.join(temp_dir, "out.webm"))

    item = {"sticker": "attach://file0", "format": "video", "emoji_list": [emoji]}
    files = [("file0", ("sticker.webm", content, "video/webm"))]
    action = await _put_in_pack(user, short_name, title, item, files)

    return {
        "ok": True,
        "action": action,
        "pack_name": short_name,
        "pack_url": f"https://t.me/addstickers/{short_name}",
        "bytes": len(content),
    }
