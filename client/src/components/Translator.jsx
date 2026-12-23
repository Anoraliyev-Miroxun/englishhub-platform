import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Volume2, Copy, BookmarkPlus, Check, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { speak } from '../lib/hooks.js';

export const LANGS = [
  ['auto', 'Avtomatik'], ['en', 'Inglizcha'], ['uz', "O'zbekcha"], ['ru', 'Ruscha'], ['tr', 'Turkcha'], ['kk', 'Qozoqcha'], ['tg', 'Tojikcha'],
  ['ar', 'Arabcha'], ['de', 'Nemischa'], ['fr', 'Fransuzcha'], ['es', 'Ispancha'], ['ko', 'Koreyscha'], ['zh', 'Xitoycha'],
];

export default function Translator({ compact = false, onDefinition }) {
  const [from, setFrom] = useState('en');
  const [to, setTo] = useState('uz');
  const [q, setQ] = useState('');
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState('');
  const timer = useRef();

  useEffect(() => {
    clearTimeout(timer.current);
    setSaved(false);
    if (!q.trim()) return setOut(null);
    timer.current = setTimeout(async () => {
      setLoading(true);
      setErr('');
      try {
        const r = await api('/tools/translate', { method: 'POST', body: { q, from, to } });
        setOut(r);
        const single = q.trim().split(/\s+/).length <= 2;
        if (single && (from === 'en' || r.detected === 'en')) onDefinition?.(q.trim());
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    }, 450);
    return () => clearTimeout(timer.current);
  }, [q, from, to, onDefinition]);

  const swap = () => {
    if (from === 'auto') return;
    setFrom(to);
    setTo(from);
    if (out?.text) setQ(out.text);
  };

  const save = async () => {
    const en = from === 'en' || out?.detected === 'en';
    await api('/tools/words', { method: 'POST', body: en ? { word: q.trim(), translation: out.text } : { word: out.text, translation: q.trim() } });
    setSaved(true);
  };

  const langSel = (v, set, withAuto) => (
    <select value={v} onChange={(e) => set(e.target.value)} className="input py-2 font-semibold">
      {LANGS.filter(([c]) => withAuto || c !== 'auto').map(([c, n]) => <option key={c} value={c}>{n}</option>)}
    </select>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {langSel(from, setFrom, true)}
        <button onClick={swap} className="btn-outline shrink-0 p-2.5" title="Almashtirish"><ArrowLeftRight className="h-4 w-4" /></button>
        {langSel(to, setTo, false)}
      </div>
      <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-2'}`}>
        <div className="relative">
          <textarea
            value={q}
            onChange={(e) => setQ(e.target.value)}
            rows={compact ? 3 : 7}
            maxLength={3000}
            placeholder="Matn yoki so'z kiriting..."
            className="input resize-none text-base"
          />
          {q && (
            <button onClick={() => speak(q, { lang: from === 'en' || from === 'auto' ? 'en-GB' : from })} className="btn-ghost absolute bottom-2 right-2 p-2" title="Tinglash">
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className={`relative rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-base ${compact ? 'min-h-[84px]' : 'min-h-[180px]'}`}>
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          ) : err ? (
            <span className="text-sm text-rose-600">{err}</span>
          ) : out?.text ? (
            <>
              <p className="whitespace-pre-wrap pb-8 text-slate-800">{out.text}</p>
              <div className="absolute bottom-2 right-2 flex gap-1">
                {to === 'en' && <button onClick={() => speak(out.text)} className="btn-ghost p-2" title="Tinglash"><Volume2 className="h-4 w-4" /></button>}
                <button onClick={() => navigator.clipboard?.writeText(out.text)} className="btn-ghost p-2" title="Nusxa olish"><Copy className="h-4 w-4" /></button>
                {q.trim().split(/\s+/).length <= 6 && (
                  <button onClick={save} className="btn-ghost p-2 text-brand-600" title="Lug'atimga saqlash">
                    {saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </>
          ) : (
            <span className="text-slate-400">Tarjima shu yerda chiqadi</span>
          )}
        </div>
      </div>
      {out?.engine && <div className="text-[11px] text-slate-400">Tarjima: {out.engine}. Mashina tarjimasi xato qilishi mumkin — muhim matnlarni o'qituvchingiz bilan tekshiring.</div>}
    </div>
  );
}
