# Lagger scener bredvid varandra: python tools/omark.py ut.png <fore|efter> scen1 scen2 ...
import sys
from PIL import Image
ut,l,f=sys.argv[1],sys.argv[2],sys.argv[3:]
n=min(4,len(f)); r=-(-len(f)//n)
a=Image.new('RGB',(398*n,852*r))
for i,x in enumerate(f): a.paste(Image.open(f'tools/out/omritning/{x}-{l}.png').convert('RGB').resize((390,844),0),((i%n)*398,(i//n)*852))
a.save(ut)
