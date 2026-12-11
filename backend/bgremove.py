"""Lightweight background removal (no AI model): colour seeding + OpenCV GrabCut.

FastAPI-free so it can be unit-tested anywhere. Works best on photos where the
subject is roughly centred and the background differs in colour from the subject.
"""
import cv2
import numpy as np

MAX_INPUT_BYTES = 8 * 1024 * 1024      # upload limit
MAX_INPUT_PIXELS = 25_000_000          # decompression-bomb guard (~5000x5000)
WORK_MAX_SIDE = 640                    # GrabCut runs on a downscaled copy (RAM/CPU friendly)
GRABCUT_ITERS = 4


class BgRemoveError(ValueError):
    """Raised with a user-facing (Uzbek) message."""


def _detect_kind(content: bytes) -> str:
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if content[:3] == b"\xff\xd8\xff":
        return "jpeg"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "webp"
    return ""


def _peek_size(content: bytes, kind: str):
    """Read width/height from the header only, before any full decode."""
    import struct
    try:
        if kind == "png":
            return struct.unpack(">II", content[16:24])
        if kind == "webp":
            chunk = content[12:16]
            if chunk == b"VP8X":
                return (int.from_bytes(content[24:27], "little") + 1,
                        int.from_bytes(content[27:30], "little") + 1)
            if chunk == b"VP8 ":
                w, h = struct.unpack("<HH", content[26:30])
                return w & 0x3FFF, h & 0x3FFF
            if chunk == b"VP8L":
                bits = int.from_bytes(content[21:25], "little")
                return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
        if kind == "jpeg":
            i = 2
            while i + 9 < len(content):
                if content[i] != 0xFF:
                    i += 1
                    continue
                marker = content[i + 1]
                if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">HH", content[i + 5:i + 9])
                    return w, h
                seg = struct.unpack(">H", content[i + 2:i + 4])[0]
                i += 2 + seg
    except Exception:
        pass
    return None


def _decode(content: bytes):
    if not content:
        raise BgRemoveError("Fayl bo‘sh.")
    if len(content) > MAX_INPUT_BYTES:
        raise BgRemoveError(f"Rasm {len(content) / 1048576:.1f} MB. 8 MB gacha rasm yuboring.")
    kind = _detect_kind(content)
    if not kind:
        raise BgRemoveError("Faqat PNG, JPEG yoki WebP rasm qabul qilinadi (fayl tarkibi tekshirildi).")
    size = _peek_size(content, kind)
    if size and size[0] * size[1] > MAX_INPUT_PIXELS:
        raise BgRemoveError(f"Rasm o‘lchami {size[0]}×{size[1]} juda katta. Kichikroq rasm yuboring.")
    arr = cv2.imdecode(np.frombuffer(content, np.uint8), cv2.IMREAD_UNCHANGED)
    if arr is None:
        raise BgRemoveError("Rasmni o‘qib bo‘lmadi (fayl buzilgan bo‘lishi mumkin).")
    if arr.dtype != np.uint8:
        arr = cv2.convertScaleAbs(arr, alpha=255.0 / 65535.0) if arr.dtype == np.uint16 else arr.astype(np.uint8)
    if arr.ndim == 2:
        bgr, alpha = cv2.cvtColor(arr, cv2.COLOR_GRAY2BGR), None
    elif arr.shape[2] == 4:
        bgr, alpha = arr[:, :, :3], arr[:, :, 3]
    else:
        bgr, alpha = arr[:, :, :3], None
    if min(bgr.shape[:2]) < 16:
        raise BgRemoveError("Rasm juda kichik (kamida 16 px kerak).")
    return np.ascontiguousarray(bgr), alpha


def _hex_to_bgr(color: str):
    c = (color or "").strip().lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    if len(c) != 6:
        return None
    try:
        r, g, b = int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)
    except ValueError:
        return None
    return np.array([b, g, r], np.uint8)


def _border_pixels(img, width):
    return np.concatenate([
        img[:width].reshape(-1, 3), img[-width:].reshape(-1, 3),
        img[:, :width].reshape(-1, 3), img[:, -width:].reshape(-1, 3),
    ])


