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
RNG = np.random.default_rng(289)


def place(frame, samples, level, pan=0):
    offset = round(frame * RATE / 30)
    samples = samples[:len(MIX) - offset]
    if samples.ndim == 1:
        samples = samples[:, None]
    MIX[offset:offset+len(samples)] += samples * level * np.sqrt([1-pan, 1+pan])


def noise(times, low, high):
    sections = signal.butter(2, [low, high], fs=RATE, btype='bandpass', output='sos')
    filtered = signal.sosfilt(sections, RNG.standard_normal(times.size))
    return filtered / filtered.std()


def tap(frame, pan, volume=1, key=False):
    times = np.arange(round(.088*RATE))/RATE
    speed = RNG.uniform(.9, 1.1)
    body = noise(times, 330, 1050 if key else 1550) * np.exp(-times*79)
    attack = noise(times, 1900, 5400) * np.exp(-times*290)
    release = np.roll(attack, round(.032*RATE*speed)) * .46
    sound = (.23*body + .16*attack + release*.19) * np.minimum(times*3400, 1)
    place(frame, np.tanh(sound*2.3), volume*.54, pan)


def tick(frame, pan, volume=1, terminal=False):
    times = np.arange(round(.13*RATE))/RATE
    frequency = 1280 if terminal else 1820
    pulse = np.sin(2*np.pi*times*(frequency-750*times)) * np.exp(-times*47)
    place(frame, pulse*np.minimum(times*900, 1), .31*volume, pan)
    tap(frame, pan, volume*.67)


def swipe(start, end, pan, volume):
    times = np.arange(round((end-start)*RATE/30))/RATE
    ratio = times/times[-1]
    env = np.sin(np.pi*ratio)**2
    thick = noise(times, 105, 530)*.71 + noise(times, 700, 2600)*.23
    breath = noise(times, 1500, 6300)*ratio*.21
    sweep = np.column_stack((thick+breath, np.roll(thick, 17)-breath))
    place(start, sweep*env[:, None], volume*.14, pan)


def typing(start, end, pan, level):
    current = start
    while current < end:
        tap(current, pan+RNG.uniform(-.06,.06), level*RNG.uniform(.61, 1.04), True)
        current += RNG.uniform(1.42, 2.78)


def build():
    for frame, pan in [(2,-.62),(15,-.5),(18,-.14),(29,.23),(34,-.6),(42,.08),
                       (54,-.18),(64,.04),(74,.1),(83,.15),(96,.36),(118,.04),(142,-.6),
                       (187,-.6),(188,.23),(211,.6),(236,-.36),(243,.26),(263,.64),
                       (357,-.55),(366,-.5),(368,.56),(407,-.28),(413,.56)]:
        tap(frame, pan)
    for start,end,pan,volume in [(18,37,-.48,.58),(81,106,.07,.92),(97,132,.38,.52),
                                 (171,189,.06,1.18),(188,206,.27,.52),(212,229,.6,.5),
                                 (243,258,.13,.48),(264,280,.58,.55),(286,335,.48,.38),
                                 (345,363,-.08,1.16),(366,391,-.47,.68),(407,432,-.1,.73),
                                 (473,493,.03,1.04)]:
        swipe(start,end,pan,volume)
    for start,end,pan,level in [(43,74,-.39,.77),(187,232,-.52,.8),(365,395,-.36,.71),
                                (368,410,.63,.6),(413,444,.6,.7)]:
        typing(start,end,pan,level)
    for frame in range(85,106,2):
        tap(frame,.09,.25)
    for frame in [105,125,132,169,206,229,253,258,278,280,308,335,391,395,432,471]:
        tick(frame, -.45 if frame in [391,395] else .21, .88)
    for frame in [244,252,260,268,276,284,292,300,309,318]:
        tick(frame,-.5,.63 if frame!=318 else 1,True)
    for frame in [422,438,454]:
        tick(frame,.72,.86)
    rate, chord = wavfile.read(ROOT/'assets'/'music-6s-b6caad8acdb8.wav')
    assert rate == RATE and chord.shape[1] == 2
    chord = chord.astype(float)/32768
    start = np.flatnonzero(np.max(np.abs(chord),axis=1)>.01)[0]
    chord = chord[start:start+RATE*2]
    chord[:96] *= np.linspace(0,1,96)[:, None]
    chord[-RATE:] *= np.cos(np.linspace(0,np.pi/2,RATE))[:,None]**2
    place(480,chord,.82)
    source = WORK/'mix.wav'
    wavfile.write(source,RATE,np.tanh(MIX*2.25).astype('float32'))
    command = [imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-nostats','-y','-i',str(source),'-af']
    target = 'loudnorm=I=-14.2:TP=-2.4:LRA=9'
    measurement = subprocess.run(command+[target+':print_format=json','-f','null','-'],
                                 capture_output=True, check=True, encoding='utf-8',errors='replace').stderr
    stats = json.loads(measurement[measurement.rfind('{'):measurement.rfind('}')+1])
    params = ''.join(f":measured_{key}={stats['input_'+key]}" for key in ['i','tp','lra','thresh'])
    filters = target+params+':offset='+stats['target_offset']+':linear=true:print_format=summary'
    subprocess.run(command+[filters,'-ar','48000','-ac','2','-c:a','pcm_s24le',str(WORK/'sfx.wav')],check=True)


if __name__ == '__main__':
    build()
