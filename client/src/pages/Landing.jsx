import LangSwitch from '../components/LangSwitch.jsx';
import { _t } from '../lib/i18n.js';
import { Link } from 'react-router-dom';
import { CalendarCheck, Headphones, BookOpen, PenLine, Mic, MessageCircle, Languages, Video, Trophy, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { LEVELS } from '../lib/levels.js';

const FEATURES = [
  { icon: CalendarCheck, title: _t("Har daraja — 3 oy, 36 dars"), text: _t("Haftada 3 marta, guruh jadvalingiz bo'yicha yangi dars o'zi ochiladi. Qiyin mavzular 2 kunga bo'lingan.") },
  { icon: Headphones, title: _t("4 ko'nikma"), text: _t("Har darsda Reading, Listening, Writing va Speaking topshiriqlari.") },
  { icon: Mic, title: _t("Ovozli javoblar"), text: _t("Speaking vazifasini brauzerda yozib yuborasiz, o'qituvchi tinglab baholaydi.") },
  { icon: MessageCircle, title: _t("O'qituvchi bilan chat"), text: _t("Savollaringizni darhol o'qituvchingizga yozing; admin bilan alohida murojaat kanali.") },
  { icon: Video, title: _t("Jonli video darslar"), text: _t("Guruhingiz bilan onlayn darslarga bir tugma orqali qo'shiling.") },
  { icon: Languages, title: _t("Tarjimon va lug'at"), text: _t("Ichki tarjimon, izohli lug'at, talaffuz va shaxsiy lug'at daftari.") },
  { icon: Trophy, title: _t("XP va reyting"), text: _t("Har bir vazifa uchun ball, kunlik streak va guruhdoshlar bilan musobaqa.") },
  { icon: ShieldCheck, title: _t("Ishonchli manbalar"), text: _t("Dastur CEFR, Cambridge English Profile va IELTS rasmiy formatiga asoslangan.") },
];

export default function Landing() {
  return (
    <div className="gradient-hero min-h-full">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <img src="/logo-mark.webp" className="h-9 w-auto sm:h-11" alt="" />
          <span className="text-lg font-extrabold tracking-tight text-[#050b4a] sm:text-xl">English<span className="text-[#5b0be0]">Hub</span></span>
        </div>
        <div className="flex gap-2">
          <LangSwitch />
          <Link to="/login" className="btn-ghost max-sm:hidden">{_t("Kirish")}</Link>
          <Link to="/register" className="btn-primary">{_t("Boshlash")}</Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-8 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-semibold text-brand-700 shadow-sm">
            <Sparkles className="h-4 w-4" />{_t(" Beginner dan IELTS 7+ gacha")}</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">{_t("Ingliz tilini ")}<span className="bg-gradient-to-r from-brand-600 to-fuchsia-500 bg-clip-text text-transparent">{_t("har kuni")}</span>{_t(", o'qituvchingiz bilan o'rganing")}</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">{_t("EnglishHub — o'quv markazlari va o'qituvchilar uchun onlayn platforma. O'qituvchi o'z o'quvchilarini masofadan o'qitadi, platforma esa haftada 3 marta darajaga mos dars beradi.")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary px-6 py-3.5 text-base">{_t("Bepul boshlash ")}<ArrowRight className="h-5 w-5" /></Link>
            <Link to="/login" className="btn-outline px-6 py-3.5 text-base">{_t("Hisobim bor")}</Link>
          </div>
          <div className="mt-8 flex gap-8 text-sm">
            <div><div className="text-2xl font-extrabold text-slate-900">6</div><div className="text-slate-500">{_t("daraja")}</div></div>
            <div><div className="text-2xl font-extrabold text-slate-900">216</div><div className="text-slate-500">{_t("ta dars")}</div></div>
            <div><div className="text-2xl font-extrabold text-slate-900">4</div><div className="text-slate-500">{_t("ko'nikma")}</div></div>
            <div><div className="text-2xl font-extrabold text-slate-900">CEFR</div><div className="text-slate-500">{_t("standarti")}</div></div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-500/20 to-fuchsia-500/20 blur-2xl" />
          <div className="card overflow-hidden p-0">
            <div className="bg-gradient-to-br from-brand-600 to-violet-600 p-6 text-white">
              <div className="text-sm opacity-80">{_t("Bugungi dars · 4-dars")}</div>
              <div className="mt-1 text-2xl font-bold">Last weekend</div>
              <div className="mt-1 text-sm opacity-80">Past Simple: regular & irregular verbs</div>
            </div>
            <div className="grid grid-cols-2 gap-3 p-5">
              {[[BookOpen, 'Reading', 'bg-sky-50 text-sky-600', '✓ 3/3'], [Headphones, 'Listening', 'bg-emerald-50 text-emerald-600', '✓ 2/3'], [PenLine, 'Writing', 'bg-amber-50 text-amber-600', _t("Tekshiruvda")], [Mic, 'Speaking', 'bg-rose-50 text-rose-600', _t("Boshlash")]].map(([I, n, c, s]) => (
                <div key={n} className="rounded-xl border border-slate-100 p-4">
                  <div className={`mb-3 inline-flex rounded-lg p-2 ${c}`}><I className="h-5 w-5" /></div>
                  <div className="font-semibold">{n}</div>
                  <div className="text-xs text-slate-500">{s}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">{_t("Darajalar")}</h2>
        <p className="mx-auto mt-2 max-w-2xl text-center text-slate-500">{_t("Darajangizni bilmasangiz — ro'yxatdan o'tgach 20 savollik test orqali aniqlang.")}</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((l, i) => (
            <div key={l.id} className="card group overflow-hidden">
              <div className={`h-2 bg-gradient-to-r ${l.color}`} />
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-xs font-semibold text-slate-500">{l.cefr}</span>
                </div>
                <div className="mt-2 text-xl font-extrabold">{l.name}</div>
                <p className="mt-2 text-sm text-slate-500">{l.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <h2 className="text-center text-3xl font-extrabold tracking-tight">{_t("Platformada nimalar bor")}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="mb-4 inline-flex rounded-xl bg-brand-50 p-3 text-brand-600"><f.icon className="h-6 w-6" /></div>
              <div className="font-bold">{f.title}</div>
              <p className="mt-1.5 text-sm text-slate-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-10 text-center text-white sm:p-14">
          <h2 className="text-3xl font-extrabold sm:text-4xl">{_t("Bugun birinchi darsingizni boshlang")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">{_t("Ro'yxatdan o'ting, darajangizni aniqlang va o'qituvchingiz bilan bog'laning.")}</p>
          <Link to="/register" className="btn mt-8 bg-white px-7 py-3.5 text-base text-brand-700 hover:bg-white/90">{_t("Ro'yxatdan o'tish ")}<ArrowRight className="h-5 w-5" /></Link>
        </div>
        <p className="mt-10 text-center text-xs text-slate-400">{_t("O'quv dasturi Council of Europe CEFR, Cambridge English Profile va IELTS rasmiy formatiga muvofiq tuzilgan. Dars matnlari EnglishHub uchun original yozilgan.")}</p>
      </section>
    </div>
  );
}
