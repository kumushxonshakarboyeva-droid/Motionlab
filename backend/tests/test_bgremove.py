import os, sys, unittest
import cv2, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from bgremove import remove_background, BgRemoveError


def enc(arr, ext=".png"):
    ok, b = cv2.imencode(ext, arr)
    assert ok
    return b.tobytes()


def dec(png):
    return cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_UNCHANGED)


def scene(w=400, h=300, bg=(200, 120, 40), fg=(30, 30, 220), gradient=False, noise=0, seed=1):
    img = np.zeros((h, w, 3), np.uint8)
    img[:] = bg
    if gradient:
        g = np.linspace(0, 40, w).astype(np.uint8)
        img = np.clip(img.astype(int) + g[None, :, None], 0, 255).astype(np.uint8)
    cv2.circle(img, (w // 2, h // 2), min(w, h) // 4, fg, -1)
    if noise:
        rng = np.random.default_rng(seed)
        img = np.clip(img.astype(int) + rng.normal(0, noise, img.shape), 0, 255).astype(np.uint8)
    return img


def check(tc, out, w, h, min_in=0.95, max_out=0.05):
    a = dec(out)
    tc.assertEqual(a.shape, (h, w, 4))
    yy, xx = np.mgrid[:h, :w]
    r = min(w, h) // 4
    inside = (xx - w // 2) ** 2 + (yy - h // 2) ** 2 < (r * 0.85) ** 2
    outside = (xx - w // 2) ** 2 + (yy - h // 2) ** 2 > (r * 1.2) ** 2
    tc.assertGreater((a[:, :, 3][inside] > 200).mean(), min_in)
    tc.assertLess((a[:, :, 3][outside] > 50).mean(), max_out)


class T(unittest.TestCase):
    def test_flat_bg_png(self):
        check(self, remove_background(enc(scene())), 400, 300)

    def test_jpeg_with_noise(self):
        check(self, remove_background(enc(scene(noise=6), ".jpg")), 400, 300)

    def test_gradient_bg(self):
        check(self, remove_background(enc(scene(gradient=True, noise=3))), 400, 300)

    def test_webp(self):
        check(self, remove_background(enc(scene(), ".webp")), 400, 300)

    def test_large_image_keeps_size(self):
        check(self, remove_background(enc(scene(1600, 1200))), 1600, 1200)

    def test_color_hint(self):
        # bg colour is #2878c8 in RGB (BGR 200,120,40)
        check(self, remove_background(enc(scene()), color="#2878c8"), 400, 300)

    def test_existing_alpha_respected(self):
        s = scene()
        a = np.full(s.shape[:2], 255, np.uint8)
        a[:, :40] = 0
        out = dec(remove_background(enc(np.dstack([s, a]))))
        self.assertEqual(int(out[150, 10, 3]), 0)

    def test_empty(self):
        with self.assertRaises(BgRemoveError):
            remove_background(b"")

    def test_garbage(self):
        with self.assertRaises(BgRemoveError):
            remove_background(b"GIF89a" + b"0" * 100)

    def test_fake_png(self):
        with self.assertRaises(BgRemoveError):
            remove_background(b"\x89PNG\r\n\x1a\n" + b"0" * 50)

    def test_too_big_bytes(self):
        with self.assertRaises(BgRemoveError):
            remove_background(b"\x89PNG\r\n\x1a\n" + b"0" * (8 * 1024 * 1024))

    def test_tiny(self):
        with self.assertRaises(BgRemoveError):
            remove_background(enc(np.zeros((8, 8, 3), np.uint8)))

    def test_blank_image_rejected(self):
        with self.assertRaises(BgRemoveError):
            remove_background(enc(np.full((200, 200, 3), 128, np.uint8)))


if __name__ == "__main__":
    unittest.main(verbosity=2)
