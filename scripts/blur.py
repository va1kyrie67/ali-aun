"""Writes src/lib/blur.ts: a tiny blurred copy of every preview, inlined, so a card is never empty while its picture loads.
Run from the project folder after adding or changing pictures: python scripts/blur.py"""
import base64, glob, io, re
from PIL import Image
out = {}
for f in sorted(glob.glob('public/work/*.webp') + glob.glob('public/mail/*.webp') + glob.glob('public/reels/*.webp')):
    f = f.replace('\\', '/')
    if f.endswith('-s.webp'): continue
    im = Image.open(f).convert('RGB'); w, h = im.size
    if '/mail/' in f: im = im.crop((0, 0, w, min(h, int(w / 0.68))))  # only the part the card shows
    im = im.resize((14, max(6, round(14 * im.height / im.width))), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=38, method=6)
    out[f[6:-5]] = base64.b64encode(b.getvalue()).decode()
open('src/lib/blur.ts', 'w', newline='\n').write("/** made by scripts/blur.py */\nexport const BLUR: Record<string, string> = {\n" + ''.join(f"  '{k}': '{v}',\n" for k, v in out.items()) + "};\nexport const blur = (src: string): { backgroundImage?: string } => { const b = BLUR[src.replace('.webp', '')]; return b ? { backgroundImage: `url(data:image/webp;base64,${b})` } : {}; };\n")
print(len(out), 'stand-ins,', sum(map(len, out.values())) // 1024, 'KB')
