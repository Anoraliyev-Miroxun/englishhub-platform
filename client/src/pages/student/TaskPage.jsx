import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Clock, RotateCcw, CalendarClock } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { PageLoader, Badge, Toast } from '../../components/ui.jsx';
import { BLOCKS, BlockPlayer } from '../../components/blocks.jsx';

export default function TaskPage() {
  const { id } = useParams();
  const { refresh } = useAuth();
  const { data: a, loading, error, reload } = useApi(`/assignments/${id}`);
  const [answers, setAnswers] = useState({});
  const [retry, setRetry] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');

  if (loading) return <PageLoader />;
  if (error) return <div className="card p-8 text-center"><div className="font-bold">{error}</div><Link to="/tasks" className="btn-outline mt-4">{_t("Vazifalarga qaytish")}</Link></div>;

  const s = a.submission;
  const showResult = s && !retry;
  const submit = async () => {
    setErr(''); setBusy(true);
    const fd = new FormData();
    const plain = {};
    for (const b of a.blocks) {
      const v = answers[b.id];
      if (b.type === 'speaking') {
        if (v?.blob) fd.append(`audio_${b.id}`, v.blob, 'answer.webm');
        plain[b.id] = { transcript: v?.transcript || '', seconds: v?.seconds || 0 };
      } else plain[b.id] = v ?? null;
    }
    fd.append('answers', JSON.stringify(plain));
    try {
      const r = await api(`/assignments/${id}/submit`, { method: 'POST', form: fd });
      setToast(r.status === 'pending' ? _t("Yuborildi! +{0} XP. O'qituvchi tekshiradi.", r.xp) : _t("Natija: {0}% (+{1} XP)", r.percent, r.xp));
      setRetry(false); setAnswers({}); refresh(); reload();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-3xl pb-10">
      <Link to="/tasks" className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" />{_t(" Vazifalar")}</Link>
      <div className="relative mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg sm:p-7">
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold opacity-90">{_t("O'qituvchi: {0}", a.teacher_name)}</div>
            <h1 className="mt-1 text-2xl font-extrabold leading-tight">{a.title}</h1>
            {a.due_date && <div className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${a.overdue ? 'bg-rose-500' : 'bg-white/20'}`}><CalendarClock className="h-3.5 w-3.5" />{_t(" Muddat: {0}{1}", a.due_date, a.overdue ? _t(" (o'tib ketgan)") : '')}</div>}
          </div>
          {showResult && <div className="rounded-2xl bg-white/20 px-4 py-3 text-center backdrop-blur"><div className="text-2xl font-extrabold">{s.percent === null ? '…' : `${s.percent}%`}</div><div className="text-[11px] font-semibold opacity-90">{s.percent === null ? _t("tekshiruvda") : `${s.score}/${s.max_score} ball`}</div></div>}
        </div>
      </div>
      {a.instructions && <div className="card mb-5 whitespace-pre-line p-4 text-sm text-slate-700">{a.instructions}</div>}
      {showResult && s.feedback && <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm"><b>{_t("O'qituvchi izohi:")}</b> {s.feedback}</div>}
      {showResult && s.status === 'pending' && <div className="mb-5 flex items-center gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900"><Clock className="h-4 w-4" />{_t(" Writing/Speaking javoblaringizni o'qituvchi tekshiryapti.")}</div>}

      <div className="space-y-5">
        {a.blocks.map((b, i) => {
          const M = BLOCKS[b.type];
          const r = showResult ? s.result[b.id] : null;
          return (
            <div key={b.id} className="card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${M.color} text-white`}><M.icon className="h-5 w-5" /></span>
                <div className="flex-1"><div className="font-bold">{i + 1}. {b.title || M.name}</div>{b.instructions && <div className="text-sm text-slate-500">{b.instructions}</div>}</div>
                {r && !r.pending && <Badge color={r.score === r.max ? 'green' : 'slate'}>{r.score}/{r.max}</Badge>}
              </div>
              <BlockPlayer
                block={b}
                keyBlock={showResult ? b.key : undefined}
                value={showResult ? s.answers[b.id] : answers[b.id]}
                onChange={(v) => setAnswers((x) => ({ ...x, [b.id]: v }))}
                result={r || undefined}
                readOnly={showResult}
              />
            </div>
          );
        })}
      </div>

      {!showResult && (
        <div className="mt-6 space-y-3">
          {err && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{err}</div>}
          <button className="btn-primary w-full py-3.5 text-base" disabled={busy} onClick={submit}><Send className="h-5 w-5" /> {busy ? _t("Yuborilmoqda…") : _t("Vazifani topshirish")}</button>
        </div>
      )}
      {showResult && a.canSubmit && s.status !== 'reviewed' && <button className="btn-outline mt-6 w-full" onClick={() => setRetry(true)}><RotateCcw className="h-4 w-4" />{_t(" Qayta topshirish")}</button>}
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
