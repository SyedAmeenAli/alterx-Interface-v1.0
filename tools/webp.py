# Converts the PNG screenshots in a folder to WebP for the site: python3 tools/webp.py <from> <to>
import os, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
for f in sorted(os.listdir(src)):
    if not f.endswith('.png'):
        continue
    im = Image.open(os.path.join(src, f)).convert('RGB')
    out = os.path.join(dst, f[:-4] + '.webp')
    im.save(out, 'WEBP', quality=86, method=6)
    print('webp', f[:-4], im.size, os.path.getsize(out) // 1024, 'KB')
