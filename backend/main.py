import hashlib
import hmac
import json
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
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import Response
from pydantic import BaseModel, Field

from bgremove import MAX_INPUT_BYTES, BgRemoveError, remove_background
from validators import StickerError, inspect_static_sticker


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

    # Telegram currently allows up to 120 stickers in a regular set.
    if len(stickers) > 120:
        raise HTTPException(
            status_code=400,
            detail="Maximum 120 stickers can be added to one pack.",
        )

    # 5. Normalize the short name.
    pack_short_name = normalize_pack_name(pack_name)

    # 6. Read and validate every WebM before calling Telegram.
    prepared = []

    for i, upload in enumerate(stickers):
        filename = upload.filename or f"sticker_{i + 1}.webm"

        if not filename.lower().endswith(".webm"):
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

        prepared.append(
            (
                f"sticker{i}",
                filename,
                content,
            )
        )

    # 7. Build Telegram InputSticker objects.
    #
    # Important:
    # format="video" is required for WEBM video stickers.
    sticker_items = []

    for field_name, _, _ in prepared:
        sticker_items.append(
            {
                "sticker": f"attach://{field_name}",
                "format": "video",
                "emoji_list": [emoji],
            }
        )

    # 8. Attach the actual WebM files.
    multipart_files = []

    for field_name, filename, content in prepared:
        multipart_files.append(
            (
                field_name,
                (
                    filename,
                    content,
                    "video/webm",
                ),
            )
        )

    # 9. Create the complete pack in one Telegram API call.
    form_data = {
        "user_id": str(user["id"]),
        "name": pack_short_name,
        "title": title,
        "sticker_type": "regular",
        "stickers": json.dumps(
            sticker_items,
            ensure_ascii=False,
            separators=(",", ":"),
        ),
    }

    result = await telegram_api(
        "createNewStickerSet",
        data=form_data,
        files=multipart_files,
    )

    pack_url = (
        f"https://t.me/addstickers/{pack_short_name}"
    )

    return {
        "ok": True,
        "message": "Sticker Pack created successfully.",
        "pack_name": pack_short_name,
        "pack_url": pack_url,
        "title": title,
        "sticker_count": len(prepared),
        "user_id": user["id"],
        "telegram_result": result,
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


@app.post("/api/render/transparent-webm")
async def render_transparent_webm(
    init_data: str = Header(default="", alias="X-Telegram-Init-Data"),
    frames: List[UploadFile] = File(...),
    fps: int = Form(30),
    frame_count: int = Form(0, alias="frameCount"),
):
    """Convert ordered transparent PNG frames to VP9-alpha WEBM. Does not create a Telegram pack."""
    validate_init_data(init_data)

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
            if (width, height) != (512, 512):
                raise HTTPException(status_code=400, detail="Telegram video sticker kadrlari 512×512 bo‘lishi kerak.")
            frame_path = os.path.join(temp_dir, f"frame_{index:03d}.png")
            with open(frame_path, "wb") as frame_file:
                frame_file.write(content)
            frame_paths.append(frame_path)

        output_path = os.path.join(temp_dir, "motionlab-transparent.webm")
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-framerate", str(fps), "-i", os.path.join(temp_dir, "frame_%03d.png"),
            "-frames:v", str(len(frame_paths)),
            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p",
            "-auto-alt-ref", "0", "-b:v", "0", "-crf", "35",
            "-deadline", "good", "-cpu-used", "4", "-an",
            "-metadata:s:v:0", "alpha_mode=1", "-f", "webm", output_path,
        ]
        try:
            result = subprocess.run(command, capture_output=True, text=True, timeout=90, check=False)
        except subprocess.TimeoutExpired:
            raise HTTPException(status_code=504, detail="WEBM kodlash vaqti tugadi. Kadrlar sonini kamaytirib qayta urinib ko‘ring.")
        if result.returncode != 0 or not os.path.exists(output_path):
            # Keep server paths and environment details out of the client response.
            raise HTTPException(status_code=500, detail="FFmpeg VP9-alpha kodlashni bajara olmadi. Serverda libvpx mavjudligini tekshirish kerak.")

        with open(output_path, "rb") as output_file:
            webm = output_file.read(256 * 1024 + 1)
        if not webm.startswith(bytes.fromhex("1A45DFA3")):
            raise HTTPException(status_code=500, detail="FFmpeg haqiqiy WEBM konteyner qaytarmadi.")
        if len(webm) > 256 * 1024:
            raise HTTPException(status_code=413, detail="WEBM 256 KB limitdan katta. Animatsiyani soddalashtiring yoki sifatni pasaytiring.")

        return Response(
            content=webm,
            media_type="video/webm",
            headers={"Content-Disposition": 'attachment; filename="motionlab-transparent.webm"', "Cache-Control": "no-store"},
        )


@app.post("/api/bg/remove")
async def background_remove(
    init_data_header: str = Header(default="", alias="X-Telegram-Init-Data"),
    init_data_form: str = Form("", alias="initData"),
    image: UploadFile = File(...),
    color: str = Form(""),
):
    """Remove the background of a photo (OpenCV GrabCut, no AI model). Returns a transparent PNG.
    Optional `color` (#rrggbb) tells the server the background colour."""
    validate_init_data(init_data_header or init_data_form)
    content = await image.read(MAX_INPUT_BYTES + 1)
    try:
        png = await run_in_threadpool(remove_background, content, color)
    except BgRemoveError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return Response(content=png, media_type="image/png", headers={"Cache-Control": "no-store"})


@app.post("/api/video/bg/remove")
async def video_background_remove_not_configured():
    raise HTTPException(
        status_code=501,
        detail="Video fonini olib tashlash xizmati ulanmagan. FFmpeg va video segmentatsiya xizmati kerak.",
    )


@app.get("/api/sets/list")
async def sticker_sets_list_not_configured():
    raise HTTPException(
        status_code=501,
        detail="To‘plamlar ro‘yxati uchun foydalanuvchi to‘plamlarini saqlaydigan ma’lumotlar bazasi kerak.",
    )


@app.post("/api/sets/create")
async def sticker_sets_create_not_configured():
    raise HTTPException(
        status_code=501,
        detail="To‘plam boshqaruvi hali ulanmagan. Telegram Bot API va doimiy saqlash qatlami kerak.",
    )


@app.post("/api/sets/copy")
async def sticker_sets_copy_not_configured():
    raise HTTPException(
        status_code=501,
        detail="To‘plam nusxalash funksiyasi hali ulanmagan.",
    )


@app.post("/api/sets/combine")
async def sticker_sets_combine_not_configured():
    raise HTTPException(
        status_code=501,
        detail="To‘plamlarni birlashtirish funksiyasi hali ulanmagan.",
    )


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
        action = "added"
    else:
        await telegram_api(
            "createNewStickerSet",
            data={"user_id": str(user["id"]), "name": short_name, "title": title,
                  "sticker_type": "regular",
                  "stickers": json.dumps([item], ensure_ascii=False)},
            files=files,
        )
        action = "created"

    return {
        "ok": True,
        "action": action,
        "pack_name": short_name,
        "pack_url": f"https://t.me/addstickers/{short_name}",
        "sticker": info,
    }


@app.post("/api/stickers/upload-animated")
async def animated_sticker_upload_not_configured():
    raise HTTPException(
        status_code=501,
        detail="PNG kadrlarni shaffof VP9 WEBM ga aylantirish xizmati ulanmagan.",
    )
