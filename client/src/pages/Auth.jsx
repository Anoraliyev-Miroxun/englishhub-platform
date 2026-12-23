import { isTelegram } from '../lib/telegram.js';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { LEVELS } from '../lib/levels.js';
import { Field } from '../components/ui.jsx';

function Shell({ children, title, subtitle }) {
  return (
    <div className="flex min-h-full">
      <div className="relative hidden w-[46%] overflow-hidden bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10" />
        <Link to="/" className="relative flex items-center gap-3">
          <img src="/app-icon.svg" className="h-11 w-11 rounded-xl ring-2 ring-white/30" alt="" />
          <span className="text-2xl font-extrabold tracking-tight">EnglishHub</span>
        </Link>
        <div className="relative my-auto">
          <h2 className="text-4xl font-extrabold leading-tight">Har kuni bir qadam —<br />ingliz tilida erkin gapirishgacha.</h2>
          <p className="mt-4 max-w-md text-white/80">Beginner dan IELTS gacha 6 daraja, kunlik darslar va o'qituvchingiz bilan doimiy aloqa.</p>
          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            {[['📚', 'Kunlik darslar'], ['🎧', '4 ko\'nikma'], ['💬', "O'qituvchi bilan chat"], ['🏆', 'XP va reyting']].map(([e, t]) => (
              <div key={t} className="rounded-2xl bg-white/15 px-4 py-3 text-sm font-semibold backdrop-blur">{e} {t}</div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/60">CEFR · Cambridge English Profile · IELTS formatiga asoslangan dastur</div>
      </div>
      <div className="gradient-hero flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <img src="/favicon.svg" className="h-11 w-11" alt="" />
            <span className="text-2xl font-extrabold tracking-tight">English<span className="text-violet-600">Hub</span></span>
          </Link>
          <div className="card p-7 shadow-xl shadow-slate-900/5 sm:p-9">
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? 'text' : 'password'} className="input pr-10" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" tabIndex={-1}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await api('/auth/login', { method: 'POST', body: f });
      await login(r.token);
      nav('/');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Shell title="Xush kelibsiz! 👋" subtitle="Hisobingizga kiring va bugungi darsni boshlang">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Login"><input className="input" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="username" required /></Field>
        <Field label="Parol"><PasswordInput value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" required /></Field>
        {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
        {isTelegram && <div className="rounded-xl bg-sky-50 px-3 py-2 text-sm text-sky-800">✈️ Bir marta kiring — keyingi safar Telegram orqali avtomatik kirasiz.</div>}
        <button className="btn-primary w-full py-3" disabled={busy}><LogIn className="h-4 w-4" /> Kirish</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Hisobingiz yo'qmi? <Link to="/register" className="font-semibold text-brand-600">Ro'yxatdan o'ting</Link>
      </p>
    </Shell>
  );
}

export function Register() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', username: '', phone: '', password: '', level: 'placement' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await api('/auth/register', { method: 'POST', body: { ...f, level: f.level === 'placement' ? 'beginner' : f.level } });
      await login(r.token);
      nav(f.level === 'placement' ? '/placement' : '/');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Shell title="Ro'yxatdan o'tish" subtitle="Bir daqiqada hisob yarating — darslar bugundan boshlanadi">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Ism familiya"><input className="input" value={f.name} onChange={set('name')} required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Login"><input className="input" value={f.username} onChange={set('username')} placeholder="masalan: aziz_01" required /></Field>
          <Field label="Telefon"><input className="input" value={f.phone} onChange={set('phone')} placeholder="+998" /></Field>
        </div>
        <Field label="Parol" hint="Kamida 6 belgi"><PasswordInput value={f.password} onChange={set('password')} autoComplete="new-password" required minLength={6} /></Field>
        <Field label="Darajangiz">
          <select className="input" value={f.level} onChange={set('level')}>
            <option value="placement">Bilmayman — test orqali aniqlayman</option>
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.cefr})</option>)}
          </select>
        </Field>
        {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
        <button className="btn-primary w-full py-3" disabled={busy}><UserPlus className="h-4 w-4" /> Hisob yaratish</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Hisobingiz bormi? <Link to="/login" className="font-semibold text-brand-600">Kirish</Link>
      </p>
    </Shell>
  );
}
