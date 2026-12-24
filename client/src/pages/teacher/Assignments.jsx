import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus, Pencil, Archive, ArchiveRestore, Trash2, BarChart3, CalendarClock, Users, Replace } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Badge, Empty, Tabs } from '../../components/ui.jsx';
import { BLOCKS } from '../../components/blocks.jsx';

export default function Assignments() {
  const [status, setStatus] = useState('active');
  const { data, loading, reload } = useApi(`/assignments?status=${status}`, [status]);
  const act = async (a, body) => { await api(`/assignments/${a.id}`, { method: 'PUT', body }); reload(); };
  const del = async (a) => {
    if (!confirm(_t("«{0}» vazifasi va o'quvchilarning barcha javoblari o'chiriladi. Davom etasizmi?", a.title))) return;
    await api(`/assignments/${a.id}`, { method: 'DELETE' }); reload();
  };
  return (
    <div>
      <PageHeader icon={ClipboardList} title={_t("Vazifalar")} subtitle={_t("O'zingiz tuzgan vazifalar — shablonlar asosida")} actions={<><Link to="/plan" className="btn-outline">{_t("Kunlik dastur")}</Link><Link to="/assignments/new" className="btn-primary"><Plus className="h-4 w-4" />{_t(" Yangi vazifa")}</Link></>} />
      <div className="mb-5"><Tabs value={status} onChange={setStatus} tabs={[{ id: 'active', label: _t("Faol") }, { id: 'archived', label: _t("Arxiv") }]} /></div>
      {loading || !data ? <PageLoader /> : data.length === 0 ? (
        <div className="card"><Empty title={_t("Hali vazifa yo'q")} text={_t("«Yangi vazifa» tugmasini bosing va shablonni tanlang.")} /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((a) => {
            const pctSub = a.students ? Math.round((100 * a.submitted) / a.students) : 0;
            return (
              <div key={a.id} className="card flex flex-col p-5">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-lg font-bold">{a.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge color="brand"><Users className="h-3 w-3" /> {a.group_name}</Badge>
                      {a.replaces_lesson_id && <Badge color="amber"><Replace className="h-3 w-3" />{_t(" kunlik dars o'rniga")}</Badge>}
                      {a.due_date && <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{_t(" {0} gacha", a.due_date)}</span>}
                      {a.available_from && a.available_from > new Date().toISOString().slice(0, 10) && <Badge>{_t("{0} da ochiladi", a.available_from)}</Badge>}
                    </div>
                  </div>
                  {a.average !== null && <div className="text-right"><div className="text-2xl font-extrabold text-brand-700">{a.average}%</div><div className="text-[11px] text-slate-400">{_t("o'rtacha")}</div></div>}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {a.types.map((t) => { const M = BLOCKS[t]; return M ? <span key={t} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"><M.icon className="h-3 w-3" />{M.name}</span> : null; })}
                </div>
                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs font-semibold text-slate-500"><span>{_t("Topshirdi: {0}/{1}", a.submitted, a.students)}</span>{a.pending > 0 && <span className="text-amber-600">{_t("{0} ta tekshirish kerak", a.pending)}</span>}</div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500" style={{ width: `${pctSub}%` }} /></div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Link to={`/assignments/${a.id}/results`} className="btn-primary py-2 text-sm"><BarChart3 className="h-4 w-4" />{_t(" Natijalar")}</Link>
                  <Link to={`/assignments/${a.id}/edit`} className="btn-outline py-2 text-sm"><Pencil className="h-4 w-4" />{_t(" Tahrirlash")}</Link>
                  {status === 'active'
                    ? <button onClick={() => act(a, { status: 'archived' })} className="btn-ghost py-2 text-sm"><Archive className="h-4 w-4" />{_t(" Arxiv")}</button>
                    : <button onClick={() => act(a, { status: 'active' })} className="btn-ghost py-2 text-sm"><ArchiveRestore className="h-4 w-4" />{_t(" Faollashtirish")}</button>}
                  <button onClick={() => del(a)} className="btn-ghost ml-auto py-2 text-sm text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
