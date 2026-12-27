# Membuat suara dialog dengan Piper (suara Indonesia), dijalankan di GitHub Actions
import json, subprocess, sys, wave
import numpy as np
SR = 44100
MODEL = 'id_ID-news_tts-medium'
tl = json.load(open('src/timeline.json'))
subprocess.run([sys.executable, '-m', 'piper.download_voices', MODEL], check=True)
# satu model suara, dibedakan dengan tinggi nada
PITCH = {'kaizen': 0.88, 'aster': 1.08}
full = np.zeros(SR * 120)
dur = []
for i, l in enumerate(tl['lines']):
    subprocess.run([sys.executable, '-m', 'piper', '-m', MODEL, '-f', 'raw.wav', '--', l['text']], check=True)
    p = PITCH[l['who']]
    def render(speed):
        f = f"aresample={SR},asetrate={int(SR * p)},aresample={SR},atempo={speed / p:.4f},loudnorm=I=-16:TP=-2"
        out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'raw.wav', '-af', f, '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], check=True, capture_output=True).stdout
        return np.frombuffer(out, '<i2').astype(float) / 32768
    x = render(1.0)
    if len(x) / SR > l['max']:
        x = render(min(1.6, len(x) / SR / l['max'] + 0.02))
    a = int(l['at'] * SR)
    x = x[: len(full) - a]
    full[a:a + len(x)] += x
    dur.append(round(len(x) / SR, 2))
    print(l['who'], dur[-1], l['text'])
hop = SR // 30
env = np.array([np.sqrt(np.mean(full[i:i + hop] ** 2)) for i in range(0, len(full), hop)])
env = np.clip(env / max(np.percentile(env[env > 0.005], 90), 1e-6), 0, 1)
json.dump({'env': [round(float(v), 2) for v in env], 'dur': dur}, open('src/voice.json', 'w'))
with wave.open('voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(full, -1, 1) * 32767).astype('<i2').tobytes())
