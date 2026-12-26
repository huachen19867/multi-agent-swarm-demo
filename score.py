import numpy as np
from scipy.io import wavfile
from scipy import signal
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WORK = ROOT / '.work'
WORK.mkdir(exist_ok=True)
RATE = 48000
DUR = 12.0
N = int(RATE * DUR)
rng = np.random.default_rng(2026)

mix = np.zeros((N, 2), dtype=np.float64)

def add(t_sec, wave, gain=1.0, pan=0.0):
    i = round(t_sec * RATE)
    if i >= N or i + len(wave) <= 0:
        return
    s = max(0, i)
    e = min(N, i + len(wave))
    seg = wave[s - i : e - i] * gain
    mix[s:e, 0] += seg * np.sqrt(1 - pan)
    mix[s:e, 1] += seg * np.sqrt(1 + pan)

# Rapid playful UI clicks & keyboard ticks (0.1s .. 9.8s)
for _ in range(180):
    t = rng.uniform(0.1, 9.8)
    tt = np.arange(int(0.024 * RATE)) / RATE
    f = rng.uniform(1100, 2900)
    click = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 280)
    add(t, click, rng.uniform(0.04, 0.11), rng.uniform(-0.7, 0.7))

# Fast crisp mechanical typing bed (0.4s .. 3.0s)
for k in range(42):
    t = 0.4 + k * 0.058 + rng.uniform(-0.008, 0.008)
    tt = np.arange(int(0.018 * RATE)) / RATE
    tick = rng.normal(size=len(tt)) * np.exp(-tt * 380)
    sos = signal.butter(2, [900, 5200], btype='band', fs=RATE, output='sos')
    tick = signal.sosfilt(sos, tick)
    add(t, tick, 0.09, rng.uniform(-0.35, 0.35))

# Subtle energetic 128 BPM pulse under swarm (0.0s .. 9.8s)
beat = 60 / 128
for b in range(21):
    t = b * beat
    if t > 9.7: break
    tt = np.arange(int(0.18 * RATE)) / RATE
    kick = np.sin(2 * np.pi * (58 * tt + 2.4 * (1 - np.exp(-tt * 42)))) * np.exp(-tt * 18)
    add(t, kick, 0.22 if b % 4 == 0 else 0.14, 0.0)
    # Soft hi-hat tick on off-beat
    ht = np.arange(int(0.04 * RATE)) / RATE
    hat = rng.normal(size=len(ht)) * np.exp(-ht * 110)
    add(t + beat * 0.5, hat, 0.025, 0.3 if b % 2 else -0.3)

# Completion celebratory major chord chime at 9.8s
for idx, freq in enumerate([523.25, 659.25, 783.99, 1046.5]):
    tt = np.arange(int(1.8 * RATE)) / RATE
    tone = (np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(4 * np.pi * freq * tt)) * np.exp(-tt * 2.2)
    tone *= 1 - np.exp(-tt * 220)
    add(9.8 + idx * 0.055, tone, 0.18, (idx - 1.5) * 0.35)

# Master polish
mix = np.tanh(mix * 1.15) * 0.85
fade = int(0.45 * RATE)
mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
wavfile.write(WORK / 'sfx.wav', RATE, (mix * 32767).astype(np.int16))
print('Wrote', WORK / 'sfx.wav', mix.shape)
