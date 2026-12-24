import { _t } from '../../lib/i18n.js';
import { Link } from 'react-router-dom';
import { ClipboardList, CalendarClock, CheckCircle2, Clock, AlertTriangle, ChevronRight } from 'lucide-react';
import { useApi } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Badge, Empty } from '../../components/ui.jsx';
import { BLOCKS } from '../../components/blocks.jsx';

export default function Tasks() {
  const { data, loading } = useApi('/assignments/my');
  if (loading || !data) return <PageLoader />;
  const todo = data.filter((a) => !a.submission);
  const done = data.filter((a) => a.submission);
  const Card = ({ a }) => {
    const s = a.submission;
    return (
      <Link to={`/tasks/${a.id}`} className="card flex items-center gap-4 p-4 transition hover:border-brand-200 hover:shadow-md sm:p-5">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s ? 'bg-emerald-50 text-emerald-600' : a.overdue ? 'bg-rose-50 text-rose-600' : 'bg-gradient-to-br from-brand-500 to-violet-500 text-white'}`}>
          {s ? <CheckCircle2 className="h-6 w-6" /> : a.overdue ? <AlertTriangle className="h-6 w-6" /> : <ClipboardList className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{a.title}</span>{a.replaces_lesson_id && <Badge color="amber">{_t("kunlik dars o'rniga")}</Badge>}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span>{a.teacher_name}</span>
            {a.due_date && <span className={`inline-flex items-center gap-1 ${a.overdue ? 'font-semibold text-rose-600' : ''}`}><CalendarClock className="h-3.5 w-3.5" />{_t(" {0} gacha", a.due_date)}</span>}
            <span className="inline-flex gap-1">{a.types.map((t) => { const M = BLOCKS[t]; return M ? <M.icon key={t} className="h-3.5 w-3.5" /> : null; })}</span>
          </div>
        </div>
        {s ? (s.status === 'pending' ? <Badge color="amber"><Clock className="h-3 w-3" />{_t(" tekshiruvda")}</Badge> : <Badge color={s.percent >= 80 ? 'green' : s.percent >= 50 ? 'amber' : 'red'} className="text-sm">{s.percent}%</Badge>) : <ChevronRight className="h-5 w-5 text-slate-300" />}
      </Link>
    );
  };
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader icon={ClipboardList} title={_t("Vazifalar")} subtitle={_t("O'qituvchingiz bergan vazifalar")} />
      {data.length === 0 ? <div className="card"><Empty title={_t("Hozircha vazifa yo'q")} text={_t("O'qituvchingiz vazifa berganda shu yerda ko'rinadi.")} /></div> : (
        <div className="space-y-6">
          {todo.length > 0 && <div><div className="mb-2 text-sm font-bold text-slate-500">{_t("Bajarilishi kerak · {0}", todo.length)}</div><div className="space-y-3">{todo.map((a) => <Card key={a.id} a={a} />)}</div></div>}
          {done.length > 0 && <div><div className="mb-2 text-sm font-bold text-slate-500">{_t("Topshirilgan · {0}", done.length)}</div><div className="space-y-3">{done.map((a) => <Card key={a.id} a={a} />)}</div></div>}
        </div>
      )}
    </div>
  );
}
