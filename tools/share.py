"""Draw the icons and link-preview pictures from the site itself. Run after npm run build, then build again.
   pip install playwright pillow && playwright install chromium"""
import sys,io,base64; sys.path.insert(0,'tests')
from playwright.sync_api import sync_playwright
from PIL import Image
from server import serve,ARGS
U=serve(); gh=open('site/github-mark.svg').read(); mark=open('site/mark.txt').read()
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    g=b.new_page(viewport={'width':512,'height':512}); g.set_content('<style>*{margin:0}svg{display:block;width:512px;height:512px}</style>'+open('site/icon.svg').read())
    im=Image.open(io.BytesIO(g.screenshot())).convert('RGB'); im.save('site/icon-512.png'); im.resize((192,192),1).save('site/icon-192.png'); im.resize((180,180),1).save('site/apple-touch-icon.png'); g.close()
    g=b.new_page(viewport={'width':256,'height':256}); g.set_content('<style>*{margin:0;background:none}svg{display:block;width:256px;height:256px}</style>'+open('site/favicon.svg').read())
    Image.open(io.BytesIO(g.screenshot(omit_background=True))).save('site/favicon.ico',sizes=[(16,16),(32,32),(48,48)]); g.close()
    CSS='header nav,.say p,.acts,#tip{display:none!important}#hero{height:100vh;min-height:0}.logo{font-size:30px!important}.mk{width:50px!important;height:50px!important}.say h1{font-size:118px!important}.say{padding-bottom:40px}.go2{display:flex;align-items:center;gap:14px;margin-top:26px;font-size:29px;font-weight:640}.go2 svg{width:36px;height:36px;fill:currentColor}'
    for w,h,out in ((1200,630,'site/share.jpg'),(1280,640,'docs/social-preview.jpg')):
        g=b.new_page(viewport={'width':w,'height':h}); g.add_init_script('window.__test=1'); g.goto(U+'/'); g.add_style_tag(content=CSS)
        g.evaluate("gh=>{document.querySelector('.say').insertAdjacentHTML('beforeend','<div class=go2>'+gh+'Open source at tulsa3d.com</div>');dispatchEvent(new Event('resize'));const c=site.C;c.done();c.U.t.value=1.3;c.step(.02);c.draw()}",gh)
        g.screenshot(path=out,type='jpeg',quality=88); g.close()
    g=b.new_page(viewport={'width':1200,'height':630})
    g.set_content(f"<style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{b64('src/archivo.woff2')});font-weight:100 900;font-stretch:62% 125%}}*{{margin:0}}body{{height:630px;background:linear-gradient(#160a12a8,#0000 26%,#0000 45%,#160a12e8),url(data:image/jpeg;base64,{b64('site/sunset.jpg')}) 50% 40%/cover;color:#f8f1e0;font-family:A}}.l{{position:absolute;left:54px;top:34px;display:flex;gap:14px;align-items:center;font-weight:860;font-stretch:120%;font-size:30px}}.mk{{width:50px}}.mk path{{stroke-width:2.6;stroke-linejoin:round;stroke:currentColor}}.o path{{fill:none;stroke:#ebad21!important}}.s{{fill:currentColor}}h1{{position:absolute;left:54px;bottom:44px;font-size:96px;font-weight:860;font-stretch:122%;letter-spacing:-.035em;line-height:.94}}</style><div class=l>{mark}Tulsa3D</div><h1>Downtown Tulsa,<br>live in 3D</h1>")
    g.evaluate('document.fonts.ready'); g.wait_for_timeout(300); g.screenshot(path='site/share-city.jpg',type='jpeg',quality=88); b.close()
