"""Pure (FastAPI-free) validators for sticker files. Unit-testable without a server."""
import struct

PNG_SIG = b"\x89PNG\r\n\x1a\n"
EBML_SIG = bytes.fromhex("1A45DFA3")
STATIC_MAX_BYTES = 512 * 1024  # Telegram static sticker limit


class StickerError(ValueError):
    """Raised with a user-facing (Uzbek) message."""


def detect_image_type(content: bytes) -> str:
    """Detect type from real bytes, never from filename/Content-Type."""
    if content.startswith(PNG_SIG):
        return "png"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "webp"
    return ""


def png_size(content: bytes):
    if len(content) < 24 or content[12:16] != b"IHDR":
        raise StickerError("PNG fayl buzilgan.")
    return struct.unpack(">II", content[16:24])


def webp_size(content: bytes):
    if len(content) < 30:
        raise StickerError("WebP fayl buzilgan.")
    kind = content[12:16]
    if kind == b"VP8 ":
        w, h = struct.unpack("<HH", content[26:30])
        return w & 0x3FFF, h & 0x3FFF
    if kind == b"VP8L":
        b = content[21:25]
        bits = int.from_bytes(b, "little")
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if kind == b"VP8X":
        w = int.from_bytes(content[24:27], "little") + 1
        h = int.from_bytes(content[27:30], "little") + 1
        return w, h
    raise StickerError("WebP turi qo‘llab-quvvatlanmaydi.")


def inspect_static_sticker(content: bytes) -> dict:
    """Validate a static Telegram sticker (PNG/WebP, <=512 KB, one side 512, other <=512)."""
    if not content:
        raise StickerError("Fayl bo‘sh.")
    if len(content) > STATIC_MAX_BYTES:
        raise StickerError(
            f"Fayl {len(content) / 1024:.0f} KB. Telegram statik stiker uchun 512 KB gacha ruxsat beradi."
        )
    kind = detect_image_type(content)
    if not kind:
        raise StickerError("Faqat PNG yoki WebP rasm qabul qilinadi (fayl tarkibi tekshirildi).")
    w, h = png_size(content) if kind == "png" else webp_size(content)
    if max(w, h) != 512 or min(w, h) > 512 or min(w, h) < 1:
        raise StickerError(
            f"Rasm o‘lchami {w}×{h}. Telegram uchun bir tomoni aniq 512, ikkinchisi 512 dan oshmasligi kerak."
        )
    return {"type": kind, "width": w, "height": h, "bytes": len(content)}


EMOJI_SIZE = 100  # Telegram custom emoji: exactly 100x100


def inspect_emoji_static(content: bytes) -> dict:
    """Validate a static custom emoji (PNG/WebP, <=512 KB, exactly 100x100)."""
    if not content:
        raise StickerError("Fayl bo‘sh.")
    if len(content) > STATIC_MAX_BYTES:
        raise StickerError(
            f"Fayl {len(content) / 1024:.0f} KB. Statik emoji uchun 512 KB gacha ruxsat beriladi."
        )
    kind = detect_image_type(content)
    if not kind:
        raise StickerError("Faqat PNG yoki WebP rasm qabul qilinadi (fayl tarkibi tekshirildi).")
    w, h = png_size(content) if kind == "png" else webp_size(content)
    if (w, h) != (EMOJI_SIZE, EMOJI_SIZE):
        raise StickerError(f"Emoji o‘lchami {w}×{h}. Telegram custom emoji aniq 100×100 bo‘lishi kerak.")
    return {"type": kind, "width": w, "height": h, "bytes": len(content)}
