import { _t, dayMonth } from '../../lib/i18n.js';
import { useEffect, useRef, useState } from 'react';
import { Volume2, ArrowRight, CheckCircle2, XCircle, PartyPopper, CalendarClock } from 'lucide-react';
import { api } from '../../lib/api.js';
import { speak } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { Empty, Progress } from '../../components/ui.jsx';

/** Kunlik takrorlash: so'zlar 1, 3, 7 va 30 kundan keyin qayta so'raladi */
export default function DailyWords({ data, reload }) {
  const { refresh } = useAuth();
  const [queue, setQueue] = useState(data.items);
  const [done, setDone] = useState(0);
  const [stats, setStats] = useState({ right: 0, wrong: 0, xp: 0 });
  const [typed, setTyped] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const next = useRef();
  const total = data.items.length;
  const q = queue[0];

  useEffect(() => { if (res) next.current?.focus(); }, [res]);

  if (!total)
    return data.total === 0
      ? <div className="card"><Empty title={_t("Hali takrorlanadigan so'z yo'q")} text={_t("Darsdagi birinchi bo'limni topshiring — o'sha dars so'zlari ertasi kundan shu yerda so'raladi.")} /></div>
      : <div className="card"><Empty icon={CalendarClock} title={_t("Bugunga hammasi takrorlangan!")} text={data.next ? _t("Keyingi takrorlash: {0}. {1} ta so'zdan {2} tasi yodlangan.", dayMonth(new Date(data.next)), data.total, data.learned) : _t("{0} ta so'zdan {1} tasi yodlangan.", data.total, data.learned)} /></div>;

  if (!q)
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <PartyPopper className="mx-auto h-12 w-12 text-brand-600" />
        <div className="mt-3 text-xl font-extrabold">{_t("Barakalla! Takrorlash tugadi")}</div>
        <div className="mt-2 text-slate-600">{_t("Birinchi urinishda to'g'ri: {0} / {1}", stats.right, total)}</div>
        {stats.wrong > 0 && <div className="mt-1 text-sm text-slate-500">{_t("Xato qilingan so'zlar ertaga yana so'raladi.")}</div>}
        {stats.xp > 0 && <div className="mt-3 inline-block rounded-full bg-amber-100 px-4 py-1.5 font-bold text-amber-800">+{stats.xp} XP</div>}
        <button className="btn-primary mx-auto mt-6" onClick={reload}>{data.due > total ? _t("Yana {0} ta so'z", data.due - total) : _t("Tugatish")}</button>
      </div>
    );

  const answer = async (a) => {
    if (busy || res) return;
    setBusy(true); setErr('');
    try {
      const r = await api(`/tools/words/daily/${q.id}`, { method: 'POST', body: { answer: a } });
      setRes({ ...r, given: a });
      speak(r.word);
      if (!q.again) setStats((s) => ({ right: s.right + (r.correct ? 1 : 0), wrong: s.wrong + (r.correct ? 0 : 1), xp: s.xp + r.xp }));
      if (r.xp) refresh();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const go = () => {
    // Xato so'z shu o'tirishning oxirida yana bir marta so'raladi
    setQueue(([first, ...rest]) => (res.correct ? rest : [...rest, { ...first, again: true }]));
    if (res.correct) setDone((d) => d + 1);
    setRes(null); setTyped('');
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center gap-3 text-sm font-semibold text-slate-500"><Progress value={(done / total) * 100} className="flex-1" /><span>{done} / {total}</span></div>
      <div className="card p-5 sm:p-7">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{q.again ? _t("Yana bir marta") : q.kind === 'uz' ? _t("Tarjimasini tanlang") : q.kind === 'en' ? _t("Inglizchasini tanlang") : _t("Inglizcha yozing")}</div>
          <div className="mt-2 flex items-center justify-center gap-2 break-words text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {q.prompt}
            {q.kind === 'uz' && <button aria-label={_t("Tinglash")} onClick={() => speak(q.prompt)} className="rounded-lg bg-brand-50 p-2 text-brand-600"><Volume2 className="h-4 w-4" /></button>}
          </div>
        </div>
        {q.kind === 'type' ? (
          <form className="mt-6" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) answer(typed); }}>
            <input aria-label={_t("Inglizcha yozing")} key={q.id} autoFocus autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} disabled={!!res} className="input text-center text-lg font-semibold" value={typed} onChange={(e) => setTyped(e.target.value)} />
            <div className="mt-2 text-center text-sm text-slate-400">{_t("Birinchi harfi: {0} · {1} ta belgi", q.hint, q.length)}</div>
            {!res && <div className="mt-4 flex justify-center gap-2"><button type="button" className="btn-outline" disabled={busy} onClick={() => answer('')}>{_t("Bilmayman")}</button><button className="btn-primary" disabled={busy || !typed.trim()}>{_t("Tekshirib ko'rish")}</button></div>}
          </form>
        ) : (
          <div className="mt-6 grid gap-2">
            {q.options.map((o) => {
              const right = res && (o === (q.kind === 'uz' ? res.uz : res.word));
              const cls = !res ? 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/40' : right ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : o === res.given ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-slate-100 text-slate-400';
              return <button key={o} disabled={busy || !!res} onClick={() => answer(o)} className={`rounded-xl border px-4 py-3 text-left font-semibold transition ${cls}`}>{o}</button>;
            })}
          </div>
        )}
        {err && <div className="mt-3 text-center text-sm text-rose-600">{err}</div>}
        {res && (
          <div aria-live="polite" className={`mt-5 rounded-xl p-4 ${res.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
            <div className="flex items-center gap-2 font-bold">{res.correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}{res.word} — {res.uz}</div>
            {res.example && <div className="mt-1 text-sm italic">"{res.example}"</div>}
            <button ref={next} className="btn-primary mt-4 w-full justify-center" onClick={go}>{_t("Davom etish")}<ArrowRight className="h-4 w-4" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
