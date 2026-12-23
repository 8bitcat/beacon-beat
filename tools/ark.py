# Kontaktark: python tools/ark.py ut.png bild1 bild2 …  (sida vid sida, skala med S=0.5)
import sys, os
from PIL import Image
f=[Image.open(a).convert('RGB') for a in sys.argv[2:]]; s=float(os.environ.get('S','0.5')); k=int(os.environ.get('K','6'))
f=[i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS if s<1 else Image.NEAREST) for i in f]
w=max(i.width for i in f)+6; h=max(i.height for i in f)+6; r=-(-len(f)//k)
ut=Image.new('RGB',(w*min(k,len(f)),h*r),(90,20,90))
for n,i in enumerate(f): ut.paste(i,((n%k)*w+3,(n//k)*h+3))
ut.save(sys.argv[1])
