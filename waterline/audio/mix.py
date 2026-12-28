"""Soundtrack: the original song at its own speed, plus a tap.
Song second s sits at s + 5. Once the resident dives (s = 141.15) the song is heard through water."""
import json, subprocess, numpy as np, soundfile as sf, os
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
SR, PRE, END, CUT, DIVE = 48000, 5.0, 158.6, 155.3, 141.15
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(R + '/build', exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', R + '/audio/source.mp3', '-ar', str(SR), '-ac', '2', R + '/build/src.wav'], check=True)
song, _ = sf.read(R + '/build/src.wav'); N = int((PRE + END) * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(3)
T = np.arange(N) / SR - PRE
i = int(PRE * SR); n = min(len(song), N - i); out[i:i + n] = song[:n]
lp = lambda x, f, o=4: sosfiltfilt(butter(o, f, fs=SR, output='sos'), x, axis=0)
ir = rng.standard_normal((int(1.6 * SR), 2)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 4)[:, None]; ir = lp(ir, 900, 2); ir /= np.sqrt((ir ** 2).sum(0))
wet = lp(out, 620) * 1.25 + lp(out, 2400, 2) * .22; tail = fftconvolve(wet, ir, axes=0)[:N] * .34; wet = wet + tail
k = np.clip((T - DIVE) / .16, 0, 1); k = k * k * (3 - 2 * k); out = out * (1 - k)[:, None] + wet * k[:, None]
def add(x, t, g=1.0):
    a = int((t + PRE) * SR); m = min(len(x), N - a); out[a:a + m] += (x[:m, None] if x.ndim == 1 else x[:m]) * g
def drip(f=900, d=.22):
    q = np.arange(int(d * SR)) / SR; fr = f * (1 + 1.1 * np.minimum(q / .05, 1)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-q * 28) * np.minimum(q / .002, 1)
def room(x, w=.35):
    y = np.concatenate([x, np.zeros(int(1.4 * SR))]); r = rng.standard_normal(int(1.2 * SR)) * np.exp(-np.arange(int(1.2 * SR)) / SR * 5); r /= np.sqrt((r ** 2).sum()); return y + w * fftconvolve(y, r)[:len(y)]
def whoosh(d, lo, hi, peak):
    m = int(d * SR); q = np.arange(m) / SR; x = rng.standard_normal((m, 2)); a = sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x, axis=0); e = np.where(q < peak, (q / peak) ** 2, np.exp(-(q - peak) * 3.2)); return a * e[:, None]
for t, f in [(-4.25, 900), (-3.79, 1010)]: add(room(drip(f)), t, .22)
# running tap, ducked away once the band comes in; it comes back when you are down there with it
m = N; w = rng.standard_normal((m, 2)); st = sosfilt(butter(2, [500, 5200], btype='band', fs=SR, output='sos'), w, axis=0) * (1 + .25 * np.sin(T * 23) * np.sin(T * 7.3))[:, None]
g = np.interp(T, [-3.8, -3.6, -.2, 2.5, 8], [0, .05, .05, .015, 0]); out += st * g[:, None]
low = lp(w, 420) * 5; flow = np.interp(T, [141, 149, 151.5, 152.4, 153.1, 153.3, 154.1, 154.3, 155.3], [0, .008, .03, .034, .024, .024, .013, .013, .004]); out += low * flow[:, None]
def creak(d=.7):
    q = np.arange(int(d * SR)) / SR; f = 210 + 90 * q / d + 14 * np.sin(q * 61); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * q / d) ** .7 * (.5 + .5 * np.sin(q * 140)); return lp(s, 1100, 2)
for t in (152.4, 153.35, 154.4): add(room(creak(), .5), t, .05)
add(whoosh(1.4, 200, 3800, .5), 25.25, .10); add(whoosh(1.6, 60, 1200, .35), 114.0, .10)
q = np.arange(int(1.8 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(34 + 40 * np.exp(-q * 7)) / SR) * np.exp(-q * 2.4), 61.64, .42)
add(whoosh(1.2, 300, 6000, .05), 141.08, .32); add(np.sin(2 * np.pi * np.cumsum(40 + 60 * np.exp(-q * 9)) / SR) * np.exp(-q * 4), 141.12, .32)
out[T > CUT] = 0; f = (T > CUT - .006) & (T <= CUT); out[f] *= np.linspace(1, 0, f.sum())[:, None]
add(room(drip(900), .6), 156.55, .3)
sf.write(R + '/build/raw.wav', out / max(1, np.abs(out).max() / .97), SR)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', R + '/build/raw.wav', '-af', 'volume=5dB,alimiter=limit=0.89:attack=4:release=70:level=disabled', '-ar', str(SR), '-c:a', 'pcm_s16le', R + '/build/mix.wav'], check=True)
