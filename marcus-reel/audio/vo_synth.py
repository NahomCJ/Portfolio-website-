# The Kokoro model Marcus uses (kokoro-onnx, model-files-v1.0); "adam" = am_adam, lang en-us. Writes out/am_adam_LNN.wav
# setup: pip install kokoro-onnx soundfile; download kokoro-v1.0.onnx + voices-v1.0.bin next to it.
import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
lines = [
 "Every business has something worth seeing.",
 "But getting seen takes a brand, content, ads, and someone chasing every lead.",
 "That's a whole team. Most can't afford one.",
 "Marcus, for Marketing.",
 "Drop in your website.",
 "Marcus goes through your site, and grabs everything about your brand.",
 "Makes your U G C ads, and your launch film.",
 "Posts everywhere your customers are.",
 "Runs your ads, and keeps the winners.",
 "Finds you new customers. Their number, email, site, and what to pitch.",
 "And keeps it all running, on autopilot.",
 "Marcus. Marketing, handled.",
]
voice = sys.argv[1] if len(sys.argv)>1 else "am_adam"
for i, t in enumerate(lines, 1):
    s, sr = k.create(t, voice=voice, speed=1.0, lang="en-us")
    sf.write(f"out/{voice}_L{i:02d}.wav", s, sr)
    print(i, round(len(s)/sr,2), t)
