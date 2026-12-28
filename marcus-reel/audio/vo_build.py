# Places the Kokoro (Marcus "Adam" voice, am_adam) VO lines on the beat grid -> audio/vo.wav + vo.json
# run: <kokoro venv>/bin/python audio/vo_build.py   (from marcus-reel/)
import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
G = json.load(open('beats.json')); P, O = G['period'], G['offset']; DUR = 48.0; SR = 48000
VOICE = 'ash'   # ElevenLabs 'Ash - Calm & Magnetic Narrative' (VU16byTywsWv5JpI8rbc, eleven_v4); 'am_adam' = the earlier Kokoro take
LINES = [  # (beat of speech onset, file, text)
  (1, 'L01', 'Every business has something worth seeing.'),
  (10, 'L02', 'But getting seen takes a brand, content, ads, and someone chasing every lead.'),
  (21, 'L03a', "That's a whole team."),
  (25.7, 'L03b', "Most can't afford one."),
  (32.3, 'L04', 'Marcus, for Marketing.'),
  (38, 'L05', 'Drop in your website.'),
  (41.1, 'L06', 'Marcus picks up your look, your voice, and your customers.'),
  (48, 'L07', 'Makes your UGC ads, and your launch film.'),
  (56, 'L08', 'Posts everywhere your customers are.'),
  (63, 'L09', 'Runs your ads, and keeps the winners.'),
  (70, 'L10', 'Finds you new customers. Their number, email, site, and what to pitch.'),
  (80, 'L11', 'And keeps it all running, on autopilot.'),
  (88.4, 'L12a', 'Marcus.'),
  (91.1, 'L12b', 'Marketing, handled.'),
]
out = np.zeros(int(DUR * SR)); meta = []
for u, f, txt in LINES:
    x, sr = sf.read(f'audio/vo/{VOICE}_{f}.wav'); x = resample_poly(x, SR, sr)
    env = np.abs(x); thr = env.max() * 0.03
    on = int(np.argmax(env > thr)); off = len(x) - int(np.argmax(env[::-1] > thr))
    x = x[max(0, on - int(0.01 * SR)):off + int(0.15 * SR)]
    t0 = O + u * P; i = int(t0 * SR); out[i:i + len(x)] += x[:len(out) - i]
    meta.append({'u': u, 'u1': round(u + (off - on) / SR / P, 2), 'text': txt})
    print(f'{f} u{u:>3} -> u{meta[-1]["u1"]:6.2f}  {txt}')
out = out / np.abs(out).max() * 10 ** (-3 / 20)
sf.write('audio/vo.wav', np.stack([out, out], 1), SR); json.dump(meta, open('audio/vo.json', 'w'), indent=1)
