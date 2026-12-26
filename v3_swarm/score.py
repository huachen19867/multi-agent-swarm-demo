import json
import subprocess
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent
WORK = ROOT / '.work'
WORK.mkdir(exist_ok=True)
RATE = 48000
MIX = np.zeros((18 * RATE, 2), dtype=np.float64)
RNG = np.random.default_rng(320)


def place(frame, samples, level, pan=0):
    offset = round(frame * RATE / 30)
    if offset < 0 or offset >= len(MIX):
        return
    samples = samples[:len(MIX) - offset]
    if samples.ndim == 1:
        samples = samples[:, None]
    pan = max(-0.85, min(0.85, pan))
    MIX[offset:offset + len(samples)] += samples * level * np.sqrt([1 - pan, 1 + pan])


def noise(times, low, high):
    sections = signal.butter(2, [low, high], fs=RATE, btype='bandpass', output='sos')
    filtered = signal.sosfilt(sections, RNG.standard_normal(times.size))
    return filtered / (filtered.std() + 1e-9)


def tap(frame, pan, volume=1.0, key=False):
    times = np.arange(round(.078 * RATE)) / RATE
    speed = RNG.uniform(.9, 1.1)
    body = noise(times, 360, 1100 if key else 1600) * np.exp(-times * 84)
    attack = noise(times, 2000, 5600) * np.exp(-times * 310)
    release = np.roll(attack, round(.028 * RATE * speed)) * .42
    sound = (.22 * body + .16 * attack + release * .18) * np.minimum(times * 3600, 1)
    place(frame, np.tanh(sound * 2.1), volume * .48, pan)


def micro_click(frame, pan, pitch=1.0, volume=0.35):
    times = np.arange(round(.034 * RATE)) / RATE
    blip = np.sin(2 * np.pi * times * (2200 * pitch - 900 * times)) * np.exp(-times * 165)
    crisp = noise(times, 2800, 6800) * np.exp(-times * 340) * 0.28
    sound = (blip * 0.65 + crisp) * np.minimum(times * 4500, 1)
    place(frame, sound, volume * 0.32, pan)


def tick(frame, pan, volume=1.0, terminal=False):
    times = np.arange(round(.125 * RATE)) / RATE
    frequency = 1320 if terminal else 1860
    pulse = np.sin(2 * np.pi * times * (frequency - 740 * times)) * np.exp(-times * 48)
    place(frame, pulse * np.minimum(times * 950, 1), .29 * volume, pan)
    tap(frame, pan, volume * .62)


def swipe(start, end, pan, volume):
    times = np.arange(round((end - start) * RATE / 30)) / RATE
    if times.size < 16:
        return
    ratio = times / times[-1]
    env = np.sin(np.pi * ratio) ** 2
    thick = noise(times, 110, 540) * .70 + noise(times, 720, 2600) * .22
    breath = noise(times, 1500, 6200) * ratio * .20
    sweep = np.column_stack((thick + breath, np.roll(thick, 17) - breath))
    place(start, sweep * env[:, None], volume * .13, pan)


def typing(start, end, pan, level):
    current = start
    while current < end:
        tap(current, pan + RNG.uniform(-.08, .08), level * RNG.uniform(.58, .98), True)
        current += RNG.uniform(1.3, 2.5)


def swarm_bed(start, end, density_per_sec, pan_range=(-0.75, 0.75), volume=0.45):
    t = float(start)
    step_avg = 30.0 / density_per_sec
    while t < end:
        pan = RNG.uniform(*pan_range)
        pitch = RNG.uniform(0.82, 1.32)
        micro_click(t, pan, pitch, volume * RNG.uniform(0.65, 1.15))
        t += RNG.uniform(step_avg * 0.55, step_avg * 1.45)


