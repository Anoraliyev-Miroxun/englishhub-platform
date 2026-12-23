import { Link } from 'react-router-dom';
import { Users, GraduationCap, BookOpen, ClipboardCheck, Activity, UserCog, ArrowRight } from 'lucide-react';
import { useApi } from '../../lib/hooks.js';
import { LEVELS } from '../../lib/levels.js';
import { PageHeader, PageLoader, Stat } from '../../components/ui.jsx';

export default function AdminHome() {
  const { data: s, loading } = useApi('/stats');
  if (loading) return <PageLoader />;
  const maxLvl = Math.max(1, ...s.byLevel.map((x) => x.c));
  const days = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000).toISOString().slice(0, 10);
    return { d, c: s.activity.find((a) => a.d === d)?.c || 0 };
  });
  const maxDay = Math.max(1, ...days.map((d) => d.c));
  return (
    <div className="space-y-6">
      <PageHeader title="Boshqaruv paneli" subtitle="O'quv markazining umumiy ko'rsatkichlari" actions={<><Link to="/users" className="btn-outline"><UserCog className="h-4 w-4" /> Foydalanuvchilar</Link><Link to="/groups" className="btn-primary"><GraduationCap className="h-4 w-4" /> Guruhlar</Link></>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="O'quvchilar" value={s.students} hint={`Bugun faol: ${s.activeToday}`} />
        <Stat icon={UserCog} label="O'qituvchilar" value={s.teachers} tone="green" />
        <Stat icon={GraduationCap} label="Guruhlar" value={s.groups} tone="sky" />
        <Stat icon={ClipboardCheck} label="Tekshiruvni kutayotgan" value={s.pending} tone="amber" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2 font-bold"><Activity className="h-5 w-5 text-brand-600" /> So'nggi 14 kunlik faollik (topshiriqlar)</div>
          <div className="flex h-48 items-end gap-1.5">
            {days.map((d) => (
              <div key={d.d} className="group flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">{d.c}</span>
                <div className="w-full rounded-t-md bg-gradient-to-t from-brand-600 to-violet-400" style={{ height: `${(d.c / maxDay) * 100}%`, minHeight: d.c ? 4 : 2 }} />
                <span className="text-[10px] text-slate-400">{d.d.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2 font-bold"><BookOpen className="h-5 w-5 text-brand-600" /> O'quvchilar darajalar bo'yicha</div>
          <div className="space-y-3">
            {LEVELS.map((l) => {
              const c = s.byLevel.find((x) => x.level === l.id)?.c || 0;
              return (
                <div key={l.id} className="flex items-center gap-3">
                  <span className="w-32 text-sm font-semibold">{l.name}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full bg-gradient-to-r ${l.color}`} style={{ width: `${(c / maxLvl) * 100}%` }} /></div>
                  <span className="w-8 text-right text-sm font-bold">{c}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[['/review', 'Vazifalarni tekshirish', ClipboardCheck], ['/chat', 'Murojaatlarga javob berish', Users], ['/lessons', `Darslar dasturi (${s.lessons} dars)`, BookOpen]].map(([to, t, I]) => (
          <Link key={to} to={to} className="card flex items-center gap-3 p-5 font-semibold transition hover:border-brand-200"><I className="h-5 w-5 text-brand-600" /><span className="flex-1">{t}</span><ArrowRight className="h-4 w-4 text-slate-400" /></Link>
        ))}
      </div>
    </div>
  );
}
