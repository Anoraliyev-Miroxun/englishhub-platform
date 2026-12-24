import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { levelOf } from '../../lib/levels.js';
import { PageLoader, Progress } from '../../components/ui.jsx';

export default function Placement() {
  const { data: qs, loading } = useApi('/placement');
  const { refresh, user } = useAuth();
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [res, setRes] = useState(null);
  if (loading) return <PageLoader />;

  if (res) {
    const l = levelOf(res.level);
    return (
      <div className="mx-auto max-w-lg">
        <div className="card overflow-hidden text-center">
          <div className={`bg-gradient-to-br ${l.color} p-8 text-white`}>
            <div className="text-sm opacity-90">{_t("Sizning darajangiz")}</div>
            <div className="mt-1 text-4xl font-extrabold">{l.name}</div>
            <div className="opacity-90">{l.cefr}</div>
          </div>
          <div className="p-6">
            <div className="text-slate-600">{_t("To'g'ri javoblar: ")}<b>{res.score}/{res.total}</b></div>
            <p className="mt-2 text-sm text-slate-500">{l.desc}</p>
            {!res.applied && <p className="mt-2 text-xs text-amber-600">{_t("Siz guruhga biriktirilgansiz — darajani o'qituvchingiz belgilaydi.")}</p>}
            <button className="btn-primary mt-5 w-full" onClick={() => nav('/')}>{_t("Darslarni boshlash")}</button>
          </div>
        </div>
      </div>
    );
  }

  const q = qs[i];
  const choose = async (oi) => {
    const next = { ...ans, [i]: oi };
    setAns(next);
    if (i < qs.length - 1) setTimeout(() => setI(i + 1), 200);
    else {
      const r = await api('/placement', { method: 'POST', body: { answers: next, apply: user.role === 'student' } });
      setRes(r);
      refresh();
    }
  };
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-2 text-center text-sm font-semibold text-slate-500">{_t("Darajani aniqlash testi · {0}/{1}", i + 1, qs.length)}</div>
      <Progress value={((i + 1) / qs.length) * 100} className="mb-6" />
      <div className="card p-7">
        <div className="mb-6 text-xl font-bold">{q.q}</div>
        <div className="grid gap-3">
          {q.options.map((o, oi) => (
            <button key={oi} onClick={() => choose(oi)} className={`rounded-xl border px-4 py-3.5 text-left font-semibold transition hover:border-brand-400 hover:bg-brand-50 ${ans[i] === oi ? 'border-brand-500 bg-brand-50' : 'border-slate-200'}`}>
              {o}
            </button>
          ))}
        </div>
        <div className="mt-5 flex justify-between text-sm">
          <button className="btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>{_t("← Oldingi")}</button>
          <button className="btn-ghost" onClick={() => choose(-1)}>{_t("Bilmayman →")}</button>
        </div>
      </div>
    </div>
  );
}
