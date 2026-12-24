import { _t } from '../../lib/i18n.js';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, BookOpen, ClipboardCheck, Activity, UserCog, ArrowRight } from 'lucide-react';
import { useApi } from '../../lib/hooks.js';
import { LEVELS } from '../../lib/levels.js';
import { PageLoader, Stat } from '../../components/ui.jsx';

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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-900 to-violet-800 p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="text-sm font-medium text-white/70">{_t("Boshqaruv paneli")}</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{_t("O'quv markazi ko'rsatkichlari")}</div>
            <div className="mt-1 text-sm text-white/70">{_t("Bugun {0} ta o'quvchi faol · {1} ta dars dasturda", s.activeToday, s.lessons)}</div>
          </div>
          <div className="flex gap-2">
            <Link to="/users" className="btn bg-white text-slate-900 hover:bg-white/90"><UserCog className="h-4 w-4" />{_t(" Foydalanuvchilar")}</Link>
            <Link to="/groups" className="btn bg-white/15 text-white hover:bg-white/25"><GraduationCap className="h-4 w-4" />{_t(" Guruhlar")}</Link>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon={Users} label={_t("O'quvchilar")} value={s.students} hint={_t("Bugun faol: {0}", s.activeToday)} />
        <Stat icon={UserCog} label={_t("O'qituvchilar")} value={s.teachers} tone="green" />
        <Stat icon={GraduationCap} label={_t("Guruhlar")} value={s.groups} tone="sky" />
        <Stat icon={ClipboardCheck} label={_t("Tekshiruvni kutayotgan")} value={s.pending} tone="amber" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-5 flex items-center gap-2 font-bold"><Activity className="h-5 w-5 text-brand-600" />{_t(" So'nggi 14 kunlik faollik (topshiriqlar)")}</div>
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
          <div className="mb-5 flex items-center gap-2 font-bold"><BookOpen className="h-5 w-5 text-brand-600" />{_t(" O'quvchilar darajalar bo'yicha")}</div>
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
        {[['/review', _t("Vazifalarni tekshirish"), ClipboardCheck], ['/chat', _t("Murojaatlarga javob berish"), Users], ['/lessons', _t("Darslar dasturi ({0} dars)", s.lessons), BookOpen]].map(([to, t, I]) => (
          <Link key={to} to={to} className="card flex items-center gap-3 p-5 font-semibold transition hover:border-brand-200"><I className="h-5 w-5 text-brand-600" /><span className="flex-1">{t}</span><ArrowRight className="h-4 w-4 text-slate-400" /></Link>
        ))}
      </div>
    </div>
  );
}