def _segment(small, bg_hint=None):
    """Return a uint8 mask (255 = subject) for a downscaled BGR image."""
    h, w = small.shape[:2]
    margin = max(2, int(round(min(h, w) * 0.04)))

    lab = cv2.cvtColor(small, cv2.COLOR_BGR2LAB).astype(np.float32)
    border = _border_pixels(small, margin)
    if bg_hint is not None:
        bg_bgr = bg_hint
    else:
        bg_bgr = np.median(border, axis=0).astype(np.uint8)
    bg_lab = cv2.cvtColor(bg_bgr.reshape(1, 1, 3), cv2.COLOR_BGR2LAB).astype(np.float32).reshape(3)
    dist = np.linalg.norm(lab - bg_lab, axis=2)

    # How uniform is the border? (decides how much we trust colour seeding)
    border_lab = cv2.cvtColor(border.reshape(-1, 1, 3), cv2.COLOR_BGR2LAB).astype(np.float32).reshape(-1, 3)
    border_dist = np.linalg.norm(border_lab - bg_lab, axis=1)
    uniform = float(np.mean(border_dist < 18)) > 0.6 or bg_hint is not None
    thr_sure = 14.0 if uniform else 0.0
    thr_prob = 28.0 if uniform else 0.0

    mask = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
    mask[:margin] = mask[-margin:] = cv2.GC_BGD
    mask[:, :margin] = mask[:, -margin:] = cv2.GC_BGD

    if uniform:
        # Only background-coloured regions connected to the border count as background.
        near = (dist < thr_prob).astype(np.uint8)
        sure_near = (dist < thr_sure).astype(np.uint8)
        n, labels = cv2.connectedComponents(near, connectivity=4)
        border_labels = set(np.unique(np.concatenate([
            labels[0], labels[-1], labels[:, 0], labels[:, -1]])).tolist()) - {0}
        if border_labels:
            connected = np.isin(labels, list(border_labels))
            mask[connected & (mask != cv2.GC_BGD)] = cv2.GC_PR_BGD
            mask[connected & (sure_near > 0)] = cv2.GC_BGD

    # A small core in the middle is very likely the subject.
    cy, cx = h // 2, w // 2
    ry, rx = max(2, h // 10), max(2, w // 10)
    core = np.zeros((h, w), np.uint8)
    cv2.ellipse(core, (cx, cy), (rx, ry), 0, 0, 360, 1, -1)
    mask[(core > 0) & (mask != cv2.GC_BGD)] = cv2.GC_FGD
    # ...unless colour seeding says it is clearly background.
    if uniform:
        mask[(core > 0) & (dist < thr_sure)] = cv2.GC_PR_BGD

    has_bg = np.any((mask == cv2.GC_BGD) | (mask == cv2.GC_PR_BGD))
    has_fg = np.any((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD))
    if not (has_bg and has_fg):
        raise BgRemoveError("Rasmda aniq asosiy obyekt topilmadi. Obyekt markazda va fondan farqli rangda bo‘lsin.")
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(small, mask, None, bgd, fgd, GRABCUT_ITERS, cv2.GC_INIT_WITH_MASK)
    except cv2.error:
        raise BgRemoveError("Fon va obyektni ajratib bo‘lmadi. Fon bir xilroq rasm tanlang.")
    out = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    return out


def _clean(mask):
    """Remove specks, keep the main subject (+ big secondary parts), soften edge."""
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, k)
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, k)
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    if n <= 1:
        return mask
    areas = stats[1:, cv2.CC_STAT_AREA]
    biggest = areas.max()
    keep = [i + 1 for i, a in enumerate(areas) if a >= max(0.10 * biggest, 0.002 * mask.size)]
    return np.where(np.isin(labels, keep), 255, 0).astype(np.uint8)


def remove_background(content: bytes, color: str = "") -> bytes:
    """Return a transparent PNG (same size as the input) with the background removed."""
    bgr, src_alpha = _decode(content)
    h, w = bgr.shape[:2]

    # Composite any existing transparency on white so segmentation sees real pixels.
    work_src = bgr
    if src_alpha is not None and int(src_alpha.min()) < 255:
        a = (src_alpha.astype(np.float32) / 255.0)[:, :, None]
        work_src = (bgr.astype(np.float32) * a + 255.0 * (1 - a)).astype(np.uint8)

    scale = min(1.0, WORK_MAX_SIDE / float(max(h, w)))
    small = cv2.resize(work_src, (max(16, int(w * scale)), max(16, int(h * scale))),
                       interpolation=cv2.INTER_AREA) if scale < 1.0 else work_src.copy()

    mask_small = _clean(_segment(small, _hex_to_bgr(color)))
    frac = float(np.count_nonzero(mask_small)) / mask_small.size
    if frac < 0.01:
        raise BgRemoveError("Rasmda aniq asosiy obyekt topilmadi. Obyekt markazda va fondan farqli rangda bo‘lsin.")
    if frac > 0.985:
        raise BgRemoveError("Fon va obyektni ajratib bo‘lmadi. Fon bir xilroq rasm tanlang.")

    # Soft edge: feather at working resolution, then upscale smoothly.
    soft = cv2.GaussianBlur(mask_small, (0, 0), sigmaX=1.2)
    soft = cv2.erode(soft, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    alpha = cv2.resize(soft, (w, h), interpolation=cv2.INTER_LINEAR) if scale < 1.0 else soft
    if src_alpha is not None:
        alpha = (alpha.astype(np.uint16) * src_alpha.astype(np.uint16) // 255).astype(np.uint8)

    rgba = np.dstack([bgr, alpha])
    ok, png = cv2.imencode(".png", rgba, [cv2.IMWRITE_PNG_COMPRESSION, 6])
    if not ok:
        raise BgRemoveError("Natijani PNG ga yozib bo‘lmadi.")
    return png.tobytes()
