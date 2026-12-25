"""Optional offline poster refresh after editing scenes. Requires Playwright + Chrome."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
from base64 import b64decode

docs = Path(__file__).resolve().parent.parent / 'docs'
folder = docs / 'assets' / 'steps'

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def posters():
    folder.mkdir(exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet, directory=str(docs))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(channel='chrome',headless=True)
        page = browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
        page.on('pageerror',lambda e:print('error',e))
        # Capture a settled frame in the same renderer used in the book.
        page.add_init_script('''const nativeFrame = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame = f => nativeFrame(t=>f(t+window.offsetMs));
        window.offsetMs=1800;''')
        page.goto(f'http://127.0.0.1:{server.server_port}/present.html')
        page.evaluate('document.fonts.ready')
        preferred=[2,3,3,3,2,2,2,2,2,2,2,2,2,3,2,2,1,2,4,3]
        for n,frame in enumerate(preferred,1):
            page.evaluate('(n)=>{location.hash="visual-"+n}',n)
            canvas=page.locator(f'.screen.active #motion-{n} .stage3d.ready canvas')
            canvas.wait_for(timeout=6500)
            page.evaluate('(frame)=>{ window.offsetMs=1800+(frame-1)*4450; }',frame+12*n)
            page.wait_for_selector(f'#motion-{n} .trace li:nth-child({frame}).lit',timeout=5000)
            b64=canvas.evaluate('(c)=>c.toDataURL("image/webp",0.94).split(",")[1]')
            (folder / f'{n}.webp').write_bytes(b64decode(b64))
            print('poster',n,flush=True)
        browser.close()
        server.shutdown()

if __name__=='__main__':
    posters()
