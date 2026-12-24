#!/usr/bin/env python3
"""Mock test Listening uchun zaxira MP3 (espeak + ffmpeg). Ishlatish: python3 deploy/make-mock-audio.py"""
import json, os, sys, subprocess, tempfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = "import('./server/src/content/mock.js').then(m=>console.log(JSON.stringify(m.MOCK_TESTS.map(t=>({id:t.id,parts:t.listening.map(p=>p.audio)})))))"
tests = json.loads(subprocess.check_output(['node', '-e', js], cwd=root))
V = {'N': ('en-gb+m1', 45), 'M': ('en-gb+m3', 55), 'F': ('en-gb+f2', 60), 'M2': ('en-gb+m7', 35), 'F2': ('en-gb+f4', 50)}
out = os.path.join(root, 'client/public/mock-audio'); os.makedirs(out, exist_ok=True)
for t in tests:
    for i, lines in enumerate(t['parts'], 1):
        if os.path.exists(f'{out}/{t["id"]}-{i}.mp3') and '--all' not in sys.argv: continue
        with tempfile.TemporaryDirectory() as d:
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', '0.6', f'{d}/gap.wav'], check=True)
            with open(f'{d}/l.txt', 'w') as f:
                for k, (v, text) in enumerate(lines):
                    voice, pitch = V[v]
                    subprocess.run(['espeak', '-v', voice, '-p', str(pitch), '-s', '145', '-w', f'{d}/{k}.wav', text], check=True)
                    f.write(f"file '{d}/{k}.wav'\nfile '{d}/gap.wav'\n")
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{d}/l.txt', '-ac', '1', '-b:a', '40k', f'{out}/{t["id"]}-{i}.mp3'], check=True)
