# EnglishHub — loyiha haqida to'liq ma'lumot

> Oxirgi yangilanish: **2026-yil 25-dekabr**
> Bu fayl loyihani uzoq vaqtdan keyin ochganda ham hammasini tushunish uchun. Loyihada biror narsa o'zgarsa, shu fayl ham yangilanadi (eng pastdagi "O'zgarishlar tarixi" bilan birga).
> ⚠️ GitHub'dagi kod **hammaga ochiq (public)**. Shuning uchun bu yerga parol, token va kalitlar **hech qachon yozilmaydi**, faqat ular qayerda turgani yoziladi.

## Mundarija
1. [Loyiha nima](#1-loyiha-nima)
2. [Muhim havolalar](#2-muhim-havolalar)
3. [Kirish va parollar](#3-kirish-va-parollar)
4. [Rollar](#4-rollar)
5. [Sahifalar: qaysi biri nima qiladi](#5-sahifalar-qaysi-biri-nima-qiladi)
6. [Asosiy qoidalar: dars, baho, ball](#6-asosiy-qoidalar-dars-baho-ball)
7. [O'quv dasturi](#7-oquv-dasturi)
8. [Ma'lumotlar qayerdan olingan](#8-malumotlar-qayerdan-olingan)
9. [Texnologiyalar](#9-texnologiyalar)
10. [Texnik tuzilishi](#10-texnik-tuzilishi)
11. [Ma'lumotlar bazasi](#11-malumotlar-bazasi)
12. [Kompyuterda ishga tushirish](#12-kompyuterda-ishga-tushirish)
13. [Saytga chiqarish va server](#13-saytga-chiqarish-va-server)
14. [Zaxira nusxa](#14-zaxira-nusxa)
15. [Muammo chiqsa](#15-muammo-chiqsa)
16. [Biror narsani o'zgartirish](#16-biror-narsani-ozgartirish)
17. [Ma'lum kamchiliklar va rejalar](#17-malum-kamchiliklar-va-rejalar)
18. [O'zgarishlar tarixi](#18-ozgarishlar-tarixi)

---

## 1. Loyiha nima

EnglishHub — ingliz tilini **Beginner'dan IELTS'gacha** onlayn o'rgatadigan platforma. O'quv markazi uchun qilingan: admin guruh ochadi, o'qituvchi guruhini boshqaradi, o'quvchi dars kunlarida yangi dars oladi.

- Brauzerda ham, Telegram ichida (Mini App) ham ishlaydi.
- Sayt yozuvlari 3 tilda: o'zbek, rus, ingliz. Dars matnlari tarjima qilinmaydi.
- 6 daraja × 36 dars = **216 dars**, 3131 ta so'z, 1821 ta savol, 1728 ta grammatika mashqi, 10 ta IELTS mock test (9 tasi to'liq, 1 tasi mini), 5 ta darajadan darajaga o'tish imtihoni.

## 2. Muhim havolalar

| Nima | Havola |
|---|---|
| Sayt | https://englishhub.adspot.asia |
| Kirish sahifasi (hamma uchun bitta) | https://englishhub.adspot.asia/login |
| **Admin panel** | https://englishhub.adspot.asia/login — admin login bilan kirilsa, bosh sahifaning o'zi admin panel bo'ladi |
| Admin: foydalanuvchilar | https://englishhub.adspot.asia/users |
| Admin: guruhlar | https://englishhub.adspot.asia/groups |
| Admin: ball almashtirish so'rovlari | https://englishhub.adspot.asia/exchanges |
| Ro'yxatdan o'tish (faqat o'quvchi) | https://englishhub.adspot.asia/register |
| Telegram bot | https://t.me/englishhub1bot |
| Kod (GitHub) | https://github.com/Anoraliyev-Miroxun/englishhub-platform |
| Sayt ishlayaptimi (tekshiruv) | https://englishhub.adspot.asia/api/health → `{"ok":true}` |

**Alohida admin sayt yo'q.** Hamma bitta joydan kiradi, sayt rolga qarab har xil menyu ko'rsatadi.

## 3. Kirish va parollar

| Nima | Qayerda turadi |
|---|---|
| Superadmin login va birinchi parol | Serverda `/data/superadmin-credentials.txt` (konteyner ichida). Parol keyin Profil sahifasida almashtirilgan bo'lsa, bu fayldagisi eskirgan |
| Telegram bot tokeni, `JWT_SECRET` | Serverda `/opt/englishhub/.env.production` |
| Sinov hisoblari | Kompyuterda, loyiha papkasidagi `sinov-hisoblar.txt` (GitHub'ga chiqmaydi) |
| Serverga kirish | SSH kalit bilan: `ssh root@173.212.254.95` |

Superadminning birinchi parolini ko'rish:

```bash
ssh root@173.212.254.95 "docker exec englishhub cat /data/superadmin-credentials.txt"
```

O'quvchi yoki o'qituvchi parolini unutsa: admin **Foydalanuvchilar** sahifasida unga yangi parol qo'yadi. Eski parolni hech kim ko'ra olmaydi (bazada shifrlangan).

## 4. Rollar

| Rol | Nima qila oladi |
|---|---|
| **Superadmin** | Hammasi, shu jumladan adminlarni yaratish. Birinchi ishga tushganda o'zi yaratiladi |
| **Admin** | O'qituvchi va o'quvchi qo'shish, guruhlar, ball almashtirish, e'lonlar, murojaatlar, barcha natijalar |
| **O'qituvchi** | O'z guruhlari: dastur, vazifa yaratish, Writing/Speaking baholash, natijalar, jonli dars, darajani o'zgartirish |
| **O'quvchi** | Darslar, vazifalar, mock testlar, so'z takrorlash, chat, reyting, ballar |

O'zi ro'yxatdan o'tgan odam **guruhsiz o'quvchi** bo'ladi, uni guruhga admin qo'shadi.

## 5. Sahifalar: qaysi biri nima qiladi

Sahifa kodi: `client/src/pages/`.

### Kirmagan odam uchun
| Manzil | Fayl | Vazifasi |
|---|---|---|
| `/` | `Landing.jsx` | Tanishtiruv sahifasi |
| `/login`, `/register` | `Auth.jsx` | Kirish va ro'yxatdan o'tish |

### O'quvchi
| Manzil | Fayl | Vazifasi |
|---|---|---|
| `/` | `student/StudentHome.jsx` | Bosh sahifa: bugungi dars, takrorlanadigan so'zlar, yangi vazifa, streak va XP |
| `/course` | `student/Course.jsx` | 36 ta dars ro'yxati, qaysi kuni ochilishi |
| `/lesson/:id` | `student/LessonPage.jsx` | Dars: grammatika va so'z, Reading, Listening, Writing, Speaking. Xodimlar uchun to'g'ri javoblari bilan ko'rinadi |
| `/tasks`, `/tasks/:id` | `student/Tasks.jsx`, `TaskPage.jsx` | O'qituvchi bergan vazifalar |
| `/level-exam`, `/level-exam/:id` | `student/LevelExam.jsx` | Keyingi darajaga o'tish imtihoni va natijasi (natijani o'qituvchi ham ochadi) |
| `/mock`, `/mock/:id` | `student/Mock.jsx`, `MockAttempt.jsx`, `MockExam.jsx` | IELTS mock test va natijasi |
| `/words` | `student/Words.jsx`, `DailyWords.jsx` | Kunlik so'z takrorlash, shaxsiy lug'at, kartochkalar |
| `/results` | `student/Results.jsx` | Natijalar va o'qituvchi izohlari |
| `/rewards` | `student/Rewards.jsx` | Ballarni o'qish to'loviga almashtirish so'rovi |
| `/placement` | `student/Placement.jsx` | Darajani aniqlash testi (20 savol) |

### O'qituvchi (admin ham kira oladi)
| Manzil | Fayl | Vazifasi |
|---|---|---|
| `/` | `teacher/TeacherHome.jsx` | O'qituvchi bosh sahifasi |
| `/students` | `teacher/Students.jsx` | O'quvchilar ro'yxati, darajasini o'zgartirish |
| `/plan` | `teacher/DailyPlan.jsx` | Guruh dasturi: darsni yashirish, bo'limini o'chirish, izoh, o'z vazifasi bilan almashtirish |
| `/assignments`, `/new`, `/:id/edit`, `/:id/results` | `teacher/Assignments.jsx`, `AssignmentEditor.jsx`, `AssignmentResults.jsx` | O'z vazifasini yaratish (tayyor andozalar bor) va natijalari |
| `/homework` | `teacher/Homework.jsx` | Kim qachon nechta foiz ishlagan, qaysi javobni belgilagan |
| `/review` | `teacher/Review.jsx` | Writing va Speaking'ni baholash (0–10 va izoh) |
| `/mock` | `teacher/MockReview.jsx` | Mock testlarning Writing/Speaking qismini baholash |
| `/lessons` | `teacher/Lessons.jsx` | Barcha darslar dasturi, o'z darsini qo'shish |

### Admin va superadmin
| Manzil | Fayl | Vazifasi |
|---|---|---|
| `/` | `admin/AdminHome.jsx` | Boshqaruv paneli: o'quvchi, o'qituvchi, guruh soni, faollik |
| `/users` | `admin/Users.jsx` | Odam qo'shish, tahrirlash, parol berish, o'chirish |
| `/groups` | `admin/Groups.jsx` | Guruh, o'qituvchisi, dars jadvali, o'quvchilari |
| `/exchanges` | `admin/Exchanges.jsx` | Ball almashtirish so'rovlarini tasdiqlash, kursni belgilash |

### Hamma uchun umumiy
| Manzil | Fayl | Vazifasi |
|---|---|---|
| `/chat` | `Chat.jsx` | Shaxsiy, guruh, umumiy chat va administratsiyaga murojaat |
| `/live` | `Live.jsx` | Jonli video darslar (Jitsi Meet) |
| `/leaderboard` | `student/Leaderboard.jsx` | Reyting |
| `/materials` | `Materials.jsx` | Qo'shimcha materiallar va manbalar |
| `/translator` | `TranslatorPage.jsx` | Tarjimon (12 til) va inglizcha izohli lug'at |
| `/announcements` | `Announcements.jsx` | E'lon yozish (faqat xodimlar) |
| `/profile` | `Profile.jsx` | Shaxsiy ma'lumot, parolni almashtirish, Telegram'ni uzish |

## 6. Asosiy qoidalar: dars, baho, ball

**Darslar ochilishi**
- Birinchi dars boshlangan kuni ochiladi, keyingilari guruhning har dars kunida bittadan. Jadvalga "Du/Chor/Ju" yoki "toq kunlar" kabi yozilsa, sayt kunlarni o'zi tushunadi. Yozilmasa Du/Chor/Ju deb olinadi (`server/src/schedule.js`).
- Har daraja: 3 oy, haftada 3 marta, 2 soatdan = 36 dars.

**Baholash**
- Reading, Listening, so'z va grammatika avtomatik tekshiriladi. **Baho birinchi urinishdan**, keyingisi faqat mashq.
- Writing va Speaking'ni o'qituvchi 0–10 ball bilan baholaydi. Writing'da so'z soni to'liq bo'lishi va bir xil so'z bilan to'ldirilmasligi kerak.
- Guruhsiz o'quvchining ishini barcha o'qituvchilar ko'radi, kim baholasa o'shaniki bo'ladi (`server/src/review.js`).

**Darajadan darajaga o'tish imtihoni** (`server/src/level-exam.js`)
- 5 ta: Beginner'dan IELTS darajasigacha. IELTS darajasining oxirida imtihon yo'q, o'rniga mock testlar.
- Darslarning 80% i (36 tadan 29 tasi) tugasa ochiladi. 45 daqiqa, 40 savol: 16 grammatika, 12 so'z, 6 Reading, 6 Listening. Grammatika va so'zlar har safar shu daraja darslaridan tasodifiy olinadi.
- **O'tish: 70%** (28 ta to'g'ri javob). O'ta olmasa, 1 kundan keyin boshqa savollar bilan qayta topshiradi.
- Guruhsiz o'quvchi o'tsa, keyingi darajaga avtomatik o'tadi. Guruhdagi o'quvchini **o'qituvchi o'tkazadi**: unga xabar boradi, `/students` sahifasida natija va "o'tkazish" tugmasi chiqadi.

**So'z takrorlash** (`server/src/words.js`)
- Boshlangan dars so'zlari 1, 3, 7, 30 kun oralab so'raladi. Xato qilinsa boshidan. To'rtta bosqichdan o'tsa yodlangan hisoblanadi.

**Ball (XP)**

| Ish | Ball |
|---|---|
| Reading / Listening | har to'g'ri javobga 5, yana +5 |
| So'z va grammatika mashqi | har to'g'ri javobga 1 |
| Writing / Speaking | topshirganga 15, baholangach baho × 2 |
| O'qituvchi vazifasi | ball × 5, yana +10 |
| Mock test | har to'g'ri javobga 2 |
| Kunlik so'z takrorlash | kuniga bir marta 5 |

Ball faqat birinchi topshirishda beriladi. Boshlang'ich kurs: **1 ball = 100 so'm, kamida 500 ball**. Admin buni `/exchanges` sahifasida o'zgartiradi. Almashtirilgan ball reytingdagi XP'ni kamaytirmaydi, faqat balansni kamaytiradi.

## 7. O'quv dasturi

| Daraja | CEFR | Darslar |
|---|---|---|
| Beginner | Pre-A1 – A1 | 36 |
| Elementary | A1 – A2 | 36 |
| Pre-Intermediate | A2 – B1 | 36 |
| Intermediate | B1 – B2 | 36 |
| Pre-IELTS | B1+ – B2 (band 4.5–5.5) | 36 |
| IELTS | B2 – C1 (band 6–7.5+) | 36 |

Har darsda: grammatika izohi (o'zbekcha), yangi so'zlar, 8 ta mashq, Reading matni, Listening, Writing va Speaking topshirig'i. Qiyin mavzular 2 kunga bo'lingan. Alohida takrorlash darslari **yo'q** (ataylab olib tashlangan).

- Dars matnlari: `server/src/content/units/*.txt`, har darajaga bitta fayl. Yozilish formati va reja: `units/PLAN.md`.
- Eski 48 ta dars: `server/src/content/{beginner,elementary,preIntermediate,intermediate,preIelts,ielts}.js`.
- Hammasini yig'adigan fayl: `course.js`. Tekshiruvchi: `check-course.mjs`.
- Mock testlar: `mock.js`, `mock-extra.js`, `mock-texts.js`, `mock-4-5.js`, `mock-6-7.js`, `mock-8-9.js` (yordamchi: `mock-kit.js`). O'zgarsa: `node server/src/content/check-mock.mjs` — 0 muammo bo'lishi kerak.
- Daraja imtihonining Reading va Listening matnlari: `level-exams.txt` (har darajaga 2 variant). Kirish testi: `placement.js`.

## 8. Ma'lumotlar qayerdan olingan

**Dars matnlari va savollari platforma uchun maxsus yozilgan**, kitobdan ko'chirilmagan (sun'iy intellekt — Claude yordamida). Cambridge yoki British Council kitoblari va haqiqiy IELTS testlari **mualliflik huquqi** sabab ko'chirilmagan. Ulardan faqat daraja, mavzu tartibi va imtihon formati olingan:

| Manba | Nima uchun ishlatilgan |
|---|---|
| [CEFR (Council of Europe)](https://www.coe.int/en/web/common-european-framework-reference-languages) | Darajalar A1–C1 |
| [English Grammar Profile (Cambridge)](https://englishprofile.org/) | Grammatika tartibi |
| [English Vocabulary Profile (Cambridge)](https://englishprofile.org/) | So'z darajasi |
| [British Council – EAQUALS Core Inventory](https://www.teachingenglish.org.uk/) | Mavzular ketma-ketligi |
| [Cambridge English](https://www.cambridgeenglish.org/learners/) | Topshiriq turlari |
| [IELTS.org](https://ielts.org/) | IELTS formati va baholash mezonlari |
| [LearnEnglish](https://learnenglish.britishcouncil.org/), [BBC Learning English](https://www.bbc.co.uk/learningenglish), [Take IELTS](https://takeielts.britishcouncil.org/take-ielts/prepare) | Qo'shimcha mashq havolalari |

**Mock testlar**
- 1-test va mini test: matn, savol va audio ssenariylari original.
- 2- va 3-test: Reading matnlari NASA, NOAA va NPS'ning ochiq matnlaridan qisqartirilgan. Writing Task 1 raqamlari [Jahon banki](https://data.worldbank.org) ma'lumoti (CC BY 4.0, manbasi ko'rsatilishi shart). Savollar original.
- 4–9-testlar: matn, savol va audio ssenariylari original. Har Reading matni ostida faktlar manbasi bor, asosiy sana va raqamlar Wikipedia bilan solishtirilgan. Task 1 raqamlari Jahon bankidan. Listening'dagi ismlar, joylar va narxlar o'ylab topilgan.

Bu ro'yxat kodda: `server/src/content/sources.js`.

**Matndagi haqiqiy faktlar.** Haqiqiy odam, voqea yoki raqam haqidagi darslarda (masalan Titanik, Orol dengizi, Kiruna) "Manbalar" bo'limida o'sha mavzu bo'yicha havola bor: NASA, UNESCO, NobelPrize.org, ielts.org, ilmiy maqolalar, muzey va statistika saytlari, qolganlariga Wikipedia. Ro'yxat: `server/src/content/fact-sources.js`. Ro'yxatda yo'q darslar asosan o'ylab topilgan hikoya, namuna insho yoki imtihon maslahati. Raqamlar 2026-yil dekabr holatiga, vaqt o'tishi bilan eskirishi mumkin.

**Audiolar:** 216 ta dars, daraja imtihonlari va mock testlarning Listening matni uchun audio [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) ovoz modeli (bepul, Apache 2.0) bilan oldindan yasaladi (qaysilari tayyorligi 17-bo'limda). Bu sun'iy, lekin tabiiyga yaqin ovoz: suhbatda har kimning ovozi alohida, britan va amerika talaffuzi bor. Fayllar `client/public/lesson-audio/` da, yasash yo'li `deploy/lesson-audio/README.md` da.

**Tashqi xizmatlar** (hammasi bepul, kalitsiz; o'zgarib yoki to'xtab qolishi mumkin)

| Xizmat | Nima qiladi |
|---|---|
| Google Translate (norasmiy manzil), zaxirasi MyMemory | Tarjimon |
| dictionaryapi.dev | Inglizcha izohli lug'at va talaffuz |
| meet.jit.si | Jonli video dars |
| Telegram Bot API | Bot va Mini App (token kerak) |
| Brauzerning o'z ovozi (Web Speech) | So'z talaffuzi, tayyor audiosi topilmagan dars, imtihon yoki mock test Listeningi |

## 9. Texnologiyalar

| Qism | Texnologiya |
|---|---|
| Sayt ko'rinishi (frontend) | React 19, Vite 8, Tailwind CSS 4, React Router 7, lucide-react (belgilar) |
| Server (backend) | Node.js 22, Express 5, Socket.io 4 (jonli chat va bildirishnoma) |
| Baza | SQLite (`better-sqlite3`), bitta fayl |
| Kirish va xavfsizlik | JWT (30 kun), bcrypt (parol shifrlash), helmet, so'rov cheklovi |
| Fayl yuklash | multer (ovozli javoblar, 15 MB gacha) |
| Joylash | Docker, Caddy (HTTPS sertifikatini o'zi yangilaydi) |
| Til | Hammasi JavaScript |

## 10. Texnik tuzilishi

```
Brauzer / Telegram Mini App
        │  https://englishhub.adspot.asia
        ▼
Caddy proksi (HTTPS)  →  Docker konteyner "englishhub" (8098 → 4000)
                            Node.js: API + chat + tayyor sayt fayllari
                                   │
                                   ▼
                        /data  (Docker volume: englishhub-data)
                          ├─ englishhub.db   — butun baza
                          └─ uploads/        — ovozli javoblar
```

```
teachingPlatform/
├─ LOYIHA.md               shu fayl
├─ README.md               qisqa tanishtiruv
├─ CLAUDE.md               AI yordamchi uchun qoidalar
├─ Dockerfile              konteyner yig'ish
├─ client/                 SAYT KO'RINISHI
│  ├─ public/              logo, ikonka, lesson-audio (darslar, daraja imtihonlari va mock testlar MP3 fayllari)
│  └─ src/
│     ├─ App.jsx           barcha manzillar va kim kira olishi
│     ├─ pages/            sahifalar (5-bo'lim)
│     ├─ components/       Layout (menyu), blocks (vazifa turlari), mock, ui, tarjimon
│     └─ lib/              api, auth, socket, telegram, i18n (tarjima), i18n-dict (ru/en lug'ati)
├─ server/
│  ├─ .env.example         sozlamalar namunasi
│  ├─ data/                lokal baza (GitHub'ga chiqmaydi)
│  └─ src/
│     ├─ index.js          server boshlanishi, chat ulanishi
│     ├─ db.js, auth.js    baza jadvallari; kirish, rol, streak va XP
│     ├─ schedule.js       dars kunlari
│     ├─ words.js          so'z takrorlash
│     ├─ audio.js          dars matniga mos tayyor MP3 ni topadi
│     ├─ level-exam.js     daraja imtihoni savollarini tuzadi
│     ├─ review.js         kim baholaydi, insho so'z soni
│     ├─ telegram.js       bot va Mini App
│     ├─ seed.js           darslarni bazaga yozadi, superadmin yaratadi
│     ├─ routes/           API (pastdagi jadval)
│     └─ content/          darslar va mock testlar (7-bo'lim)
├─ deploy/                 joylash skripti, audio yasovchi skript (lesson-audio)
└─ design/logos/           logo variantlari
```

| API | Fayl | Vazifasi |
|---|---|---|
| `/api/auth` | `routes/auth.js` | Kirish, ro'yxatdan o'tish, profil, Telegram orqali kirish |
| `/api/users` | `routes/users.js` | Foydalanuvchilar, o'qituvchining o'quvchilari |
| `/api/lessons` | `routes/lessons.js` | Kurs, dars, topshirish, uy vazifasi, baholash |
| `/api/assignments`, `/api/plan` | `routes/assignments.js` | O'qituvchi vazifalari, guruh dasturi |
| `/api/level-exam` | `routes/level-exam.js` | Darajadan darajaga o'tish imtihoni |
| `/api/mock` | `routes/mock.js` | Mock testlar |
| `/api/chat` | `routes/chat.js` | Chat |
| `/api/tools` | `routes/translate.js` | Tarjimon, lug'at, shaxsiy so'zlar, kunlik takrorlash |
| `/api/rewards` | `routes/rewards.js` | Ball almashtirish |
| `/api/groups`, `/announcements`, `/live`, `/materials`, `/leaderboard`, `/placement`, `/stats`, `/sources` | `routes/school.js` | Guruh, e'lon, jonli dars, materiallar, reyting, daraja testi, statistika |

Darslar kodda yozilgan. Server har ishga tushganda ularni bazaga yangilaydi, o'quvchi natijalari saqlanib qoladi.

## 11. Ma'lumotlar bazasi

Bitta fayl: `englishhub.db`. Jadvallarni server o'zi yaratadi.

| Jadval | Ichida nima bor |
|---|---|
| `users` | Hamma odamlar: rol, daraja, guruh, XP, streak |
| `groups` | Guruh, o'qituvchisi, jadvali |
| `lessons` | Darslar |
| `progress` | O'quvchining har dars bo'limi natijasi, javobi, bahosi |
| `assignments`, `assignment_submissions` | O'qituvchi vazifalari va topshirilgan ishlar |
| `group_plan` | Guruh dasturidagi o'zgarishlar |
| `level_exams` | Daraja imtihoni urinishlari: savollar, javoblar, foiz |
| `mock_attempts` | Mock test urinishlari |
| `saved_words`, `word_reviews` | Shaxsiy lug'at; so'z takrorlash jadvali |
| `messages`, `room_reads` | Chat xabarlari; qayergacha o'qilgani |
| `announcements`, `live_sessions`, `materials` | E'lon, jonli dars, material |
| `exchanges`, `settings` | Ball almashtirish so'rovlari; sozlamalar |

## 12. Kompyuterda ishga tushirish

Node.js 22 kerak. Birinchi marta, loyiha papkasida:

```bash
npm run install:all
```

```bash
cp server/.env.example server/.env
```

Keyin har safar:

```bash
npm run build
```

```bash
npm start
```

Ochiladi: http://localhost:4000. Kod yozayotganda ikkita terminalda `npm run dev:server` va `npm run dev:client` ishlatiladi (http://localhost:5173).

`.env` sozlamalari: `PORT`, `JWT_SECRET`, `SUPERADMIN_USERNAME`, `SUPERADMIN_PASSWORD`, `DATA_DIR`, `SEED_DEMO` (1 bo'lsa sinov hisoblari yaratiladi, **jonli saytda 0 bo'lsin**), `TELEGRAM_BOT_TOKEN`, `PUBLIC_URL`.

## 13. Saytga chiqarish va server

| | |
|---|---|
| Server | `173.212.254.95` (unda boshqa loyihalar ham bor, ehtiyot bo'ling) |
| Loyiha papkasi | `/opt/englishhub` |
| Konteyner | `englishhub`, port 8098 |
| Ma'lumotlar | `englishhub-data` Docker volume |
| HTTPS proksi | `/opt/proxy/Caddyfile` |
| DNS | `englishhub.adspot.asia` → A yozuvi → server IP |

Yangilash: avval kodni GitHub'ga yuborish (`git push`), keyin:

```bash
ssh root@173.212.254.95 "bash /opt/englishhub/deploy/docker-deploy.sh"
```

Skript yangi kodni oladi, yig'adi va konteynerni almashtiradi. Bir necha daqiqa oladi, oxirida `✅ englishhub ishlayapti` chiqadi. Baza o'chmaydi.

Boshqa serverga ko'chirish: Docker o'rnatish → `git clone` → eski `.env.production` va `/data` ni ko'chirish → skriptni ishga tushirish → Caddy va DNS'ni yangi serverga to'g'rilash.

## 14. Zaxira nusxa

⚠️ **Avtomatik zaxira hozircha yo'q.** Vaqti-vaqti bilan qo'lda oling. Nusxa ichida o'quvchilarning shaxsiy ma'lumoti bor, uni hech kimga bermang va GitHub'ga qo'ymang.

1. Serverda bazaning nusxasini yaratish:

```bash
ssh root@173.212.254.95 "docker exec englishhub node --input-type=module -e \"import D from 'better-sqlite3'; await new D('/data/englishhub.db').backup('/data/zaxira.db')\" && docker cp englishhub:/data/zaxira.db /root/englishhub-zaxira.db"
```

2. Kompyuterga olish:

```bash
scp root@173.212.254.95:/root/englishhub-zaxira.db ~/
```

Ovozli javoblar alohida turadi: `/data/uploads`.

## 15. Muammo chiqsa

| Muammo | Nima qilish kerak |
|---|---|
| Sayt ochilmayapti | `/api/health` ni ochib ko'ring. Keyin serverda `docker ps` va `docker logs --tail 50 englishhub` |
| Konteyner to'xtab qolgan | Serverda `docker restart englishhub` |
| Hamma hisobidan chiqib ketgan | `JWT_SECRET` o'zgargan, qayta kirish yetarli |
| Bot javob bermayapti | `.env.production` da `TELEGRAM_BOT_TOKEN` va `PUBLIC_URL` bormi, tekshiring. Token @BotFather'da |
| Tarjimon ishlamayapti | Tashqi bepul xizmat to'xtagan bo'lishi mumkin: `server/src/routes/translate.js` |
| Dars Listening ovozi sun'iy, bitta ovozda chiqyapti | O'sha dars matni o'zgargan yoki o'qituvchi qo'shgan dars: tayyor audiosi yo'q. `deploy/lesson-audio/README.md` bo'yicha yasang |
| Umuman ovoz chiqmayapti | Internet va telefon ovozini tekshiring. Tayyor audiosi yo'q darslar uchun Chrome yoki Edge kerak |
| Dars ochilmayapti | Guruh jadvalini va o'quvchi boshlagan sanani tekshiring |

## 16. Biror narsani o'zgartirish

| Nimani | Qayerda |
|---|---|
| Dars matni, savoli, so'zi | `server/src/content/units/*.txt`, keyin `node server/src/content/check-course.mjs` bilan tekshirish. Listening matni o'zgarsa, audiosini qayta yasash |
| Sayt yozuvi | Tegishli sahifa fayli. Rus va inglizcha tarjimasi `client/src/lib/i18n-dict.js` |
| Menyu | `client/src/components/Layout.jsx` |
| Yangi sahifa | `client/src/pages/` va `client/src/App.jsx` |
| Ball miqdori | `server/src/routes/lessons.js`, `assignments.js`, `mock.js`, `words.js` |
| Takrorlash oralig'i (1/3/7/30) | `server/src/words.js`, `STEPS` |
| Logo | `client/public/`, asl fayllar `design/logos/` |

## 17. Ma'lum kamchiliklar va rejalar

**Kamchiliklar**
- Audiolar kompyuter ovozida, jonli diktor emas. Hammasini odam eshitib chiqmagan.
- 2026-12-25 holatiga 216 darsdan 114 tasining audiosi tayyor (Beginner, Elementary to'liq; Pre-Intermediate deyarli to'liq). Qolgan darslar, daraja imtihonlari va yangi mock testlarda hozircha brauzer ovozi ishlaydi. Yasash: `deploy/lesson-audio/README.md`.
- O'qituvchi qo'shgan darslarda tayyor audio yo'q, telefonning o'z ovozi o'qiydi.
- Savollarning ko'pida "nega shu javob to'g'ri" degan izoh yo'q.
- Daraja imtihonida Writing va Speaking yo'q: ularni o'qituvchi darslarda ko'radi.
- Daraja testi faqat grammatika va so'zni tekshiradi.
- 216 dars, 10 mock test va daraja imtihonlarini sun'iy intellekt to'liq o'qib, faktlarini saytlar bilan solishtirgan (2026-12-25). O'qituvchi hammasini o'qib chiqmagan, xato qolgan bo'lishi mumkin.
- Avtomatik zaxira nusxa yo'q.

**Rejalar:** daraja sertifikati, Writing/Speaking uchun sun'iy intellekt yordamchisi (pullik).

## 18. O'zgarishlar tarixi

Batafsili: `git log` yoki GitHub'dagi Commits.

| Sana | Nima o'zgardi |
|---|---|
| 2026-12-25 | Darajadan darajaga o'tish imtihonlari qo'shildi. Mock testlar 4 tadan 10 taga yetdi |
| 2026-12-25 | Hamma dars, savol va test qayta tekshirildi: noto'g'ri yoki eskirgan faktlar tuzatildi, darslarga fakt manbalari qo'shildi, ishlamaydigan havolalar almashtirildi. IELTS endi faqat kompyuterda topshirilishi yozildi |
| 2026-12-25 | Darslarga har xil ovozda tayyor audio (hozircha 114 tasiga) va yangi pleyer |
| 2026-12-25 | Kunlik so'z takrorlash. Baho birinchi urinishdan. Writing so'z soni qat'iy. Guruhsiz o'quvchi ishini o'qituvchilar ko'radi. Shu hujjat yozildi |
| 2026-12-24 | 4 ta IELTS mock test. Sayt 3 tilda (uz/ru/en). Yangi dastur: 6 × 36 = 216 dars, guruh jadvali bo'yicha ochiladi. Takrorlash darslari o'rniga 36 ta yangi dars |
| 2026-12-23 | Platforma yaratildi va serverga qo'yildi. Telegram Mini App. Yangi dizayn va logo. Uy vazifalari sahifasi. Ballarni to'lovga almashtirish. O'qituvchi vazifalari va guruh dasturi |
