"""Extend the Frostline master ending by 8 seconds.

The master was 2:59.00. Hackstead asks for a 3-5 minute demo video.
This script keeps the first 172.4 s of the final mix exactly as it is and
inserts an 8 s loop of the score before the original fade-out, so the end
card can hold longer. The visual side is extended by slowing the
end-card hold in ffmpeg (see shots/finalbuild/extend_video.sh).

In the final mix the score is the only sound after the voice ends at
170.36 s, and it matches music.wav with correlation 1.00 (5 ms offset,
time-varying gain from the loudness pass). The loop uses the same score
passage one 8-second cycle earlier (162.6-172.6 s) so the swell pattern
continues, and the original fade-out from 172.4 s follows it unchanged.
"""
import wave
import numpy as np

SR = 48000
T_NEW_END = 187.0      # new total length (3:07)
T1 = 172.4             # loop takes over here, just before the original fade
XF = 2.0               # crossfade length
EXTRA = 6.0            # loop body; with 2 s crossfades on both sides it adds 8.0 s net
S = 162.6              # score loop start (= T1 - 2 * 5.0, one 8 s cycle + 2 s back)
LAG = 0.005            # AAC priming delay measured between the mix and the score


def load(path):
    w = wave.open(path)
    assert w.getframerate() == SR and w.getnchannels() == 2, path
    a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
    return a.reshape(-1, 2).astype(np.float32) / 32768.0


def save(path, x):
    pcm = np.round(np.clip(x, -1.0, 1.0) * 32767.0).astype(np.int16)
    w = wave.open(path, 'wb')
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
    w.close()


def xfade(ta, tb):
    n = len(ta)
    k = np.linspace(0.0, 1.0, n, dtype=np.float32)[:, None]
    return ta * np.cos(k * np.pi / 2) + tb * np.sin(k * np.pi / 2)


def main():
    a = load('/tmp/final_a.wav')
    m = load('/tmp/music48.wav')
    lag = int(LAG * SR)

    # Score gain in the final mix just before the fade (speech is over by 170.4 s).
    i0, i1 = int((T1 - 0.3) * SR), int((T1 + 0.3) * SR)
    aa = a[i0:i1]
    mm = m[i0 - lag:i1 - lag]
    gb = float((aa * mm).sum() / (mm * mm).sum())
    print('loop gain %.4f (%.2f dB)' % (gb, 20 * np.log10(abs(gb))))

    def B(t0, t1):
        """Loop score on the output clock (same gain as the mix at T1)."""
        return gb * m[int(round(t0 * SR)) - lag:int(round(t1 * SR)) - lag]

    k = int(XF * SR)
    e = int(EXTRA * SR)
    s0 = int(round(T1 * SR))
    b = B(S, S + EXTRA + 2 * XF)      # 12 s: 2 s fade-in + 8 s loop + 2 s fade-out
    pre = a[s0:s0 + k]                # original full-level score followed by its fade
    post = a[s0:]                     # original fade-out (6.6 s)

    new = np.concatenate([
        a[:s0],                                   # untouched up to T1
        xfade(pre, b[:k]),                        # T1 .. T1+2      blend old -> loop
        b[k:k + e],                               # T1+2 .. T1+10   the 8 extra seconds
        xfade(b[k + e:], a[s0:s0 + k]),           # T1+10 .. T1+12  blend loop -> original fade
        a[s0 + k:],                               # rest of the original fade
    ], axis=0)

    n_total = int(round(T_NEW_END * SR))
    if len(new) < n_total:
        new = np.concatenate([new, np.zeros((n_total - len(new), 2), np.float32)], axis=0)
    new = new[:n_total]
    save('shots/finalbuild/master_audio_187.wav', new)
    print('wrote master_audio_187.wav: %.3f s (%d samples)' % (len(new) / SR, len(new)))


if __name__ == '__main__':
    main()
