"""Serve public/ for the tests, with a fixed weather report in place of the real one."""
import functools,http.server,threading,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent/'public'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
REPORT=b'METAR KTUL 271253Z 34017G29KT 10SM CLR 02/M02 A3017 RMK AO2 T00221022'
SENT=[]   # what the photo form posted
HANDLE=(pathlib.Path(__file__).resolve().parent/'city.js').read_bytes()
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if self.path=='/api/weather': self.reply('text/plain',REPORT)
        elif self.path=='/api/photo': self.reply('application/json',b'{"key":"test"}')
        else:
            if self.path.startswith('/city/'): self.path='/city/'   # a link to one place opens the same page
            if self.path.split('?')[0]=='/city/':   # the page as visitors get it, plus the tests' handle on it
                self.reply('text/html; charset=utf-8',(ROOT/'city/index.html').read_bytes().replace(b'</body>',b'<script>'+HANDLE+b'</script></body>')); return
            super().do_GET()
    def do_POST(self):
        SENT.append(self.rfile.read(int(self.headers['content-length']))); self.reply('application/json',b'{"message":"Got it."}')
    def reply(self,kind,body): self.send_response(200); self.send_header('content-type',kind); self.end_headers(); self.wfile.write(body)
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)))
    threading.Thread(target=s.serve_forever,daemon=True).start(); return f'http://127.0.0.1:{s.server_port}'
