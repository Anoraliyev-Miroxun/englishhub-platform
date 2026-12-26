import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MessageCircle, TrendingUp, Users, NotebookPen } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { LEVELS, SKILL_NAMES, levelOf } from '../../lib/levels.js';
import { PageHeader, PageLoader, Avatar, LevelBadge, Modal, Badge, Empty } from '../../components/ui.jsx';

function StudentModal({ id, onClose, onChanged }) {
  const { data, loading, reload } = useApi(`/users/${id}`);
  const [level, setLevel] = useState('');
  return (
    <Modal open onClose={onClose} title={_t("O'quvchi ma'lumotlari")} wide>
      {loading ? <PageLoader /> : (
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar name={data.name} size={60} />
            <div className="flex-1">
              <div className="text-xl font-extrabold">{data.name}</div>
              <div className="text-sm text-slate-500">@{data.username} · {data.phone || _t("telefon yo'q")} · {data.group_name}</div>
              <div className="mt-1 flex gap-2"><LevelBadge level={data.level} /><Badge color="amber">🔥 {data.streak}</Badge><Badge color="brand">⭐ {data.xp} XP</Badge></div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 p-3"><div className="text-xl font-extrabold">{data.stats.lessonsDone}</div><div className="text-xs text-slate-500">{_t("tugatilgan dars")}</div></div>
            <div className="rounded-xl bg-slate-50 p-3"><div className="text-xl font-extrabold">{data.stats.avgScore}%</div><div className="text-xs text-slate-500">{_t("o'rtacha natija")}</div></div>
            <div className="rounded-xl bg-slate-50 p-3"><div className="text-xl font-extrabold">{data.stats.pending}</div><div className="text-xs text-slate-500">{_t("tekshiruvda")}</div></div>
          </div>
          {data.exam && (
            <div className={`flex flex-wrap items-center gap-3 rounded-xl p-4 ${data.exam.passed ? 'bg-emerald-50' : 'bg-amber-50'}`}>
              <span className="flex-1 text-sm font-semibold">{_t("Daraja imtihoni: {0}%", data.exam.percent)} · {data.exam.passed ? _t("o'tdi") : _t("o'tmadi")}</span>
              <Link to={`/level-exam/${data.exam.id}`} className="btn-outline py-1.5 text-sm">{_t("Javoblarini ko'rish")}</Link>
              {data.exam.passed && <button className="btn-primary py-1.5 text-sm" onClick={async () => { await api(`/users/${id}/level`, { method: 'POST', body: { level: data.exam.next } }); setLevel(''); reload(); onChanged(); }}>{_t("{0} darajasiga o'tkazish", levelOf(data.exam.next).name)}</button>}
            </div>
          )}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center">
            <TrendingUp className="h-5 w-5 text-brand-600" />
            <span className="flex-1 text-sm font-semibold">{_t("Darajani o'zgartirish (yangi darajada darslar 1-kundan boshlanadi)")}</span>
            <select className="input sm:w-48" value={level || data.level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <button className="btn-primary" disabled={!level || level === data.level} onClick={async () => { await api(`/users/${id}/level`, { method: 'POST', body: { level } }); reload(); onChanged(); }}>{_t("Saqlash")}</button>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between"><span className="font-bold">{_t("So'nggi faoliyat")}</span><Link to={`/homework?student=${id}`} className="btn-outline py-1.5 text-sm"><NotebookPen className="h-4 w-4" />{_t(" Barcha vazifalari va javoblari")}</Link></div>
            <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
              {data.recent.length === 0 && <div className="p-4 text-sm text-slate-500">{_t("Hali faoliyat yo'q")}</div>}
              {data.recent.map((r) => (
                <div key={r.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <span className="flex-1 truncate"><b>{SKILL_NAMES[r.skill]}</b> · {r.lesson_title}</span>
                  <span className="text-xs text-slate-400">{timeAgo(r.updated_at)}</span>
                  {r.status === 'pending' ? <Badge color="amber">{_t("kutmoqda")}</Badge> : <Badge color="green">{r.score}/{r.max_score}</Badge>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function Students() {
  const { data, loading, reload } = useApi('/users/my-students');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  if (loading) return <PageLoader />;
  const list = data.filter((s) => s.name.toLowerCase().includes(q.toLowerCase()) || s.username.includes(q.toLowerCase()));
  return (
    <div>
      <PageHeader icon={Users} title={_t("O'quvchilarim")} subtitle={_t("{0} ta o'quvchi", data.length)} />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder={_t("Ism yoki login...")} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {list.length === 0 ? <div className="card"><Empty title={_t("O'quvchilar topilmadi")} text={_t("Administrator guruhingizga o'quvchi qo'shganda shu yerda ko'rinadi.")} /></div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="p-4">{_t("O'quvchi")}</th><th className="p-4">{_t("Guruh")}</th><th className="p-4">{_t("Daraja")}</th><th className="p-4">{_t("Darslar")}</th><th className="p-4">{_t("O'rtacha")}</th><th className="p-4">{_t("XP / Streak")}</th><th className="p-4">{_t("Faollik")}</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((s) => (
                <tr key={s.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setSel(s.id)}>
                  <td className="p-4"><div className="flex items-center gap-3"><Avatar name={s.name} size={34} /><div><div className="font-semibold">{s.name}</div><div className="text-xs text-slate-400">@{s.username}</div></div></div></td>
                  <td className="p-4 text-slate-600">{s.group_name}</td>
                  <td className="p-4"><LevelBadge level={s.level} />{s.exam?.passed && <Badge color="green" className="ml-2">{_t("Imtihondan o'tdi")}</Badge>}</td>
                  <td className="p-4 font-semibold">{s.stats.lessonsDone}{s.stats.pending > 0 && <Badge color="amber" className="ml-2">{s.stats.pending}</Badge>}</td>
                  <td className="p-4 font-semibold">{s.stats.avgScore}%</td>
                  <td className="p-4">⭐ {s.xp} · 🔥 {s.streak}</td>
                  <td className="p-4 text-xs text-slate-500">{s.last_active_date || '—'}</td>
                  <td className="p-4" onClick={(e) => e.stopPropagation()}><Link to="/chat" className="btn-ghost p-2"><MessageCircle className="h-4 w-4" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {sel && <StudentModal id={sel} onClose={() => setSel(null)} onChanged={reload} />}
    </div>
  );
}
