import { _t } from '../../lib/i18n.js';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, Clock, Flag, Lock, Play, Trophy, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, speak, stopSpeaking, timeAgo } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { levelOf } from '../../lib/levels.js';
import { PageHeader, PageLoader, Progress, Badge } from '../../components/ui.jsx';
import AudioPlayer from '../../components/AudioPlayer.jsx';

const PARTS = [['grammar', _t("Grammatika")], ['vocab', _t("Lug'at")], ['reading', 'Reading'], ['listening', 'Listening']];
const list = (paper, p) => (p === 'grammar' || p === 'vocab' ? paper[p] : paper[p].questions);
const mmss = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

/** Kurs sahifasidagi karta: imtihon qachon ochiladi, natija nima bo'ldi */
export function LevelExamCard() {
  const { data: s } = useApi('/level-exam');
  if (!s) return null;
  if (!s.next) return (
    <Link to="/mock" className="card mb-6 flex items-center gap-4 p-5 transition hover:shadow-md">
      <Trophy className="h-8 w-8 shrink-0 text-amber-500" />
      <div className="min-w-0 flex-1"><div className="font-bold">{_t("Siz eng yuqori darajadasiz")}</div><div className="text-sm text-slate-500">{_t("O'zingizni IELTS mock testlarda sinab ko'ring.")}</div></div>
      <ChevronRight className="h-5 w-5 text-slate-300" />
    </Link>
  );
  const open = s.ready || s.openId || s.passed;
  return (
    <Link to="/level-exam" className={`card mb-6 flex items-center gap-4 p-5 transition hover:shadow-md ${open ? 'border-brand-200 bg-brand-50/40' : ''}`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${open ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{open ? <Flag className="h-6 w-6" /> : <Lock className="h-5 w-5" />}</span>
      <div className="min-w-0 flex-1">
        <div className="font-bold">{_t("{0} darajasiga o'tish imtihoni", levelOf(s.next).name)}</div>
        <div className="text-sm text-slate-500">
          {s.passed ? _t("Siz imtihondan o'tdingiz!") : s.openId ? _t("Imtihon boshlangan, davom eting") : s.done < s.need ? _t("Ochilishi uchun {0} ta dars tugatilishi kerak: {1}/{0}", s.need, s.done) : s.retryAt ? _t("Qayta topshirish ertaga ochiladi") : _t("Imtihon ochiq, topshirishingiz mumkin")}
        </div>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
    </Link>
  );
}

export default function LevelExam() {
  const nav = useNavigate();
  const { data: s, loading, error } = useApi('/level-exam');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (error) return <div className="card p-6 text-rose-600">{error}</div>;
  if (loading || !s) return <PageLoader />;
  if (!s.next) return <LevelExamCard />;
  const next = levelOf(s.next);
  const start = async () => {
    setBusy(true); setErr('');
    try { nav(`/level-exam/${(await api('/level-exam/start', { method: 'POST' })).id}`); } catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader icon={Flag} title={_t("Daraja imtihoni")} subtitle={`${levelOf(s.level).name} → ${next.name}`} />
      {err && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</div>}
      <div className="card overflow-hidden">
        <div className={`bg-gradient-to-br ${next.color} p-6 text-white sm:p-8`}>
          <div className="text-sm font-semibold opacity-90">{_t("40 ta savol · {0} daqiqa", s.minutes)}</div>
          <div className="mt-1 text-2xl font-extrabold">{_t("{0} darajasiga o'tish imtihoni", next.name)}</div>
        </div>
        <div className="space-y-4 p-6">
          <ul className="list-inside list-disc space-y-1 text-slate-600">
            <li>{_t("16 ta grammatika, 12 ta so'z, 6 ta Reading, 6 ta Listening savoli")}</li>
            <li>{_t("O'tish uchun kamida {0}% kerak", s.pass)}</li>
            <li>{_t("O'ta olmasangiz, 1 kundan keyin boshqa savollar bilan qayta topshirasiz")}</li>
            <li>{s.grouped ? _t("O'tsangiz, natijani o'qituvchingiz ko'radi va sizni keyingi darajaga o'tkazadi") : _t("O'tsangiz, keyingi daraja darslari darrov ochiladi")}</li>
          </ul>
          {!s.openId && !s.passed && s.done < s.need && (
            <div className="rounded-xl bg-slate-50 p-4">
              <div className="mb-2 text-sm font-semibold">{_t("Ochilishi uchun {0} ta dars tugatilishi kerak: {1}/{0}", s.need, s.done)}</div>
              <Progress value={(100 * s.done) / s.need} />
            </div>
          )}
          {s.passed && <div className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800">{_t("Siz imtihondan o'tdingiz! O'qituvchingiz sizni keyingi darajaga o'tkazadi.")}</div>}
          {s.retryAt && <div className="rounded-xl bg-amber-50 p-4 font-semibold text-amber-800">{_t("Qayta topshirish ertaga ochiladi")}</div>}
          {!s.passed && <button className="btn-primary w-full py-3" disabled={busy || !(s.ready || s.openId)} onClick={start}><Play className="h-4 w-4" />{s.openId ? _t("Davom etish") : _t("Imtihonni boshlash")}</button>}
        </div>
      </div>
      {s.past.length > 0 && (
        <div className="mt-6 space-y-2.5">
          <h2 className="text-lg font-extrabold">{_t("Natijalarim")}</h2>
          {s.past.map((p) => <Link key={p.id} to={`/level-exam/${p.id}`} className="card flex items-center gap-3 p-4 hover:shadow-md"><span className="flex-1 text-sm text-slate-500">{timeAgo(p.finished_at)}</span><Badge color={p.passed ? 'green' : 'amber'}>{p.percent}%</Badge><ChevronRight className="h-5 w-5 text-slate-300" /></Link>)}
        </div>
      )}
    </div>
  );
}

function Listen({ L }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => stopSpeaking, []);
  if (L.audio && !broken) return <AudioPlayer src={L.audio} title="Listening" onBroken={() => setBroken(true)} />;
  if (!L.script) return <div className="rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">{_t("Ovoz ochilmadi. Internetni tekshirib, sahifani yangilang.")}</div>;
  return <button type="button" className="btn-primary" onClick={() => speak(L.script)}><Play className="h-4 w-4" />{_t("Tinglash")}</button>;
}

/** Imtihon va uning natijasi (natijani o'qituvchi ham ochadi) */
export function LevelExamAttempt() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const [x, setX] = useState(null);
  const [ans, setAns] = useState({});
  const [part, setPart] = useState('grammar');
  const [left, setLeft] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const latest = useRef({}); const end = useRef(0); const sent = useRef(false);

  useEffect(() => { api(`/level-exam/${id}`).then((d) => { setX(d); setAns(d.answers || {}); latest.current = d.answers || {}; if (d.status === 'open') { end.current = Date.now() + d.remaining; setLeft(d.remaining); } }).catch((e) => setErr(e.message)); }, [id]);

  const finish = async () => {
    if (sent.current) return;
    sent.current = true; setBusy(true); setErr('');
    try { setX(await api(`/level-exam/${id}/finish`, { method: 'POST', body: { answers: latest.current } })); refresh(); window.scrollTo(0, 0); document.querySelector('main')?.scrollTo(0, 0); } catch (e) { sent.current = false; setErr(e.message); }
    setBusy(false);
  };
  const open = x?.status === 'open';
  useEffect(() => {
    if (!open) return undefined;
    const t = setInterval(() => { const l = Math.max(0, end.current - Date.now()); setLeft(l); if (!l) finish(); }, 1000);
    return () => clearInterval(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  // Javoblar yozilgandan keyin saqlab boriladi: sahifa yopilib qolsa ham yo'qolmaydi
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => api(`/level-exam/${id}`, { method: 'PUT', body: { answers: ans } }).catch(() => {}), 800);
    return () => clearTimeout(t);
  }, [ans, open, id]);

  if (!x) return err ? <div className="card p-6 text-rose-600">{err}</div> : <PageLoader />;
  const set = (p, i, v) => setAns((a) => { const arr = [...(a[p] || [])]; for (let k = 0; k < i; k++) arr[k] ??= null; arr[i] = v; const n = { ...a, [p]: arr }; latest.current = n; return n; });
  const filled = (p) => list(x.paper, p).filter((_, i) => { const v = ans[p]?.[i]; return v !== null && v !== undefined && String(v).trim() !== ''; }).length;
  const right = x.result?.right;
  const total = PARTS.reduce((n, [p]) => n + list(x.paper, p).length, 0);
  const done = PARTS.reduce((n, [p]) => n + filled(p), 0);
  const idx = PARTS.findIndex(([p]) => p === part);
  const go = (p) => { stopSpeaking(); setPart(p); window.scrollTo(0, 0); document.querySelector('main')?.scrollTo(0, 0); };

  return (
    <div className="mx-auto max-w-3xl">
      {open ? (
        <div className="sticky top-0 z-20 -mx-1 mb-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
          <div className="min-w-0 flex-1"><div className="truncate font-bold">{levelOf(x.level).name} → {levelOf(x.next).name}</div><div className="text-xs text-slate-500">{_t("Javob berildi: {0}/{1}", done, total)}</div></div>
          <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-bold tabular-nums ${left < 300000 ? 'bg-rose-50 text-rose-700' : 'bg-slate-100'}`}><Clock className="h-4 w-4" />{mmss(left ?? 0)}</span>
        </div>
      ) : (
        <div className={`card mb-5 p-6 text-center ${x.passed ? 'bg-emerald-50' : 'bg-amber-50'}`}>
          {x.student && <div className="font-bold">{x.student}</div>}
          <div className="text-sm font-semibold text-slate-500">{levelOf(x.level).name} → {levelOf(x.next).name}</div>
          <div className={`mt-1 text-5xl font-extrabold ${x.passed ? 'text-emerald-700' : 'text-amber-700'}`}>{x.percent}%</div>
          <div className="mt-1 text-slate-600">{_t("To'g'ri javoblar: ")}<b>{x.result.score}/{x.result.total}</b></div>
          <div className="mt-3 text-lg font-bold">{x.passed ? _t("Imtihondan o'tdi!") : _t("O'tish uchun kamida {0}% kerak", x.pass)}</div>
          {!x.student && <p className="mt-1 text-sm text-slate-600">{x.result.promoted ? _t("{0} darslari siz uchun ochildi.", levelOf(x.next).name) : x.passed ? _t("O'qituvchingiz sizni keyingi darajaga o'tkazadi.") : _t("Xatolaringizni ko'rib chiqing. Ertaga boshqa savollar bilan qayta topshirishingiz mumkin.")}</p>}
          <Link to={user.role === 'student' ? '/course' : '/students'} className="btn-primary mt-4">{user.role === 'student' ? _t("Darslarga o'tish") : _t("O'quvchilarga qaytish")}</Link>
        </div>
      )}
      {err && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</div>}

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {PARTS.map(([p, name]) => (
          <button key={p} type="button" onClick={() => go(p)} aria-pressed={part === p} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold ${part === p ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-600'}`}>
            {name} {right ? `${right[p].filter(Boolean).length}/${right[p].length}` : `${filled(p)}/${list(x.paper, p).length}`}
          </button>
        ))}
      </div>

      <div className="card space-y-5 p-5 sm:p-7">
        {part === 'grammar' && <p className="text-sm font-semibold text-slate-500">{_t("Bo'sh joyga mos so'zni yozing")}</p>}
        {part === 'vocab' && <p className="text-sm font-semibold text-slate-500">{_t("Tarjimasiga mos inglizcha so'zni tanlang")}</p>}
        {part === 'reading' && <div><h2 className="mb-3 text-xl font-bold">{x.paper.reading.title}</h2>{x.paper.reading.text.split('\n\n').map((t, i) => <p key={i} className="mb-3 leading-7 text-slate-800">{t}</p>)}</div>}
        {part === 'listening' && <Listen L={x.paper.listening} />}
        {part === 'listening' && !open && <div className="rounded-xl bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-700">{x.paper.listening.script}</div>}
        {list(x.paper, part).map((q, i) => {
          const v = ans[part]?.[i]; const ok = right?.[part][i];
          return (
            <div key={i} className={`rounded-2xl border p-4 ${right ? (ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50') : 'border-slate-200'}`}>
              <div className="mb-3 flex gap-2.5 font-semibold"><span className="text-slate-400">{i + 1}.</span><span className="min-w-0 flex-1">{q.topic && <span className="mb-1 block text-xs font-semibold text-slate-400">{q.topic}</span>}{q.q}</span>{right && (ok ? <Check className="h-5 w-5 shrink-0 text-emerald-600" /> : <X className="h-5 w-5 shrink-0 text-rose-600" />)}</div>
              {part === 'grammar' ? (
                <>
                  <input className="input max-w-sm" aria-label={`${i + 1}`} disabled={!open} maxLength={80} value={v || ''} onChange={(e) => set(part, i, e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} />
                  {right && !ok && <div className="mt-2 text-sm font-bold text-emerald-700">{_t("To'g'ri javob: {0}", q.a.split('/')[0])}</div>}
                </>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, k) => (
                    <button key={k} type="button" disabled={!open} aria-pressed={v === k} onClick={() => set(part, i, k)} className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold ${right ? (k === q.answer ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : v === k ? 'border-rose-400 bg-rose-50 text-rose-900' : 'border-slate-200 text-slate-500') : v === k ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600' : 'border-slate-200 hover:border-brand-200 hover:bg-slate-50'}`}>{o}</button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        <div className="flex justify-end gap-2">
          {idx > 0 && <button type="button" className="btn-outline" onClick={() => go(PARTS[idx - 1][0])}>{_t("← Oldingi")}</button>}
          {idx < PARTS.length - 1 && <button type="button" className="btn-primary" onClick={() => go(PARTS[idx + 1][0])}>{PARTS[idx + 1][1]} →</button>}
          {open && idx === PARTS.length - 1 && <button type="button" className="btn-primary" disabled={busy} onClick={() => { if (done === total || window.confirm(_t("{0} ta savolga javob berilmagan. Baribir topshirasizmi?", total - done))) finish(); }}>{_t("Imtihonni topshirish")}</button>}
        </div>
      </div>
    </div>
  );
}
