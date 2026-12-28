# خامات «كهربائي ليوم»: كلها مولّدة هنا (لا صور من الخارج) وتتكرر بلا فواصل. التشغيل: python3 tools/day-textures.py
import numpy as np
from PIL import Image
from pathlib import Path
OUT = Path(__file__).parent.parent / 'img/day'
R = np.random.default_rng(7)

def noise(h, w, fy, fx, oct=5, gain=0.5):
    """ضجيج متكرر الحواف: مجموع موجات عشوائية في مجال التردد."""
    s = np.zeros((h, w)); a = 1
    for _ in range(oct):
        g = R.standard_normal((max(1, int(fy)), max(1, int(fx)))); g = np.pad(g, ((0, 1), (0, 1)), mode='wrap')
        y = np.linspace(0, g.shape[0] - 1, h, endpoint=False); x = np.linspace(0, g.shape[1] - 1, w, endpoint=False)
        i, j = y.astype(int), x.astype(int); u, v = y - i, x - j; u, v = (u * u * (3 - 2 * u))[:, None], (v * v * (3 - 2 * v))[None]
        s += a * ((g[i][:, j] * (1 - v) + g[i][:, j + 1] * v) * (1 - u) + (g[i + 1][:, j] * (1 - v) + g[i + 1][:, j + 1] * v) * u); a *= gain; fy *= 2; fx *= 2
    return s / s.std()
