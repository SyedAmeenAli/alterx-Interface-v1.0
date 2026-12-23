# Rebuilds source/app/index.html (one self-contained file) from shell.html, style.css and app.js.
# Run from the repository root: python3 source/app/build.py
import base64, os
R = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(R, '..', '..', 'assets')
def ff(fam, w, path, style='normal'):
    return "@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, style, w, base64.b64encode(open(path, 'rb').read()).decode())
F = os.path.join(A, 'fonts')
f = ''.join(ff('Chillax', w, f'{F}/chillax-{w}.woff2') for w in (400, 500, 600))
f += ff('Silkscreen', 400, f'{F}/Silkscreen-normal-400.woff2') + ff('Pixelify Sans', '400 700', f'{F}/PixelifySans-normal-400_700.woff2') + ff('Tiny5', 400, f'{F}/Tiny5-normal-400.woff2') + ff('Jersey 10', 400, f'{F}/Jersey10-normal-400.woff2')
mark = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(A, 'img', 'app-mark.png'), 'rb').read()).decode()
h = open(os.path.join(R, 'shell.html')).read().replace('__CSS__', f + open(os.path.join(R, 'style.css')).read()).replace('__JS__', open(os.path.join(R, 'app.js')).read().replace('__MARK__', mark))
open(os.path.join(R, 'index.html'), 'w').write(h); print(len(h) // 1024, 'KB')
