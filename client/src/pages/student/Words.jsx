import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Volume2, Trash2, Check, RotateCcw, Layers, List, BookMarked } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, speak } from '../../lib/hooks.js';
import { PageLoader, PageHeader, Empty, Tabs } from '../../components/ui.jsx';

export default function Words() {
  const { data, loading, reload } = useApi('/tools/words');
  const [mode, setMode] = useState('list');
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState(false);
  if (loading) return <PageLoader />;
  const toLearn = data.filter((w) => !w.learned);
  const card = toLearn[idx % Math.max(1, toLearn.length)];

  return (
    <div>
      <PageHeader icon={BookMarked} title={_t("Lug'atim")} subtitle={_t("{0} ta so'z · {1} tasi yodlangan", data.length, data.filter((w) => w.learned).length)} />
      <div className="mb-5 max-w-xs"><Tabs value={mode} onChange={setMode} tabs={[{ id: 'list', label: _t("Ro'yxat"), icon: List }, { id: 'cards', label: _t("Kartochkalar"), icon: Layers }]} /></div>
      {data.length === 0 ? (
        <div className="card"><Empty title={_t("Lug'atingiz bo'sh")} text={_t("Dars matnlaridagi so'zlarni bosing yoki tarjimondan foydalanib so'zlarni saqlang.")} /></div>
      ) : mode === 'list' ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((w) => (
            <div key={w.id} className={`card flex items-center gap-3 p-4 ${w.learned ? 'opacity-60' : ''}`}>
              <button onClick={() => speak(w.word)} className="rounded-lg bg-brand-50 p-2 text-brand-600"><Volume2 className="h-4 w-4" /></button>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{w.word}</div>
                <div className="truncate text-sm text-slate-500">{w.translation}</div>
              </div>
              <button title={w.learned ? _t("Qayta o'rganish") : _t("Yodladim")} onClick={async () => { await api(`/tools/words/${w.id}`, { method: 'PUT', body: { learned: !w.learned } }); reload(); }} className="btn-ghost p-2">
                {w.learned ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4 text-emerald-600" />}
              </button>
              <button onClick={async () => { await api(`/tools/words/${w.id}`, { method: 'DELETE' }); reload(); }} className="btn-ghost p-2 text-rose-500"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      ) : !card ? (
        <div className="card"><Empty title={_t("Barcha so'zlar yodlangan! 🎉")} /></div>
      ) : (
        <div className="mx-auto max-w-md">
          <button onClick={() => setFlip((f) => !f)} className="card flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-white to-brand-50 p-8 text-center transition hover:shadow-lg">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{flip ? _t("Tarjimasi") : _t("So'z")}</div>
            <div className="mt-3 text-3xl font-extrabold text-slate-900">{flip ? card.translation : card.word}</div>
            <div className="mt-4 text-xs text-slate-400">{_t("Aylantirish uchun bosing")}</div>
          </button>
          <div className="mt-4 flex justify-center gap-2">
            <button className="btn-outline" onClick={() => speak(card.word)}><Volume2 className="h-4 w-4" /></button>
            <button className="btn-outline" onClick={() => { setFlip(false); setIdx((i) => i + 1); }}>{_t("Keyingisi")}</button>
            <button className="btn-primary" onClick={async () => { await api(`/tools/words/${card.id}`, { method: 'PUT', body: { learned: true } }); setFlip(false); reload(); }}><Check className="h-4 w-4" />{_t(" Yodladim")}</button>
          </div>
          <div className="mt-3 text-center text-sm text-slate-400">{_t("{0} ta so'z qoldi", toLearn.length)}</div>
        </div>
      )}
    </div>
  );
}
