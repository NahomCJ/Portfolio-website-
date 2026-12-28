# widen a portrait clip's frames to 1920x1080: per-row background colour from the frame's own edges, feathered seam
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
W, H, w = 1920, 1080, 928
x0 = (W - w) // 2
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'crop=1288:1500:0:0,scale={w}:{H}:flags=lanczos,fps=30', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
n = len(p) // (w * H * 3)
fr = np.frombuffer(p, np.uint8).reshape(n, H, w, 3).astype(np.float32)
# one background for the whole clip (no flicker): median of the outer 24 px of each side across frames
L = np.median(fr[:, :, :24], axis=(0, 2)); R = np.median(fr[:, :, -24:], axis=(0, 2))
def smooth(c):
    im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8).reshape(H, 1, 3).repeat(8, 1)).filter(ImageFilter.GaussianBlur(40))
    return np.asarray(im, np.float32)[:, 0]
L, R = smooth(L), smooth(R)
bg = np.zeros((H, W, 3), np.float32)
bg[:, :x0 + 1] = L[:, None]; bg[:, x0 + w - 1:] = R[:, None]
t = np.linspace(0, 1, w)[None, :, None]; bg[:, x0:x0 + w] = L[:, None] * (1 - t) + R[:, None] * t
# soft vignette-free grain match: none; feather mask 90 px each side
f = 90; m = np.ones(w, np.float32); r = np.linspace(0, 1, f); m[:f] = r; m[-f:] = r[::-1]; m = m[None, :, None]
for i in range(n):
    o = bg.copy(); o[:, x0:x0 + w] = fr[i] * m + bg[:, x0:x0 + w] * (1 - m)
    Image.fromarray(o.astype(np.uint8)).save(f'{out}/{i + 1:03d}.jpg', quality=92)
print(n)
