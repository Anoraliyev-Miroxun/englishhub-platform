import { Link } from 'react-router-dom';
import { Lock, CheckCircle2, PlayCircle, Clock } from 'lucide-react';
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
      <PageHeader title="Mening kursim" subtitle={`${lvl.name} (${lvl.cefr}) — har kuni bitta yangi dars ochiladi`} />

      <div className="card mb-6 p-5">
        <div className="mb-3 text-sm font-bold text-slate-500">Darajalar yo'li</div>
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

      <div className="space-y-3">
        {c.lessons.map((l) => {
          const locked = l.status === 'locked';
          const body = (
            <div className={`card flex items-center gap-4 p-4 transition sm:p-5 ${locked ? 'opacity-60' : 'hover:border-brand-200 hover:shadow-md'}`}>
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${l.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : locked ? 'bg-slate-100 text-slate-400' : 'bg-brand-50 text-brand-600'}`}>
                {l.status === 'completed' ? <CheckCircle2 className="h-6 w-6" /> : locked ? <Lock className="h-5 w-5" /> : l.day}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{l.title}</span>
                  {l.cefr && <Badge>{l.cefr}</Badge>}
                </div>
                <div className="truncate text-sm text-slate-500">{l.topic} · {l.grammar}</div>
                {!locked && (
                  <div className="mt-2 flex gap-1.5">
                    {['reading', 'listening', 'writing', 'speaking'].map((s) => (
                      <span key={s} className={`h-1.5 w-8 rounded-full ${l.doneSkills.includes(s) ? 'bg-emerald-500' : 'bg-slate-200'}`} title={s} />
                    ))}
                  </div>
                )}
              </div>
              <div className="hidden shrink-0 sm:block">
                {locked ? (
                  <Badge><Clock className="h-3 w-3" /> {l.day - c.unlocked} kundan so'ng</Badge>
                ) : l.status === 'completed' ? (
                  <Badge color="green">Tugatildi</Badge>
                ) : l.status === 'in-progress' ? (
                  <Badge color="amber">Davom etmoqda</Badge>
                ) : (
                  <PlayCircle className="h-7 w-7 text-brand-600" />
                )}
              </div>
            </div>
          );
          return locked ? <div key={l.id}>{body}</div> : <Link key={l.id} to={`/lesson/${l.id}`} className="block">{body}</Link>;
        })}
      </div>
    </div>
  );
}
