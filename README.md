# EnglishHub — ingliz tilini onlayn o'rganish platformasi

**To'liq hujjat: [LOYIHA.md](LOYIHA.md)** — havolalar, sahifalar, texnik tuzilish, manbalar, server, zaxira nusxa.

O'quv markazlari va o'qituvchilar uchun platforma: o'qituvchi o'z o'quvchilarini masofadan o'qitadi, platforma esa har bir o'quvchiga guruhining dars kunlarida uning darajasiga mos yangi dars ochadi.

**Darajalar:** Beginner → Elementary → Pre-Intermediate → Intermediate → Pre-IELTS → IELTS

## Imkoniyatlar

| Rol | Nimalar qila oladi |
|---|---|
| **Super admin** | Hammasi + administratorlarni yaratish/boshqarish |
| **Admin** | O'qituvchi va o'quvchilarni qo'shish, guruhlar, statistika, murojaatlarga javob, e'lonlar |
| **O'qituvchi** | O'z o'quvchilari, Writing/Speaking tekshirish (baho + izoh), darajani o'zgartirish, o'z darslarini qo'shish, jonli dars, guruhga e'lon, materiallar (manbasi bilan) |
| **O'quvchi** | Darslar (Reading, Listening, Writing, Speaking + grammatika va lug'at), natijalar, XP/streak/reyting, so'z takrorlash, IELTS mock testlar, daraja testi |

- **Darslar:** har darajada 36 ta (jami 216), 3 oyga, haftada 3 marta. Reading va Listening avtomatik tekshiriladi; Writing va Speaking (ovoz yozib yuboriladi) o'qituvchiga boradi.
- **Chatlar (real vaqt, Socket.io):** o'qituvchi ↔ o'quvchi, guruh chati, administratsiyaga murojaat, barcha o'quvchilar uchun umumiy chat. Har bir xabarni bir bosishda tarjima qilish mumkin.
- **Tarjimon:** 12 til, izohli inglizcha lug'at va talaffuz; dars matnidagi istalgan so'zni bosib tarjimasini ko'rish va lug'atga saqlash.
- **Jonli darslar:** Jitsi Meet orqali guruh video darslari.
- **Manbalar:** dars matnlari platforma uchun original yozilgan; daraja, grammatika va IELTS formatlari CEFR, Cambridge English Profile, British Council va IELTS rasmiy manbalariga asoslangan. O'qituvchilar har darsning "Manbalar" bo'limida va "Materiallar → Dastur manbalari" sahifasida ko'radi. O'qituvchi qo'shgan har bir material/dars uchun manba ko'rsatish majburiy.

## Texnologiyalar

- Backend: Node.js 22, Express, Socket.io, SQLite (better-sqlite3), JWT
- Frontend: React 19, Vite, Tailwind CSS v4, lucide-react

## Lokal ishga tushirish

```bash
npm run install:all
cp server/.env.example server/.env   # JWT_SECRET ni o'zgartiring
npm run build                        # frontendni yig'ish
npm start                            # http://localhost:4000
```

Ishlab chiqish rejimi: `npm run dev:server` va `npm run dev:client` (http://localhost:5173).

Birinchi ishga tushishda superadmin yaratiladi. `SUPERADMIN_PASSWORD` berilmagan bo'lsa, tasodifiy parol `server/data/superadmin-credentials.txt` fayliga yoziladi. Kirgach parolni Profil sahifasida o'zgartiring.

## Serverga joylash

Hozirgi server (173.212.254.95) da loyiha Docker konteynerida ishlaydi, HTTPS'ni umumiy Caddy proksi (`/opt/proxy/Caddyfile`) beradi:

```bash
git clone https://github.com/Anoraliyev-Miroxun/englishhub-platform.git /opt/englishhub
bash /opt/englishhub/deploy/docker-deploy.sh        # konteyner: englishhub, host porti 8098
```

Caddyfile'dagi blok:

```
englishhub.adspot.asia {
	import le
	reverse_proxy host.docker.internal:8098
}
```

DNS: `englishhub.adspot.asia` → A yozuvi → server IP. Ma'lumotlar `englishhub-data` Docker volume'ida saqlanadi. Superadmin paroli birinchi ishga tushishda `/data/superadmin-credentials.txt` ga yoziladi (`docker exec englishhub cat /data/superadmin-credentials.txt`).

Docker'siz server uchun muqobil: `deploy/setup.sh` (PM2 + Nginx + Let's Encrypt).
