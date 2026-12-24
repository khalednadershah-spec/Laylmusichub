import numpy as np, cv2, re, sys
from PIL import Image
sys.path.insert(0, "/home/claude/ftbuild"); from palette import GOLD, VIOLET
R = "/home/claude/laylmusichub/"
def hsv_of(hexc):
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5)); h, s, v = cv2.cvtColor(np.uint8([[[r, g, b]]]), cv2.COLOR_RGB2HSV_FULL)[0, 0]
    return h / 255 * 360, s / 255, v / 255
PINK = hsv_of("#F52B7B")
def shift(path_in, path_out, target, keep_hue_var=True):
    im = Image.open(path_in).convert("RGBA"); a = np.array(im).astype(np.float32); rgb = a[..., :3].astype(np.uint8)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV_FULL).astype(np.float32); h = hsv[..., 0] / 255 * 360; s = hsv[..., 1] / 255; v = hsv[..., 2] / 255
    th, ts, tv = hsv_of(target); dh = (h - PINK[0] + 180) % 360 - 180
    w = np.clip((45 - np.abs(dh)) / 15, 0, 1) * np.clip((s - 0.12) / 0.15, 0, 1)
    nh = (th + (dh if keep_hue_var else np.zeros_like(dh))) % 360; ns = np.clip(s * ts / PINK[1], 0, 1); nv = np.clip(v * tv / PINK[2], 0, 1)
    new = cv2.cvtColor(np.dstack([nh / 360 * 255, ns * 255, nv * 255]).round().astype(np.uint8), cv2.COLOR_HSV2RGB_FULL).astype(np.float32)
    out = rgb.astype(np.float32) * (1 - w[..., None]) + new * w[..., None]
    res = Image.fromarray(np.dstack([out.round().clip(0, 255).astype(np.uint8), a[..., 3].astype(np.uint8)]), "RGBA")
    if path_out.endswith(".webp"): res.save(path_out, quality=92, method=6)
    else: res.save(path_out)
    print(path_out, "recoloured px:", int((w > 0.5).sum()))
shift(R + "icons2-planchette.webp", R + "icons2-planchette-v.webp", VIOLET)
shift(R + "brand/favicon-32.png", R + "brand/favicon-gold-32.png", GOLD, keep_hue_var=False)
shift(R + "brand/apple-touch-icon.png", R + "brand/apple-touch-icon-gold.png", GOLD, keep_hue_var=False)
for src, dst in [("brand/layl-logo-pink.svg", "brand/layl-logo-gold.svg"), ("favicon.svg", "brand/favicon-gold.svg")]:
    t = open(R + src).read(); n = t.count('fill="#F52B7B"'); assert n >= 1; open(R + dst, "w").write(t.replace('fill="#F52B7B"', f'fill="{GOLD}"')); print(dst, "fills:", n)
