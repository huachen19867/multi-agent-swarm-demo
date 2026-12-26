import base64, json, os, subprocess, threading, time, urllib.request
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from websockets.sync.client import connect
from PIL import Image
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
WORK = ROOT / '.work'
WORK.mkdir(exist_ok=True)
os.chdir(ROOT)
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
FF = imageio_ffmpeg.get_ffmpeg_exe()
OUT = ROOT / 'Swarm_Excel_Parody_1080p.mp4'
FPS = 30
TOTAL = 360

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass

def main():
    subprocess.run(['python', '-B', 'score.py'], check=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), QuietHandler)
    url = f'http://127.0.0.1:{server.server_port}/?render'
    threading.Thread(target=server.serve_forever, daemon=True).start()
    profile = WORK / 'chrome'
    proc = subprocess.Popen([
        CHROME, '--headless=new', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--window-size=1920,1080',
        '--force-device-scale-factor=1', '--remote-debugging-port=0',
        f'--user-data-dir={profile}', 'about:blank'
    ], stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            time.sleep(0.1)
            try:
                port = (profile / 'DevToolsActivePort').read_text().splitlines()[0]
                tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=1))
                ep = next(t['webSocketDebuggerUrl'] for t in tabs if t['type'] == 'page')
                break
            except Exception:
                pass
        else:
            raise RuntimeError('Chrome did not start')

        with connect(ep, max_size=32_000_000, proxy=None, ping_interval=None) as ws:
            sid = 0
            def call(method, **params):
                nonlocal sid
                sid += 1
                ws.send(json.dumps({'id': sid, 'method': method, 'params': params}))
                while True:
                    m = json.loads(ws.recv(timeout=60))
                    if m.get('id') == sid:
                        if 'error' in m: raise RuntimeError(m['error'])
                        return m['result']
            call('Page.enable')
            call('Runtime.enable')
            call('Emulation.setDeviceMetricsOverride', width=1920, height=1080, deviceScaleFactor=1, mobile=False)
            call('Page.navigate', url=url)
            for _ in range(120):
                time.sleep(0.08)
                res = call('Runtime.evaluate', expression='!!window.__ready', returnByValue=True)['result'].get('value')
                if res: break
            else:
                raise RuntimeError('Page did not load')

            cmd = [
                FF, '-hide_banner', '-loglevel', 'error', '-y',
                '-f', 'image2pipe', '-framerate', str(FPS), '-vcodec', 'mjpeg', '-i', 'pipe:0',
                '-i', str(WORK / 'sfx.wav'),
                '-map', '0:v', '-map', '1:a',
                '-vf', 'scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p',
                '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-profile:v', 'high',
                '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', '-movflags', '+faststart',
                str(OUT)
            ]
            t0 = time.perf_counter()
            picks = {}
            with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ff:
                for f in range(TOTAL):
                    call('Runtime.evaluate', expression=f'window.__renderFrame({f})', returnByValue=True)
                    img = base64.b64decode(call('Page.captureScreenshot', format='jpeg', quality=95, fromSurface=True, optimizeForSpeed=True)['data'])
                    ff.stdin.write(img)
                    if f in (35, 110, 220, 325):
                        picks[f] = WORK / f'pick_{f}.jpg'
                        picks[f].write_bytes(img)
                    if f % 60 == 0 or f == TOTAL - 1:
                        print(f'frame {f}/{TOTAL} ({time.perf_counter()-t0:.1f}s)', flush=True)
                ff.stdin.close()
                if ff.wait(): raise RuntimeError('ffmpeg failed')
            # Build 2x2 contact sheet
            sheet = Image.new('RGB', (1920, 1080))
            for idx, f in enumerate([35, 110, 220, 325]):
                im = Image.open(picks[f]).convert('RGB').resize((960, 540), Image.Resampling.LANCZOS)
                sheet.paste(im, ((idx % 2) * 960, (idx // 2) * 540))
            sheet.save(ROOT / 'contact_sheet.jpg', quality=94, subsampling=0)
            print('DONE:', OUT, OUT.stat().st_size, flush=True)
            call('Browser.close')
    finally:
        try: proc.wait(timeout=2)
        except Exception: proc.terminate()
        server.shutdown()

if __name__ == '__main__':
    main()
