import base64
import io
import json
import os
import re
import subprocess
import sys
import threading
import time
import urllib.request
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import imageio_ffmpeg
from PIL import Image
from websockets.sync.client import connect

ROOT = Path(__file__).resolve().parent
WORK = ROOT / '.work'
WORK.mkdir(exist_ok=True)
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
FF = imageio_ffmpeg.get_ffmpeg_exe()
OUTPUT = ROOT / 'Swarm_MultiApp_V3_1080p.mp4'
PICKS = [32, 98, 160, 268, 412, 514]
STILLS = {98: 'act1', 268: 'act2', 412: 'act3', 514: 'finale'}


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify():
    result = subprocess.run([
        FF, '-hide_banner', '-nostats', '-i', str(OUTPUT), '-vf',
        'blackframe=amount=98:threshold=32', '-af',
        'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'
    ], stderr=subprocess.PIPE, check=True, encoding='utf-8', errors='replace').stderr
    (WORK / 'ffmpeg.log').write_text(result, encoding='utf-8')
    stats = json.loads(result[result.rfind('{'):result.rfind('}') + 1])
    count = int(re.findall(r'frame=\s*(\d+)', result)[-1])
    black = len(re.findall(r'pblack:', result))
    video = next(row.strip() for row in result.splitlines() if 'Video: h264' in row)
    audio = next(row.strip() for row in result.splitlines() if 'Audio: aac' in row)
    print(video, audio, sep='\n')
    print(f"{count} frames | black {black} | {stats['input_i']} LUFS | {stats['input_tp']} dBTP")
    assert 'Duration: 00:00:18.00' in result and count == 540 and black == 0
    assert all(word in video for word in ['High', '1920x1080', 'bt709', '30 fps'])
    assert '48000 Hz, stereo' in audio and float(stats['input_tp']) <= -1.5
    assert abs(float(stats['input_i']) + 14) < 1.2
    for item in [OUTPUT, ROOT / 'contact_sheet_v3.jpg', *sorted(ROOT.glob('still_*.jpg'))]:
        print(item.name, item.stat().st_size)


def capture(socket, url):
    sequence = 0

    def call(method, **params):
        nonlocal sequence
        sequence += 1
        socket.send(json.dumps(dict(id=sequence, method=method, params=params)))
        while True:
            message = json.loads(socket.recv(timeout=90))
            if message.get('method') == 'Runtime.exceptionThrown':
                raise RuntimeError(message['params']['exceptionDetails'])
            if message.get('id') == sequence:
                if 'error' in message:
                    raise RuntimeError(message['error'])
                return message['result']

    def js(expression):
        response = call('Runtime.evaluate', expression=expression, returnByValue=True)
        if 'exceptionDetails' in response:
            raise RuntimeError(response['exceptionDetails'])
        return response['result'].get('value')

    call('Page.enable')
    call('Runtime.enable')
    call('Emulation.setDeviceMetricsOverride', width=1920, height=1080, deviceScaleFactor=1, mobile=False)
    call('Page.navigate', url=url)
    for _ in range(100):
        time.sleep(.08)
        if js('!!window.__ready'):
            break
    else:
        raise RuntimeError('Initialization failed')

    # Measure simultaneous active cursor density across all 540 frames
    density = js('''(()=>{
      let minWork=999,maxWork=0,sumWork=0,cntWork=0,overlaps=0;
      for(let f=0;f<540;f++){
        const res=window.__renderFrame(f);
        if(f<480){minWork=Math.min(minWork,res.activeCursors);maxWork=Math.max(maxWork,res.activeCursors);sumWork+=res.activeCursors;cntWork++;}
        const b=res.bounds;
        for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){
          const [ax,ay,aw,ah]=b[i].rect,[bx,by,bw,bh]=b[j].rect;
          if(ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by)overlaps++;
        }
      }
      return {minWork,maxWork,avgWork:+(sumWork/cntWork).toFixed(1),totalPairOverlaps:overlaps};
    })()''')
    print('Swarm density audit:', density, flush=True)

    command = [FF, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
               '-framerate', '30', '-vcodec', 'png', '-i', 'pipe:0', '-i', str(WORK / 'sfx.wav'),
               '-map', '0:v:0', '-map', '1:a:0', '-vf',
               'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p',
               '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
               '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-profile:v', 'high',
               '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', '-movflags', '+faststart', str(OUTPUT)]
    start = time.perf_counter()
    encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
    sheet = Image.new('RGB', (2400, 900))
    try:
        for number in range(540):
            js(f'window.__renderFrame({number})')
            data = base64.b64decode(call('Page.captureScreenshot', format='png', fromSurface=True,
                                         optimizeForSpeed=True)['data'])
            encoder.stdin.write(data)
            if number in PICKS or number in STILLS:
                image = Image.open(io.BytesIO(data)).convert('RGB')
                assert image.size == (1920, 1080)
                if number in STILLS:
                    image.save(ROOT / f'still_{STILLS[number]}.jpg', quality=96, subsampling=0)
                if number in PICKS:
                    position = PICKS.index(number)
                    sheet.paste(image.resize((800, 450), Image.Resampling.LANCZOS),
                                (position % 3 * 800, position // 3 * 450))
            if number % 60 == 0 or number == 539:
                print(f'frame {number}/540 ({time.perf_counter() - start:.1f}s)', flush=True)
    finally:
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Video encoding failed')
    sheet.save(ROOT / 'contact_sheet_v3.jpg', quality=95, subsampling=0)
    call('Browser.close')


def main():
    subprocess.run([sys.executable, '-B', str(ROOT / 'score.py')], check=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    profile = WORK / 'chrome'
    process = subprocess.Popen([
        CHROME, '--headless=new', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--disable-sync', '--disable-extensions',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--window-size=1920,1080',
        '--force-color-profile=srgb', '--force-device-scale-factor=1', '--remote-debugging-port=0',
        f'--user-data-dir={profile}', 'about:blank'], stderr=subprocess.DEVNULL,
        env=dict(os.environ, TEMP=str(WORK), TMP=str(WORK)))
    try:
        for _ in range(120):
            time.sleep(.1)
            try:
                port = (profile / 'DevToolsActivePort').read_text().splitlines()[0]
                tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=1))
                endpoint = next(tab['webSocketDebuggerUrl'] for tab in tabs if tab['type'] == 'page')
                break
            except (OSError, StopIteration, IndexError, ValueError):
                continue
        else:
            raise RuntimeError('Chrome did not start')
        with connect(endpoint, max_size=32000000, proxy=None, ping_interval=None) as socket:
            capture(socket, f'http://127.0.0.1:{server.server_port}/?render')
    finally:
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.terminate()
        server.shutdown()
        server.server_close()
    verify()


if __name__ == '__main__':
    main()