def normal(hm, k):
    dx = (np.roll(hm, -1, 1) - np.roll(hm, 1, 1)) * k; dy = (np.roll(hm, -1, 0) - np.roll(hm, 1, 0)) * k
    n = np.stack([-dx, dy, np.ones_like(hm)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * 0.5 + 0.5
def save(name, a, q=82): Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype('uint8')).save(OUT / (name + '.webp'), quality=q, method=6)
def grain(h, w, k=1.0):
    """عروق خشب على امتداد x."""
    warp = noise(h, w, 3, 1, 3) * 0.05; y = np.arange(h)[:, None] / h + warp * 0.35
    rings = np.sin(2 * np.pi * (y * 9 * k + noise(h, w, 4, 1, 2) * 0.25)); fine = noise(h, w, h // 3, 5, 3, 0.7); pores = np.clip(noise(h, w, h // 2, 14, 2) - 1.4, 0, 1)
    return rings, fine, pores

# أرضية خشب: ألواح بطول متر في مربع مترين، 12 صفًا
N = 1024; rows = 12; ph = N / rows; col = np.zeros((N, N, 3)); hm = np.zeros((N, N)); base = np.array([0.56, 0.39, 0.25])
for r in range(rows):
    y0, y1 = int(round(r * ph)), int(round((r + 1) * ph)); off = int([0, .37, .71, .18, .54, .88][r % 6] * N / 2)
    for b in range(2):
        a, f, p = grain(y1 - y0, N // 2, 0.35 + R.random() * 0.5); tone = 1 + R.normal(0, 0.075); tint = 1 + np.array([R.normal(0, 0.012), 0, R.normal(0, 0.03)])
        v = tone * (1 + 0.045 * a + 0.05 * f - 0.22 * p); xs = (np.arange(N // 2) + off + b * N // 2) % N
        col[y0:y1, xs] = (base * tint)[None, None] * v[..., None]; h = 0.10 * f - 0.5 * p
        yy = np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1])[:, None]; xx = np.minimum(np.arange(N // 2), np.arange(N // 2)[::-1])[None]
        e = np.clip(np.minimum(yy, xx) / 2.2, 0, 1); hm[y0:y1, xs] = h + 2.4 * e; col[y0:y1, xs] *= (0.5 + 0.5 * e)[..., None]
save('floor', col, 80); save('floor-n', normal(hm, 0.42), 80)
# خشب الأثاث والأبواب
a, f, p = grain(512, 512, 1); v = 1 + 0.06 * a + 0.05 * f - 0.2 * p; save('wood', np.array([0.62, 0.45, 0.30])[None, None] * v[..., None], 82)
# لياسة الجدار
save('wall-n', normal(noise(512, 512, 40, 40, 4, 0.75), 0.10), 84)
# نسيج: سدى ولحمة
N = 512; y, x = np.mgrid[0:N, 0:N]; k = 40; cell = ((x * k // N) + (y * k // N)) % 2; u, v = (x * k / N) % 1, (y * k / N) % 1
hm = np.where(cell == 0, np.sin(np.pi * v) * (0.6 + 0.4 * np.sin(np.pi * u)), np.sin(np.pi * u) * (0.6 + 0.4 * np.sin(np.pi * v))) + 0.12 * noise(N, N, 90, 90, 2)
save('cloth-n', normal(hm, 1.1), 84); s = 0.78 + 0.2 * hm / hm.max() + 0.02 * noise(N, N, 60, 60, 2); save('cloth', np.repeat(s[..., None], 3, 2), 82)
# بلاط المدخل: أربع بلاطات في مربع 1.2 م
N = 1024; v = noise(N, N, 3, 3, 7, 0.6); veins = np.exp(-np.abs(noise(N, N, 2, 2, 6, 0.55)) * 16); c = np.array([0.80, 0.775, 0.735])[None, None] * (1 + 0.022 * v - 0.03 * veins)[..., None]; yy, xx = np.mgrid[0:N, 0:N]; d = np.minimum.reduce([yy % 512, 511 - yy % 512, xx % 512, 511 - xx % 512]); e = np.clip((d - 1.5) / 2, 0, 1)
for i in range(2):
    for j in range(2): c[i * 512:(i + 1) * 512, j * 512:(j + 1) * 512] *= 1 + R.normal(0, 0.016)
save('tile', c * (0.62 + 0.38 * e)[..., None], 82); save('tile-n', normal(2 * np.clip(d / 4, 0, 1), 0.6)[::2, ::2], 84)
# سجادة 2.4 × 1.7 م: إطار وخطوط هندسية بألوان الموقع
H, W = 724, 1024; yy, xx = np.mgrid[0:H, 0:W]; d = np.minimum.reduce([yy, H - 1 - yy, xx, W - 1 - xx]); navy, sand, clay = np.array([0.16, 0.25, 0.37]), np.array([0.80, 0.74, 0.63]), np.array([0.70, 0.40, 0.24])
c = np.tile(sand, (H, W, 1)); c[(d > 40) & (d < 78)] = navy; c[(d > 90) & (d < 98)] = clay
in_ = d >= 98; q = np.abs(((xx - W / 2) / 92) % 2 - 1) + np.abs(((yy - H / 2) / 92) % 2 - 1); c[in_ & (np.abs(q - 1) < 0.10)] = navy; c[in_ & (q < 0.34)] = clay; c[in_ & (q > 1.72)] = clay
save('rug', c * (0.9 + 0.055 * noise(H, W, 200, 280, 2) + 0.03 * noise(H, W, 6, 8, 3))[..., None], 80)
# المنظر خارج النافذة: سماء وتلال وبيوت بعيدة مضببة
H, W = 512, 1024; t = np.linspace(0, 1, H)[:, None, None]; sky = (1 - t) * np.array([0.42, 0.63, 0.90]) + t * np.array([0.93, 0.91, 0.84]); cl = np.clip(noise(H, W, 4, 3, 6, 0.55) * 0.45 - 0.05, 0, 1) * (1 - np.abs(np.linspace(-0.7, 1, H)))[:, None]; c = sky * (1 - cl[..., None] * 0.6) + cl[..., None] * 0.6
xs = np.arange(W); hill = lambda b, a, s: b + a * np.sum([np.sin(xs / W * 2 * np.pi * n + s * n * n) / n for n in range(1, 7)], 0)
for b, a, s, k in [(0.66, .035, 1.1, [0.60, 0.70, 0.76]), (0.73, .03, 2.3, [0.47, 0.60, 0.56]), (0.82, .025, .4, [0.36, 0.50, 0.33])]: c[np.arange(H)[:, None] > hill(b, a, s)[None] * H] = k
for _ in range(26):
    x0, w, h = int(R.integers(0, W - 60)), int(R.integers(26, 60)), int(R.integers(24, 66)); y1 = int(H * 0.86); tone = np.array([0.86, 0.80, 0.70]) * R.uniform(0.85, 1.08); c[y1 - h:y1, x0:x0 + w] = tone; c[y1 - h - 4:y1 - h, x0 - 2:x0 + w + 2] = tone * 0.72
    for wy in range(y1 - h + 7, y1 - 8, 13):
        for wx in range(x0 + 5, x0 + w - 7, 12): c[wy:wy + 6, wx:wx + 5] = [0.40, 0.48, 0.55]
c[int(H * 0.86):] = np.array([0.34, 0.47, 0.30]) * (1 + 0.06 * noise(H, W, 30, 60, 3)[int(H * 0.86):, :, None])
from PIL import ImageFilter
Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)).save(OUT / 'view.webp', quality=78, method=6)
