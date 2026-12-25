import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { PenLine, Mic, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { api, fileUrl } from '../../lib/api.js';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Avatar, LevelBadge, Tabs, Empty, Badge } from '../../components/ui.jsx';

const CRITERIA = {
  writing: [_t("Vazifaga javob (Task)"), _t("Izchillik (Coherence)"), _t("Lug'at (Vocabulary)"), _t("Grammatika (Grammar)")],
  speaking: [_t("Ravonlik (Fluency)"), _t("Lug'at (Vocabulary)"), _t("Grammatika (Grammar)"), _t("Talaffuz (Pronunciation)")],
};

function ReviewCard({ p, onDone }) {
  const [score, setScore] = useState(p.status === 'reviewed' ? p.score : 7);
  const [feedback, setFeedback] = useState(p.feedback || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const words = p.answer?.words;
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Avatar name={p.student_name} size={40} />
        <div className="min-w-0 flex-1">
          <div className="font-bold">{p.student_name}</div>
          <div className="text-xs text-slate-500">{p.group_name || _t("guruhsiz")} · {timeAgo(p.updated_at)}</div>
        </div>
        <LevelBadge level={p.student_level} />
        <Badge color={p.skill === 'writing' ? 'amber' : 'red'}>{p.skill === 'writing' ? <PenLine className="h-3 w-3" /> : <Mic className="h-3 w-3" />} {p.skill}</Badge>
      </div>
      <div className="mb-3 rounded-xl bg-slate-50 p-3 text-sm">
        <div className="font-semibold text-slate-500">{p.lesson_title}</div>
        <div className="mt-0.5 text-slate-800">{p.task?.prompt}</div>
      </div>
      {p.skill === 'writing' ? (
        <div className="mb-4 whitespace-pre-wrap rounded-xl border border-slate-100 p-4 leading-relaxed text-slate-800">{p.answer?.text}<div className="mt-2 text-xs text-slate-400">{_t("{0} so'z", words)}</div></div>
      ) : (
        <div className="mb-4 space-y-2">
          {p.audio_path && <audio controls src={fileUrl(p.audio_path)} className="w-full" />}
          {p.answer?.transcript && <div className="rounded-xl border border-slate-100 p-3 text-sm text-slate-600"><b>{_t("Avtomatik matn:")}</b> {p.answer.transcript}</div>}
          {p.answer?.seconds > 0 && <div className="text-xs text-slate-400">{_t("Davomiyligi: {0} soniya", p.answer.seconds)}</div>}
        </div>
      )}
      <div className="mb-2 text-xs font-semibold text-slate-500">{_t("Baholash mezonlari: {0}", CRITERIA[p.skill].join(' · '))}</div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="sm:w-48">
          <div className="label">{_t("Baho: {0}/10", score)}</div>
          <input type="range" min={0} max={10} value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <textarea className="input flex-1" rows={3} placeholder={_t("Izoh: kuchli tomonlari, xatolar va tavsiyalar...")} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>
      {err && <div className="mt-2 text-sm text-rose-600">{err}</div>}
      <div className="mt-3 flex justify-end">
        <button className="btn-primary" disabled={busy} onClick={async () => { setBusy(true); setErr(''); try { await api(`/lessons/review/${p.id}`, { method: 'POST', body: { score, feedback } }); onDone(); } catch (e) { setErr(e.message); } setBusy(false); }}>
          <CheckCircle2 className="h-4 w-4" /> {p.status === 'reviewed' ? _t("Yangilash") : _t("Baholash")}
        </button>
      </div>
    </div>
  );
}

export default function Review() {
  const [status, setStatus] = useState('pending');
  const { data, loading, reload } = useApi(`/lessons/review/submissions?status=${status}`);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon={ClipboardCheck} title={_t("Vazifalarni tekshirish")} subtitle={_t("Writing va Speaking javoblarini baholang — o'quvchi darhol bildirishnoma oladi")} />
      <div className="mb-5 max-w-sm"><Tabs value={status} onChange={setStatus} tabs={[{ id: 'pending', label: _t("Kutayotganlar") }, { id: 'reviewed', label: _t("Baholanganlar") }]} /></div>
      {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty icon={CheckCircle2} title={status === 'pending' ? _t("Tekshiriladigan ish yo'q 🎉") : _t("Hali baholangan ishlar yo'q")} /></div> : (
        <div className="space-y-4">{data.map((p) => <ReviewCard key={p.id} p={p} onDone={reload} />)}</div>
      )}
    </div>
  );
}
