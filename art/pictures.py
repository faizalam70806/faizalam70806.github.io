"""Turns the screenshots into the small files of the page. Run: python3 art/pictures.py <folder with shots, shots-s>"""
import sys
from PIL import Image
S = sys.argv[1]
out = "public/img/"
def wide(name, src, box=None):
    i = Image.open(src).convert("RGB")
    if box: i = i.crop(box)
    if i.width > 1400: i = i.resize((1400, round(i.height * 1400 / i.width)), Image.LANCZOS)
    i.save(f"{out}{name}.webp", quality=84, method=6); print(name, i.size)
for n in ("late", "leaks", "stock", "triage", "update", "brain"): wide(n, f"{S}/src/{n}.png")
Image.open(f"{S}/live/studio-2.png").convert("RGB").save(out + "studio.webp", quality=80, method=6)
for n in ("write", "fix", "run", "debug"):
    Image.open(f"{S}/shots/{n}.png").convert("RGB").save(f"{out}xforge-{n}.webp", quality=82, method=6)
    i = Image.open(f"{S}/shots-s/{n}.png").convert("RGB")
    i = i.crop((i.width - 1050, i.height - 1090, i.width, i.height - 40))  # without the list of files
    i.save(f"{out}xforge-{n}-s.webp", quality=80, method=6)

# The small pictures that follow the pointer over the list.
from os.path import expanduser
H = expanduser("~/Projects/")
def peek(name, src, top=0):
    i = Image.open(src).convert("RGB"); w, h = i.size; k = max(440 / w, 260 / h)
    i = i.resize((round(w * k), round(h * k)), Image.LANCZOS); x = (i.width - 440) // 2; y = round((i.height - 260) * top)
    i.crop((x, y, x + 440, y + 260)).save(f"{out}peek-{name}.webp", quality=68, method=6)
for n, f in (("xforge", "xforge-run"), ("studio", "studio"), ("late", "late"), ("update", "update"), ("brain", "brain"), ("leaks", "leaks"), ("triage", "triage"), ("stock", "stock")): peek(n, out + f + ".webp")
peek("ryvex", H + "ryvex/edition/web/card.png", .5); peek("sales", H + "sales-performance-dashboard/dashboard/Dashboard_Preview.png")
peek("racing", H + "grand-prix-pencil-racing/docs/screenshot.jpg", .5); peek("snake", H + "snake-3d/capture/snake-3d.png", .5)
peek("tennis", f"{S}/peek/saltcliff-open.png", .3); peek("station", f"{S}/peek/harukaze-station.png", .5)
