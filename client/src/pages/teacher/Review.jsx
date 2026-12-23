import { useState } from 'react';
import { PenLine, Mic, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { api, fileUrl } from '../../lib/api.js';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Avatar, LevelBadge, Tabs, Empty, Badge } from '../../components/ui.jsx';

const CRITERIA = {
  writing: ['Vazifaga javob (Task)', 'Izchillik (Coherence)', "Lug'at (Vocabulary)", 'Grammatika (Grammar)'],
  speaking: ['Ravonlik (Fluency)', "Lug'at (Vocabulary)", 'Grammatika (Grammar)', 'Talaffuz (Pronunciation)'],
};

function ReviewCard({ p, onDone }) {
  const [score, setScore] = useState(p.status === 'reviewed' ? p.score : 7);
  const [feedback, setFeedback] = useState(p.feedback || '');
  const [busy, setBusy] = useState(false);
  const words = p.answer?.words;
  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Avatar name={p.student_name} size={40} />
        <div className="min-w-0 flex-1">
          <div className="font-bold">{p.student_name}</div>
          <div className="text-xs text-slate-500">{p.group_name} · {timeAgo(p.updated_at)}</div>
        </div>
        <LevelBadge level={p.student_level} />
        <Badge color={p.skill === 'writing' ? 'amber' : 'red'}>{p.skill === 'writing' ? <PenLine className="h-3 w-3" /> : <Mic className="h-3 w-3" />} {p.skill}</Badge>
      </div>
      <div className="mb-3 rounded-xl bg-slate-50 p-3 text-sm">
        <div className="font-semibold text-slate-500">{p.lesson_title}</div>
        <div className="mt-0.5 text-slate-800">{p.task?.prompt}</div>
      </div>
      {p.skill === 'writing' ? (
        <div className="mb-4 whitespace-pre-wrap rounded-xl border border-slate-100 p-4 leading-relaxed text-slate-800">{p.answer?.text}<div className="mt-2 text-xs text-slate-400">{words} so'z</div></div>
      ) : (
        <div className="mb-4 space-y-2">
          {p.audio_path && <audio controls src={fileUrl(p.audio_path)} className="w-full" />}
          {p.answer?.transcript && <div className="rounded-xl border border-slate-100 p-3 text-sm text-slate-600"><b>Avtomatik matn:</b> {p.answer.transcript}</div>}
          {p.answer?.seconds > 0 && <div className="text-xs text-slate-400">Davomiyligi: {p.answer.seconds} soniya</div>}
        </div>
      )}
      <div className="mb-2 text-xs font-semibold text-slate-500">Baholash mezonlari: {CRITERIA[p.skill].join(' · ')}</div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="sm:w-48">
          <div className="label">Baho: {score}/10</div>
          <input type="range" min={0} max={10} value={score} onChange={(e) => setScore(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <textarea className="input flex-1" rows={3} placeholder="Izoh: kuchli tomonlari, xatolar va tavsiyalar..." value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>
      <div className="mt-3 flex justify-end">
        <button className="btn-primary" disabled={busy} onClick={async () => { setBusy(true); await api(`/lessons/review/${p.id}`, { method: 'POST', body: { score, feedback } }); setBusy(false); onDone(); }}>
          <CheckCircle2 className="h-4 w-4" /> {p.status === 'reviewed' ? 'Yangilash' : 'Baholash'}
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
      <PageHeader icon={ClipboardCheck} title="Vazifalarni tekshirish" subtitle="Writing va Speaking javoblarini baholang — o'quvchi darhol bildirishnoma oladi" />
      <div className="mb-5 max-w-sm"><Tabs value={status} onChange={setStatus} tabs={[{ id: 'pending', label: 'Kutayotganlar' }, { id: 'reviewed', label: 'Baholanganlar' }]} /></div>
      {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty icon={CheckCircle2} title={status === 'pending' ? 'Tekshiriladigan ish yo\'q 🎉' : "Hali baholangan ishlar yo'q"} /></div> : (
        <div className="space-y-4">{data.map((p) => <ReviewCard key={p.id} p={p} onDone={reload} />)}</div>
      )}
    </div>
  );
}
