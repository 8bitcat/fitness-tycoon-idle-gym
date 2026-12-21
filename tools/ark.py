# Lägger skärmbilder bredvid varandra: python tools/ark.py ut.png bild1.png bild2.png ...
import sys
from PIL import Image
ut, filer = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in filer]
w = 390; h = int(ims[0].height * w / ims[0].width)
ark = Image.new('RGB', (w * len(ims) + 8 * (len(ims) - 1), h), (40, 40, 40))
for i, im in enumerate(ims): ark.paste(im.resize((w, h), Image.LANCZOS), (i * (w + 8), 0))
ark.save(ut)
