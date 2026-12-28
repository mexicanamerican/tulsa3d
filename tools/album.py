"""Small copies of the album's pictures for the row of thumbnails on the front page: site/NAME.jpg becomes site/NAME-s.jpg. Fills in each picture's size too."""
import json
from PIL import Image,ImageOps
A=json.load(open('site/album.json'))
for p in A:
    im=Image.open(f"site/{p['img']}.jpg").convert('RGB'); p['size']=list(im.size)
    ImageOps.fit(im,(336,222),Image.LANCZOS).save(f"site/{p['img']}-s.jpg",quality=78,optimize=True,progressive=True)
open('site/album.json','w').write('[\n'+',\n'.join(' '+json.dumps(p,ensure_ascii=False) for p in A)+'\n]\n'); print(len(A),'pictures')
