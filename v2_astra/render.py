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
OUTPUT = ROOT / 'Swarm_MultiApp_V2_1080p.mp4'
PICKS = [25, 93, 159, 302, 435, 508]
STILLS = {128: 1, 332: 2, 435: 3}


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
    stats = json.loads(result[result.rfind('{'):result.rfind('}')+1])
    count = int(re.findall(r'frame=\s*(\d+)', result)[-1])
    black = len(re.findall(r'pblack:', result))
    video = next(row.strip() for row in result.splitlines() if 'Video: h264' in row)
    audio = next(row.strip() for row in result.splitlines() if 'Audio: aac' in row)
    print(video, audio, sep='\n')
    print(f"{count} frames | black {black} | {stats['input_i']} LUFS | {stats['input_tp']} dBTP")
    assert 'Duration: 00:00:18.00' in result and count == 540 and black == 0
    assert all(word in video for word in ['High', '1920x1080', 'bt709', '30 fps'])
    assert '48000 Hz, stereo' in audio and float(stats['input_tp']) <= -1.5
    assert abs(float(stats['input_i']) + 14) < 1
    for item in [OUTPUT, ROOT/'contact_sheet_v2.jpg', *sorted(ROOT.glob('still_act*.jpg'))]:
        print(item.name, item.stat().st_size)


def capture(socket, url, preview):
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
    for attempt in range(100):
        time.sleep(.08)
        if js('!!window.__ready'):
            break
    else:
        raise RuntimeError('Initialization failed')

    if preview:
        collisions = js('''(()=>{
          const hits={};
          for(let num=0;num<540;num++){
            const areas=window.__renderFrame(num);
            areas.forEach(({id,rect:[left,top,width,height]},index)=>{
              for(const other of areas.slice(index+1)){
                const [otherLeft,otherTop,otherWidth,otherHeight]=other.rect;
                if(left<otherLeft+otherWidth+2&&left+width+2>otherLeft&&top<otherTop+otherHeight+2&&top+height+2>otherTop)
                  (hits[id+'-'+other.id]??=[]).push(num);
              }
            });
          }return hits;
        })()''')
        print('Badge collisions:', collisions, flush=True)
    command = [FF, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe',
               '-framerate', '30', '-vcodec', 'png', '-i', 'pipe:0', '-i', str(WORK/'sfx.wav'),
               '-map', '0:v:0', '-map', '1:a:0', '-vf',
               'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p',
               '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
               '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-profile:v', 'high',
               '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', '-movflags', '+faststart', str(OUTPUT)]
    start = time.perf_counter()
    encoder = None if preview else subprocess.Popen(command, stdin=subprocess.PIPE)
    sheet = Image.new('RGB', (2400, 900))
    try:
        for number in sorted(set(PICKS+list(STILLS)+[0,50,165,213,255,330,375,460,490])) if preview else range(540):
            js(f'window.__renderFrame({number})')
            data = base64.b64decode(call('Page.captureScreenshot', format='png', fromSurface=True,
                                         optimizeForSpeed=True)['data'])
            if encoder:
                encoder.stdin.write(data)
            if preview or number in PICKS or number in STILLS:
                image = Image.open(io.BytesIO(data)).convert('RGB')
                assert image.size == (1920, 1080)
                if preview:
                    image.save(WORK / f'frame{number}.jpg', quality=95, subsampling=0)
                elif number in STILLS:
                    image.save(ROOT/f'still_act{STILLS[number]}.jpg', quality=98, subsampling=0)
                if number in PICKS:
                    position = PICKS.index(number)
                    sheet.paste(image.resize((800,450), Image.Resampling.LANCZOS),
                                (position % 3 * 800, position // 3 * 450))
            if number % 60 == 0 or number == 539:
                print(f'frame {number}/540 ({time.perf_counter()-start:.1f}s)', flush=True)
    finally:
        if encoder:
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError('Video encoding failed')
    sheet.save(WORK/'preview.jpg' if preview else ROOT/'contact_sheet_v2.jpg', quality=96, subsampling=0)
    call('Browser.close')


def main(preview):
    if not preview:
        subprocess.run([sys.executable, '-B', str(ROOT/'score.py')], check=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    profile = WORK/'chrome'
    process = subprocess.Popen([
        CHROME, '--headless=new', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', '--disable-sync', '--disable-extensions',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--window-size=1920,1080',
        '--force-color-profile=srgb', '--force-device-scale-factor=1', '--remote-debugging-port=0',
        f'--user-data-dir={profile}', 'about:blank'], stderr=subprocess.DEVNULL,
        env=dict(os.environ, TEMP=str(WORK), TMP=str(WORK)))
    try:
        for attempt in range(120):
            time.sleep(.1)
            try:
                port = (profile/'DevToolsActivePort').read_text().splitlines()[0]
                tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list', timeout=1))
                endpoint = next(tab['webSocketDebuggerUrl'] for tab in tabs if tab['type']=='page')
                break
            except (OSError, StopIteration, IndexError, ValueError):
                continue
        else:
            raise RuntimeError('Chrome did not start')
        with connect(endpoint, max_size=32000000, proxy=None, ping_interval=None) as socket:
            capture(socket, f'http://127.0.0.1:{server.server_port}/?render', preview)
    finally:
        try:
            process.wait(timeout=3)
        except subprocess.TimeoutExpired:
            process.terminate()
        server.shutdown()
        server.server_close()
    if not preview:
        verify()


if __name__ == '__main__':
    if '--verify' in sys.argv:
        verify()
    else:
        main('--preview' in sys.argv)
