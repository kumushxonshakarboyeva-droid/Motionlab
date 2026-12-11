import io, os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from PIL import Image
from validators import inspect_static_sticker, StickerError


def img(size, fmt, **kw):
    b = io.BytesIO()
    Image.new("RGBA", size, (255, 0, 0, 128)).save(b, fmt, **kw)
    return b.getvalue()


class T(unittest.TestCase):
    def test_png_ok(self):
        self.assertEqual(inspect_static_sticker(img((512, 512), "PNG"))["type"], "png")

    def test_png_rect_ok(self):
        r = inspect_static_sticker(img((512, 300), "PNG"))
        self.assertEqual((r["width"], r["height"]), (512, 300))

    def test_webp_lossy_ok(self):
        self.assertEqual(inspect_static_sticker(img((512, 512), "WEBP", lossless=False))["type"], "webp")

    def test_webp_lossless_ok(self):
        r = inspect_static_sticker(img((512, 400), "WEBP", lossless=True))
        self.assertEqual((r["width"], r["height"]), (512, 400))

    def test_wrong_size(self):
        with self.assertRaises(StickerError):
            inspect_static_sticker(img((300, 300), "PNG"))

    def test_too_big_dimension(self):
        with self.assertRaises(StickerError):
            inspect_static_sticker(img((512, 600), "PNG"))

    def test_fake_extension_gif(self):
        with self.assertRaises(StickerError):
            inspect_static_sticker(img((512, 512), "GIF"))

    def test_jpeg_rejected(self):
        b = io.BytesIO(); Image.new("RGB", (512, 512)).save(b, "JPEG")
        with self.assertRaises(StickerError):
            inspect_static_sticker(b.getvalue())

    def test_empty_and_garbage(self):
        for c in (b"", b"hello world" * 10, b"\x89PNG\r\n\x1a\n"):
            with self.assertRaises(StickerError):
                inspect_static_sticker(c)

    def test_oversize(self):
        with self.assertRaises(StickerError):
            inspect_static_sticker(img((512, 512), "PNG") + b"0" * (513 * 1024))


if __name__ == "__main__":
    unittest.main(verbosity=2)
