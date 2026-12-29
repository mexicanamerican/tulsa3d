"""Turns one plain T-shirt into the Tulsa flag (Jordan Winn, CC0)."""
import sys,numpy as np,cv2,base64
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]; WORK=ROOT/'tools/folk/work'; sys.path.insert(0,str(ROOT/'tests'))
from PIL import Image,ImageFilter
from server import ARGS
from playwright.sync_api import sync_playwright
svg='''<style>body{margin:0;background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="880" height="1040" viewBox="90 90 220 260"><circle cx="200" cy="200" r="105" fill="#ebad21"/><path fill="#ebad21" d="M125 200h30v120l-15 15-15-15zM185 200h30v150l-15 15-15-15zM245 200h30v120l-15 15-15-15z"/><circle cx="200" cy="200" r="75" fill="#c6202e"/><path fill="#f8f1e0" d="M243.300 200 219 211 221.650 237.500 200 222 178.350 237.500 181 211 156.700 200 181 189 178.350 162.500 200 178 221.650 162.500 219 189z"/></svg>'''
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS);g=b.new_page(viewport={'width':880,'height':1040});g.set_content(svg);g.wait_for_timeout(500);g.screenshot(path=str(WORK/'print.png'),omit_background=True);b.close()
T=np.array(Image.open(sys.argv[1]+'/Assets/Avatars/Adults/Male_Adult_16/Textures/m019_body_color.tga').convert('RGB'))[...,::-1].copy()
hsv=cv2.cvtColor(T,cv2.COLOR_BGR2HSV)
m=np.zeros(T.shape[:2],np.uint8);m[1080:1512,872:1168]=255
S=cv2.resize(T,(1024,1024),interpolation=cv2.INTER_AREA);sm=cv2.resize(m,(1024,1024))
S=cv2.inpaint(S,(sm>60).astype(np.uint8),9,cv2.INPAINT_TELEA)
# the shirt is every blue pixel in the middle panel and the two sleeves
h=cv2.cvtColor(S,cv2.COLOR_BGR2HSV).astype(int);blue=((h[...,0]>95)&(h[...,0]<125)&(h[...,1]>70)).astype(np.float32)
reg=np.zeros((1024,1024),np.float32);reg[25:890,325:700]=1;reg[430:596,0:325]=1;reg[430:596,700:]=1
a=cv2.GaussianBlur(cv2.morphologyEx(blue*reg,cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),1.0)[...,None]
L=cv2.cvtColor(S,cv2.COLOR_BGR2GRAY).astype(np.float32)/100
C=lambda *c:np.array(c[::-1],np.float32)
navy,gold,cream=C(27,50,84),C(235,173,33),C(246,238,220)
yy=np.arange(1024)[:,None,None].astype(np.float32);HEM=855;BAND=652;TOP=92;w=15
up=lambda d:np.clip(d+.5,0,1)                      # soft edges, one pixel wide
front=(yy>470).astype(np.float32);d=np.where(yy>470,yy-BAND,(TOP+HEM-BAND)-yy)    # how far below the stripe, front and back
flag=navy+(gold-navy)*up(d+w);flag=flag+(cream-flag)*up(d-w);flag=np.broadcast_to(flag,(1024,1024,3)).copy()
flag[430:596,:325]=navy;flag[430:596,700:]=navy
sh=np.clip(L[...,None],.35,1.5);out=S*(1-a)+np.clip(flag*np.where(flag.mean(-1,keepdims=True)>120,np.clip(sh,.5,1.12)**.8*.93,sh**1.2),0,255)*a
u=.86;k=.83;W,H=int(220*u),int(260*u*k);P=np.array(Image.open(WORK/'print.png').resize((W,H),Image.LANCZOS)).astype(np.float32);x,y=512-int(110*u),BAND-int(110*u*k)
al=P[...,3:]/255;R=out[y:y+H,x:x+W].copy();out[y:y+H,x:x+W]=R*(1-al)+np.clip(P[...,2::-1]*np.clip(sh[y:y+H,x:x+W],.6,1.15)**.8*.95,0,255)*al
cv2.imwrite(str(WORK/'tee_body.png'),out.astype(np.uint8))
