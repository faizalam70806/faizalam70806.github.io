"""Colours the flat drawings in like coloured pencil on rough paper, and makes the squared paper itself.
Run: <python with numpy, scipy, Pillow> -B art/pencil.py <folder of flat.mjs> <public/img>"""
import json, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]
info = json.load(open(f"{src}/info.json"))
load = lambda n: np.asarray(Image.open(f"{src}/{n}.png").convert("RGBA")).astype(np.float32) / 255
unit = lambda a: (a - a.mean()) / a.std()

def strokes(rng, h, w, angle, thick):
    """Noise pulled long in one direction: the strokes of a pencil."""
    n = int(np.hypot(h, w)) + 40
    a = nd.gaussian_filter(rng.normal(size=(n, n)), (thick, 34))
    a = nd.rotate(unit(a), angle, reshape=False, order=1)
    y, x = (n - h) // 2, (n - w) // 2
    return a[y:y + h, x:x + w]

def draw(name, seed, backing):
    fill, line = load(name + "-fill"), load(name + "-line")
    h, w, _ = fill.shape
    rng = np.random.default_rng(seed)
    dy, dx = (unit(nd.gaussian_filter(rng.normal(size=(h, w)), 16)) * 1.5 for _ in range(2))
    yy, xx = np.mgrid[:h, :w].astype(np.float32)
    move = lambda a, k=1, o=0: np.dstack([nd.map_coordinates(a[..., c], [yy + dy * k + o, xx + dx * k - o], order=1, mode="nearest") for c in range(a.shape[2])])
    grain = unit(nd.gaussian_filter(rng.normal(size=(h, w)), .8))
    s = strokes(rng, h, w, 38, 1.5) * .8 + strokes(rng, h, w, 52, 1.1) * .4
    f = move(np.dstack([fill[..., :3] * fill[..., 3:], fill[..., 3]]))
    a = f[..., 3]
    rgb = f[..., :3] / np.maximum(a, .02)[..., None]
    # Strokes end a little before or after the edge, and leave paper between them.
    edge = np.clip((nd.gaussian_filter(a, 1.6) - .5 + .13 * s) * 5 + .5, 0, 1) * (nd.gaussian_filter(a, 3) > .06)
    near = nd.distance_transform_edt(a < .5, return_distances=False, return_indices=True)
    rgb = np.where((a > .5)[..., None], rgb, rgb[near[0], near[1]])
    pig = np.clip(.8 + .2 * s + .1 * grain, .22, 1) * edge
    rgb = np.clip(rgb * (1 - .07 * np.clip(s, -1, 2))[..., None], 0, 1)
    colour, alpha = rgb, pig
    if backing:                                             # white paper under it, so that the squares do not shine through
        b = np.clip(move(line[..., 3:])[..., 0], 0, 1)
        alpha = pig + b * (1 - pig)
        colour = (rgb * pig[..., None] + (b * (1 - pig))[..., None] * np.array([.995, .99, .97])) / np.maximum(alpha, .01)[..., None]
    if info[name][2]:
        ink = np.dstack([(1 - line[..., 0]) * line[..., 3]])
        l = np.maximum(move(ink)[..., 0], .55 * move(ink, -1.2, 1.2)[..., 0])
        l = np.clip(l * (1.05 + .16 * grain + .12 * s), 0, 1) * .9
        colour = colour * (1 - l)[..., None] + np.array([.16, .16, .2]) * l[..., None]
        na = l + alpha * (1 - l)
        colour = np.where((alpha < .05)[..., None], np.array([.16, .16, .2]), colour); alpha = na
    return Image.fromarray((np.clip(np.dstack([colour, alpha]), 0, 1) * 255).round().astype(np.uint8), "RGBA")

def job(name):
    seed = sum(map(ord, name)) * 7
    if name.startswith(("toy", "luffy", "ship")):                              # three drawings of the same thing: they make it tremble
        f = [draw(name, seed + i, True) for i in range(3)]
        s = Image.new("RGBA", (f[0].width * 3, f[0].height))
        for i, x in enumerate(f): s.paste(x, (i * x.width, 0))
        s.save(f"{out}/{name}.webp", quality=62, alpha_quality=70, method=5)
    else:
        draw(name, seed, name.startswith(("sheet", "pencil", "loot", "fist"))).save(f"{out}/{name}.webp", quality=66, alpha_quality=66, method=5)

def paper(name, ground, lines, n=240, step=30):
    rng = np.random.default_rng(3)
    g = unit(nd.gaussian_filter(rng.normal(size=(n, n)), .9, mode="wrap")); wide = unit(nd.gaussian_filter(rng.normal(size=(n, n)), 9, mode="wrap"))
    y, x = np.mgrid[:n, :n]
    k = np.maximum((x % step == 0), (y % step == 0)) * np.clip(.8 + .25 * g, 0, 1)
    c = np.array(ground)[None, None] * (1 - k[..., None]) + np.array(lines)[None, None] * k[..., None] + (g * 1.5 + wide * .8)[..., None]
    Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", quality=70, method=6)
def hatch(name, colour, n=420):
    """White lines between the strokes, for the headings. It repeats without an edge."""
    rng = np.random.default_rng(5); fy, fx = np.meshgrid(np.fft.fftfreq(n), np.fft.fftfreq(n), indexing="ij"); s = 0
    for angle, thick, k in ((38, 1.3, .8), (52, 1, .4)):
        r = np.radians(angle); along, across = fx * np.cos(r) - fy * np.sin(r), fx * np.sin(r) + fy * np.cos(r)
        f = np.exp(-2 * np.pi ** 2 * ((along * 30) ** 2 + (across * thick) ** 2))
        s = s + k * unit(np.fft.ifft2(np.fft.fft2(rng.normal(size=(n, n))) * f).real)
    a = np.clip((unit(s) - .35) * .42 + .06 * unit(rng.normal(size=(n, n))), 0, .62)
    im = np.dstack([np.broadcast_to(np.array(colour, float), (n, n, 3)), a * 255]).astype(np.uint8)
    Image.fromarray(im, "RGBA").save(f"{out}/{name}.webp", quality=60, alpha_quality=55, method=5)
hatch("hatch", (251, 250, 245)); hatch("hatch-black", (30, 32, 40))
def tear(name, n=1200, h=30):
    """The torn upper edge of the black paper, with its white fibres. It repeats without an end."""
    rng = np.random.default_rng(11); x = np.zeros(n)
    for s, k in ((40, 5), (9, 3), (2, 1.1)): x += k * unit(nd.gaussian_filter1d(rng.normal(size=n), s, mode="wrap"))
    rim = 3.2 + 1.6 * unit(nd.gaussian_filter1d(rng.normal(size=n), 5, mode="wrap")); y = np.arange(h)[:, None]
    top = 14 + x * .8; cover = np.clip(y - top + rim, 0, 1); dark = np.clip(y - top - 1, 0, 1)[..., None]
    c = np.array([226, 224, 216.]) * (1 - dark) + np.array([30, 32, 40.]) * dark
    Image.fromarray(np.dstack([c, cover * 255]).astype(np.uint8), "RGBA").save(f"{out}/{name}.webp", quality=80, alpha_quality=80, method=5)
tear("tear")
paper("paper", (251, 250, 245), (209, 226, 242)); paper("paper-black", (30, 32, 40), (47, 52, 66))
with ThreadPoolExecutor(4) as pool: list(pool.map(job, info))
