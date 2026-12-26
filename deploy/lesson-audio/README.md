# Dars audiolarini yasash

Darslar, daraja imtihonlari va mock testlarning Listening matnlaridan tayyor MP3 yasaydi. Natija: `client/public/lesson-audio/<matn xeshi>.mp3`.

- `cast.mjs` — kim gapirayotganini aniqlaydi va ovoz tanlaydi (ayolga ayol, erkakka erkak ovozi).
- `names.txt` — o'zbekcha ismlar talaffuzi. Yangi ism noto'g'ri aytilsa, shu yerga qo'shiladi.
- `make.py` — audioni yasaydi. Matni o'zgarmagan dars qayta yasalmaydi.

Dars matni o'zgarsa, faqat o'sha darsga yangi audio yasash kerak. Yasalmaguncha saytda brauzerning o'z ovozi ishlaydi.

## Kerakli narsalar
Python 3.10+, Node.js, ffmpeg. Ovoz modeli [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), ikkita fayl:
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 → `kokoro-v1.0.onnx` (326 MB) va `voices-v1.0.bin` (28 MB). Ularni bitta papkaga qo'ying, masalan `~/kokoro`.

```bash
python3 -m venv ~/kokoro/venv
```

```bash
~/kokoro/venv/bin/pip install kokoro-onnx
```

```bash
~/kokoro/venv/bin/python deploy/lesson-audio/make.py ~/kokoro
```

Bitta dars: oxiriga `--only beginner:6` (imtihon: `exam-beginner:1`, mock: `academic-4:2`). Yasash vaqti taxminan audio uzunligiga teng (hammasi 4–5 soat).
