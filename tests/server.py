"""Serve public/ for the tests, with a fixed weather report in place of the real one."""
import functools,http.server,threading,pathlib
ROOT=pathlib.Path(__file__).resolve().parent.parent/'public'
ARGS=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
REPORT=b'METAR KTUL 271253Z 34017G29KT 10SM CLR 02/M02 A3017 RMK AO2 T00221022'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        if self.path!='/api/weather': return super().do_GET()
        self.send_response(200); self.send_header('content-type','text/plain'); self.end_headers(); self.wfile.write(REPORT)
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)))
    threading.Thread(target=s.serve_forever,daemon=True).start(); return f'http://127.0.0.1:{s.server_port}'
