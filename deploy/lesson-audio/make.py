#!/usr/bin/env python3
"""Darslar uchun tayyor MP3 yasaydi (Kokoro ovoz modeli, Apache 2.0). Qanday ishlatish: shu papkadagi README.md
  python make.py MODEL_PAPKASI [--part 0/2] [--only beginner:1]
Matni o'zgarmagan darslar qayta yasalmaydi: fayl nomi — matnning xeshi."""
import json, os, re, subprocess, sys, argparse
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(os.path.dirname(here))
ap = argparse.ArgumentParser(); ap.add_argument('models'); ap.add_argument('--part', default='0/1'); ap.add_argument('--only'); ap.add_argument('--out', default=os.path.join(root, 'client/public/lesson-audio')); ap.add_argument('--names', action='store_true'); ap.add_argument('--text', action='store_true')
a = ap.parse_args()

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
two = lambda n: ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def year(m):
    n = int(m[1]); hi, lo = divmod(n, 100)
    if 2000 <= n < 2010: w = 'two thousand' + (f' and {ONES[lo]}' if lo else '')
    else: w = two(hi) + (' hundred' if lo == 0 else f' oh {ONES[lo]}' if lo < 10 else ' ' + two(lo))
    if m[2]: w = re.sub(r'y$', 'ies', w) if w.endswith('y') else w + 's'
    return w
KEEP = {'OK', 'TV', 'IT', 'ID', 'AI', 'IELTS', 'USA', 'UK', 'CV', 'DNA', 'NASA', 'BBC', 'PPC'}
def say(t):
    t = t.replace('’', "'").replace('…', '...')
    t = re.sub(r'\b((?:[A-Z]|double)(?:-(?:[A-Z]|double))+)\b(?!-)', lambda m: ', '.join(m[1].split('-')), t)  # harflab aytish
    t = re.sub(r'\bLS6 3QT\b', 'L, S, 6, 3, Q, T', t); t = re.sub(r'\b(\d+)B\b', lambda m: two(int(m[1])) + ' B', t)
    t = re.sub(r'\b([a-z]+)(\d\d)\b', lambda m: f'{m[1]} {two(int(m[2]))}', t)
    t = re.sub(r'(?<![\d,.])(1[1-9]\d\d|20\d\d|2200)(s?)\b(?!,\d)', year, t)
    t = re.sub(r"\b[A-Z]{2,}\b", lambda m: m[0] if m[0] in KEEP else m[0].lower(), t)
    return re.sub(r'\s*—\s*', ', ', t).replace('"', '').strip()

jobs = json.loads(subprocess.check_output(['node', os.path.join(here, 'cast.mjs')]))
if a.only: lv, n = a.only.split(':'); jobs = [j for j in jobs if j['level'] == lv and j['no'] == int(n)]
if a.text:
    for j in jobs:
        for v, t, w in j['lines']:
            if say(t) != t: print(j['level'], j['no'], '|', say(t))
    sys.exit()
k, n = map(int, a.part.split('/')); jobs = jobs[k::n]
import numpy as np
from kokoro_onnx import Kokoro
tts = Kokoro(os.path.join(a.models, 'kokoro-v1.0.onnx'), os.path.join(a.models, 'voices-v1.0.bin'))
os.makedirs(a.out, exist_ok=True)

# O'zbekcha ismlar: inglizcha qoida bilan noto'g'ri o'qiladi, talaffuzi names.txt dan olinadi
NAMES = dict(x.split() for x in open(os.path.join(here, 'names.txt'), encoding='utf-8') if x.strip())
def phonemes(t, lang):
    p = tts.tokenizer.phonemize(t, lang)
    for name in sorted({x for x in re.findall(r"[A-Z][a-z]+", t) if x in NAMES}, key=len, reverse=True):
        bad = re.sub('[ˈˌ]', '', tts.tokenizer.phonemize(name, lang)).strip()
        pat = '(?<!\\w)[ˈˌ]?' + '[ˈˌ]?'.join(map(re.escape, bad)) + 'ɹ?' + "(?=(?:z|s|ɪz)?(?:[^\\wˈˌ]|$))"
        p, hit = re.subn(pat, NAMES[name], p)
        if not hit: print('TALAFFUZ TOPILMADI', name, '|', p[:80], flush=True)
    return p
if a.names:
    for j in jobs:
        for v, t, w in j['lines']: phonemes(say(t), 'en-gb' if v[0] == 'b' else 'en-us')
    print('ismlar tekshirildi'); sys.exit()
MAX_WPM = {'beginner': 125, 'elementary': 140, 'pre-intermediate': 150, 'intermediate': 160}
for j in jobs:
    out = os.path.join(a.out, j['file'] + '.mp3')
    if os.path.exists(out): continue
    gap = 0.7 if j['speed'] < 0.9 else 0.5
    pcm = [np.zeros(int(24000 * 0.3), np.float32)]
    for v, t, _ in j['lines']:
        x, sr = tts.create(phonemes(say(t), 'en-gb' if v[0] == 'b' else 'en-us'), voice=v, speed=j['speed'], is_phonemes=True)
        assert sr == 24000 and len(x) > 2400, (j['level'], j['no'], t)
        rms = np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)); x = x * min(0.09 / rms, 0.95 / np.abs(x).max())  # ovozlar balandligi teng
        pcm += [x.astype(np.float32), np.zeros(int(sr * gap), np.float32)]
    raw = np.concatenate(pcm)
    tmp = out + '.tmp'
    # Ovozlarning tezligi har xil: daqiqasiga so'z soni darajaga mos chegaradan oshsa, sekinlashtiriladi
    wpm = sum(len(t.split()) for _, t, _ in j['lines']) / (len(raw) / 24000) * 60
    tempo = min(1, max(0.7, MAX_WPM.get(j['level'].replace('exam-', ''), 170) / wpm))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', '24000', '-ac', '1', '-i', '-', '-af', f'atempo={tempo:.3f}', '-b:a', j.get('rate', '48k'), '-f', 'mp3', tmp], input=raw.tobytes(), check=True)
    os.replace(tmp, out)
    print(j['level'], j['no'], round(len(raw) / 24000, 1), 's', flush=True)