def build():
    # Primary lead clicks
    for frame, pan in [
        (4, -.60), (15, -.48), (22, -.12), (38, .18), (42, -.55), (56, .08),
        (60, .14), (94, .06), (126, .16), (144, -.55), (162, -.10),
        (186, -.58), (202, .22), (210, .58), (212, -.38), (216, .24), (226, .62),
        (357, -.52), (366, -.46), (376, -.32), (396, -.40), (404, -.12), (436, .08), (474, .68)
    ]:
        tap(frame, pan, .92)

    # High-density stereo swarm micro-click beds matching the 20+ concurrent workers
    swarm_bed(2, 142, density_per_sec=13.5, pan_range=(-0.75, 0.72), volume=0.52)
    swarm_bed(145, 176, density_per_sec=11.0, pan_range=(-0.65, 0.65), volume=0.44)
    swarm_bed(184, 342, density_per_sec=14.0, pan_range=(-0.75, 0.78), volume=0.50)
    swarm_bed(358, 474, density_per_sec=12.5, pan_range=(-0.78, 0.78), volume=0.48)
    swarm_bed(488, 514, density_per_sec=8.0, pan_range=(-0.72, 0.72), volume=0.35)

    # Swipes & window transitions
    for start, end, pan, volume in [
        (14, 44, -.46, .55), (60, 126, .08, .85), (46, 138, .35, .48),
        (172, 188, .05, 1.12), (186, 204, .26, .50), (194, 212, .58, .48),
        (200, 218, .16, .46), (210, 228, .58, .50), (232, 340, .48, .34),
        (346, 362, -.06, 1.12), (366, 396, -.44, .65), (404, 436, -.08, .70),
        (476, 496, .02, 1.02)
    ]:
        swipe(start, end, pan, volume)

    # Keyboard bursts
    for start, end, pan, level in [
        (18, 58, -.36, .74), (182, 256, -.52, .76),
        (366, 406, -.34, .68), (362, 412, .62, .58), (408, 456, .62, .66)
    ]:
        typing(start, end, pan, level)

    # Completion ticks & terminal stream beeps
    for frame in [42, 64, 94, 128, 144, 172, 202, 210, 216, 226, 302, 316, 334, 342, 396, 406, 436, 474]:
        tick(frame, -.42 if frame in [396, 406] else .20, .82)
    for frame in [222, 232, 242, 252, 264, 276, 288, 302, 316, 328]:
        tick(frame, -.52, .58 if frame != 328 else .95, True)
    for frame in [412, 433, 454]:
        tick(frame, .72, .84)

    # Celebratory finale chord from bundled audio asset
    rate, chord = wavfile.read(ROOT / 'assets' / 'music-6s-b6caad8acdb8.wav')
    assert rate == RATE and chord.shape[1] == 2
    chord = chord.astype(float) / 32768.0
    start = np.flatnonzero(np.max(np.abs(chord), axis=1) > .01)[0]
    chord = chord[start:start + RATE * 2]
    chord[:96] *= np.linspace(0, 1, 96)[:, None]
    chord[-RATE:] *= np.cos(np.linspace(0, np.pi / 2, RATE))[:, None] ** 2
    place(480, chord, .78)

    source = WORK / 'mix.wav'
    wavfile.write(source, RATE, np.tanh(MIX * 1.95).astype('float32'))
    command = [imageio_ffmpeg.get_ffmpeg_exe(), '-hide_banner', '-nostats', '-y', '-i', str(source), '-af']
    # Target TP=-2.8 guarantees post-AAC true peak stays safely below -1.5 dBTP!
    target = 'loudnorm=I=-14.2:TP=-2.8:LRA=8'
    measurement = subprocess.run(
        command + [target + ':print_format=json', '-f', 'null', '-'],
        capture_output=True, check=True, encoding='utf-8', errors='replace'
    ).stderr
    stats = json.loads(measurement[measurement.rfind('{'):measurement.rfind('}') + 1])
    params = ''.join(f":measured_{key}={stats['input_' + key]}" for key in ['i', 'tp', 'lra', 'thresh'])
    filters = target + params + ':offset=' + stats['target_offset'] + ':linear=true:print_format=summary'
    subprocess.run(command + [filters, '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', str(WORK / 'sfx.wav')], check=True)


if __name__ == '__main__':
    build()
