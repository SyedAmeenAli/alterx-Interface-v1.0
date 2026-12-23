# Builds sheets, GIFs and a ZIP from single 16x16 frames: python3 tools/sprites.py <frames> <out>
import os, sys, zipfile
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
BOTS = ['dev-1', 'dev-2', 'verifier', 'docs', 'deploy', 'security', 'tester', 'designer', 'data', 'ops']
MOODS = ['idle', 'work', 'wait', 'happy', 'sad', 'blink']
def frames(b, m):
    fs = sorted(f for f in os.listdir(src) if f.startswith(f'{b}-{m}-'))
    return [Image.open(os.path.join(src, f)).convert('RGBA') for f in fs]
up = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
for b in BOTS:
    sheet = Image.new('RGBA', (16 * 12, 16 * 6), (0, 0, 0, 0))
    for r, m in enumerate(MOODS):
        fr = frames(b, m)
        for c, im in enumerate(fr): sheet.paste(im, (c * 16, r * 16))
        big = [up(im, 8) for im in fr]
        # GIF with a transparent background, 230 ms a frame, looping
        pal = []
        for im in big:
            p = im.convert('RGB').quantize(colors=255, method=Image.Quantize.MEDIANCUT)
            mask = im.getchannel('A').point(lambda a: 255 if a < 128 else 0)
            p.paste(255, mask=mask); p.info['transparency'] = 255; pal.append(p)
        pal[0].save(os.path.join(dst, f'{b}-{m}.gif'), save_all=True, append_images=pal[1:], duration=230, loop=0, disposal=2, transparency=255, optimize=False)
    sheet.save(os.path.join(dst, f'{b}-sheet.png'))
    up(sheet, 4).save(os.path.join(dst, f'{b}-sheet-4x.png'))
row = Image.new('RGBA', (16 * 10, 16), (0, 0, 0, 0))
for i, b in enumerate(BOTS): row.paste(frames(b, 'idle')[0], (i * 16, 0))
up(row, 16).save(os.path.join(dst, 'all-bots-idle-4x.png'))
with zipfile.ZipFile(os.path.join(dst, 'alterx-bots.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir(dst)):
        if f.endswith(('.png', '.gif')): z.write(os.path.join(dst, f), 'alterx-bots/' + f)
print('sprites:', len(os.listdir(dst)), 'files,', os.path.getsize(os.path.join(dst, 'alterx-bots.zip')) // 1024, 'KB zip')
