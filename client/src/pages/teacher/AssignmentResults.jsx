import { _t, locale } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, CheckCircle2, MinusCircle, RotateCcw, Save } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, toDate } from '../../lib/hooks.js';
import { PageLoader, Avatar, Badge, Modal, Toast } from '../../components/ui.jsx';
import { BLOCKS, BlockPlayer, toPlayable } from '../../components/blocks.jsx';

export const fmt = (s) => (s ? toDate(s).toLocaleString(locale, { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—');
const tone = (p) => (p === null ? 'amber' : p >= 80 ? 'green' : p >= 50 ? 'amber' : 'red');

function SubmissionModal({ assignment, row, onClose, onSaved }) {
  const s = row.submission;
  const manual = assignment.data.blocks.filter((b) => b.type === 'writing' || b.type === 'speaking');
  const [grades, setGrades] = useState(Object.fromEntries(manual.map((b) => [b.id, { score: s.result[b.id]?.pending ? 7 : s.result[b.id]?.score ?? 0, feedback: s.result[b.id]?.feedback || '' }])));
  const [feedback, setFeedback] = useState(s.feedback || '');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    await api(`/assignments/submissions/${s.id}/grade`, { method: 'POST', body: { grades, feedback } });
    setBusy(false); onSaved();
  };
  return (
    <Modal open onClose={onClose} title={_t("{0} — javoblar", row.student.name)} wide>
      <div className="space-y-6">
        <div className="grid gap-2 text-sm sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">{_t("Natija")}</div><div className="text-lg font-extrabold">{s.percent === null ? _t("tekshiruvda") : `${s.percent}%`}</div></div>
          <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">{_t("Ball")}</div><div className="text-lg font-extrabold">{s.score}/{s.max_score}</div></div>
          <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">{_t("Topshirgan")}</div><div className="font-bold">{fmt(s.updated_at)}</div></div>
          <div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">{_t("Urinish")}</div><div className="font-bold">{_t("{0} marta", s.attempts)}</div></div>
        </div>
        {assignment.data.blocks.map((b, i) => {
          const M = BLOCKS[b.type];
          const r = s.result[b.id] || {};
          const isManual = b.type === 'writing' || b.type === 'speaking';
          return (
            <div key={b.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${M.color} text-white`}><M.icon className="h-4 w-4" /></span>
                <span className="flex-1 font-bold">{i + 1}. {b.title || M.name}</span>
                {!isManual && <Badge color={r.score === r.max ? 'green' : 'slate'}>{r.score ?? 0}/{r.max ?? 0}</Badge>}
              </div>
              <BlockPlayer block={toPlayable(b)} keyBlock={b} value={s.answers[b.id]} result={isManual ? undefined : r} readOnly />
              {isManual && (
                <div className="mt-3 space-y-2 rounded-xl bg-violet-50/60 p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{_t("Baho:")}</span>
                    <input type="range" min="0" max="10" value={grades[b.id].score} onChange={(e) => setGrades({ ...grades, [b.id]: { ...grades[b.id], score: Number(e.target.value) } })} className="flex-1 accent-brand-600" />
                    <span className="w-12 text-right text-lg font-extrabold">{grades[b.id].score}/10</span>
                  </div>
                  <textarea className="input min-h-16" placeholder={_t("Izoh (o'quvchiga ko'rinadi)")} value={grades[b.id].feedback} onChange={(e) => setGrades({ ...grades, [b.id]: { ...grades[b.id], feedback: e.target.value } })} />
                </div>
              )}
            </div>
          );
        })}
        <label className="block"><span className="label">{_t("Umumiy izoh")}</span><textarea className="input min-h-16" value={feedback} onChange={(e) => setFeedback(e.target.value)} /></label>
        <div className="flex justify-end"><button className="btn-primary" disabled={busy} onClick={save}><Save className="h-4 w-4" /> {manual.length ? _t("Baholash va saqlash") : _t("Izohni saqlash")}</button></div>
      </div>
    </Modal>
  );
}

export default function AssignmentResults() {
  const { id } = useParams();
  const { data, loading, reload } = useApi(`/assignments/${id}/submissions`);
  const [sel, setSel] = useState(null);
  const [toast, setToast] = useState('');
  if (loading || !data) return <PageLoader />;
  const { assignment: a, rows } = data;
  const subs = rows.filter((r) => r.submission);
  const graded = subs.filter((r) => r.submission.percent !== null);
  const avg = graded.length ? Math.round(graded.reduce((x, r) => x + r.submission.percent, 0) / graded.length) : null;
  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/assignments" className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" />{_t(" Vazifalar")}</Link>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1"><h1 className="text-2xl font-extrabold tracking-tight">{a.title}</h1><p className="text-slate-500">{_t("{0} · {1} ta topshiriq{2}", a.group_name, a.data.blocks.length, a.due_date ? _t(" · muddat {0}", a.due_date) : '')}</p></div>
        <Link to={`/assignments/${a.id}/edit`} className="btn-outline">{_t("Tahrirlash")}</Link>
      </div>
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="card p-4"><div className="text-xs text-slate-500">{_t("Topshirdi")}</div><div className="text-2xl font-extrabold">{subs.length}/{rows.length}</div></div>
        <div className="card p-4"><div className="text-xs text-slate-500">{_t("O'rtacha")}</div><div className="text-2xl font-extrabold text-brand-700">{avg === null ? '—' : `${avg}%`}</div></div>
        <div className="card p-4"><div className="text-xs text-slate-500">{_t("Tekshirish kerak")}</div><div className="text-2xl font-extrabold text-amber-600">{subs.filter((r) => r.submission.status === 'pending').length}</div></div>
      </div>
      <div className="card divide-y divide-slate-100">
        {rows.map((r) => {
          const s = r.submission;
          return (
            <button key={r.student.id} disabled={!s} onClick={() => setSel(r)} className="flex w-full items-center gap-3 p-4 text-left enabled:hover:bg-slate-50 sm:px-5">
              <Avatar name={r.student.name} size={38} />
              <div className="min-w-0 flex-1"><div className="font-semibold">{r.student.name}</div><div className="text-xs text-slate-400">{s ? _t("Topshirgan: {0}", fmt(s.updated_at)) : _t("Hali topshirmagan")}</div></div>
              {s?.attempts > 1 && <Badge><RotateCcw className="h-3 w-3" /> {s.attempts}</Badge>}
              {!s ? <Badge><MinusCircle className="h-3 w-3" />{_t(" topshirmagan")}</Badge>
                : s.status === 'pending' ? <Badge color="amber"><Clock className="h-3 w-3" />{_t(" tekshirish kerak")}</Badge>
                  : <Badge color={tone(s.percent)} className="text-sm"><CheckCircle2 className="h-3 w-3" /> {s.percent}% · {s.score}/{s.max_score}</Badge>}
            </button>
          );
        })}
      </div>
      {sel && <SubmissionModal assignment={a} row={sel} onClose={() => setSel(null)} onSaved={() => { setSel(null); reload(); setToast(_t("Saqlandi")); }} />}
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
