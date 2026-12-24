import { _t, dayMonth } from '../../lib/i18n.js';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Lock, CheckCircle2, PlayCircle, Clock, BookOpen, ClipboardList } from 'lucide-react';
import { useAuth } from '../../lib/auth.jsx';
import { useApi } from '../../lib/hooks.js';
import { levelOf, LEVELS } from '../../lib/levels.js';
import { PageLoader, PageHeader, Badge } from '../../components/ui.jsx';

export default function Course() {
  const { user } = useAuth();
  const { data: c, loading } = useApi('/lessons/course');
  if (loading) return <PageLoader />;
  const lvl = levelOf(user.level);
  const idx = LEVELS.findIndex((l) => l.id === user.level);

  return (
    <div>
      <PageHeader icon={BookOpen} title={_t("Mening kursim")} subtitle={_t("{0} ({1}) — 3 oy, haftada 3 marta, jami {2} ta dars", lvl.name, lvl.cefr, c.total)} />

      <div className="card mb-6 p-5">
        <div className="mb-3 text-sm font-bold text-slate-500">{_t("Darajalar yo'li")}</div>
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {LEVELS.map((l, i) => (
            <div key={l.id} className="flex shrink-0 items-center">
              <div className={`rounded-xl px-3 py-2 text-xs font-bold ${i < idx ? 'bg-emerald-50 text-emerald-700' : i === idx ? `bg-gradient-to-r ${l.color} text-white shadow` : 'bg-slate-100 text-slate-400'}`}>
                {i < idx && '✓ '}{l.name}
              </div>
              {i < LEVELS.length - 1 && <div className={`mx-1 h-0.5 w-5 ${i < idx ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="relative space-y-3 before:absolute before:bottom-6 before:left-[2.1rem] before:top-6 before:w-0.5 before:bg-slate-200 sm:before:left-[2.35rem]">
        {c.lessons.map((l) => {
          const locked = l.status === 'locked';
          const skipped = l.status === 'skipped';
          const month = (l.day - 1) % 12 === 0 && <div className="relative z-10 w-fit rounded-full bg-slate-900 px-4 py-1.5 text-sm font-bold text-white">{_t("{0}-oy", (l.day - 1) / 12 + 1)}</div>;
          const body = (
            <div className={`card flex items-center gap-4 p-4 transition sm:p-5 ${locked ? 'opacity-60' : 'hover:border-brand-200 hover:shadow-md'}`}>
              <div className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ring-4 ring-white ${l.status === 'completed' ? 'bg-emerald-500 text-white' : skipped ? (l.replacement ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400') : locked ? 'bg-slate-100 text-slate-400' : `bg-gradient-to-br ${lvl.color} text-white shadow-md`}`}>
                {l.status === 'completed' ? <CheckCircle2 className="h-6 w-6" /> : locked ? <Lock className="h-5 w-5" /> : skipped ? (l.replacement ? <ClipboardList className="h-5 w-5" /> : '—') : l.day}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{l.title}</span>
                  {l.cefr && <Badge>{l.cefr}</Badge>}
                  {l.review && <Badge color="brand">{_t("Takrorlash")}</Badge>}
                </div>
                <div className="truncate text-sm text-slate-500">{l.topic} · {l.grammar}</div>
                {locked && <div className="mt-1 text-xs font-semibold text-slate-500 sm:hidden">{_t("{0} kuni ochiladi", dayMonth(new Date(l.date + 'T12:00:00')))}</div>}
                {skipped && <div className="mt-1 text-sm font-semibold text-amber-700">{l.replacement ? _t("O'qituvchi vazifasi: {0}", l.replacement.title) : _t("O'qituvchi bu darsni dasturdan olib tashlagan")}</div>}
                {l.note && !locked && <div className="mt-1 text-xs text-amber-800">📌 {l.note}</div>}
                {!locked && !skipped && (
                  <div className="mt-2 flex gap-1.5">
                    {(l.required || ['reading', 'listening', 'writing', 'speaking']).map((s) => (
                      <span key={s} className={`h-1.5 w-8 rounded-full ${l.doneSkills.includes(s) ? 'bg-emerald-500' : 'bg-slate-200'}`} title={s} />
                    ))}
                  </div>
                )}
              </div>
              <div className="hidden shrink-0 sm:block">
                {locked ? (
                  <Badge><Clock className="h-3 w-3" />{" "}{dayMonth(new Date(l.date + 'T12:00:00'), { weekday: true })}</Badge>
                ) : skipped ? (
                  <Badge color={l.replacement ? 'amber' : 'slate'}>{l.replacement ? _t("Vazifa") : _t("O'tkazildi")}</Badge>
                ) : l.status === 'completed' ? (
                  <Badge color="green">{_t("Tugatildi")}</Badge>
                ) : l.status === 'in-progress' ? (
                  <Badge color="amber">{_t("Davom etmoqda")}</Badge>
                ) : (
                  <PlayCircle className="h-7 w-7 text-brand-600" />
                )}
              </div>
            </div>
          );
          const card = skipped
            ? l.replacement ? <Link to={`/tasks/${l.replacement.id}`} className="block">{body}</Link> : <div className="opacity-70">{body}</div>
            : locked ? <div>{body}</div> : <Link to={`/lesson/${l.id}`} className="block">{body}</Link>;
          return <Fragment key={l.id}>{month}{card}</Fragment>;
        })}
      </div>
    </div>
  );
}
