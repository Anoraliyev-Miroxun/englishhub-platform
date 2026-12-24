import { _t } from '../../lib/i18n.js';
import { Link } from 'react-router-dom';
import { Users, ClipboardCheck, GraduationCap, Video, ArrowRight, Flame } from 'lucide-react';
import { useAuth } from '../../lib/auth.jsx';
import { useApi, toDate } from '../../lib/hooks.js';
import { PageLoader, Stat, LevelBadge, Avatar, Empty } from '../../components/ui.jsx';

export default function TeacherHome() {
  const { user } = useAuth();
  const groups = useApi('/groups');
  const students = useApi('/users/my-students');
  const pending = useApi('/lessons/review/submissions?status=pending');
  const live = useApi('/live');
  if (groups.loading || students.loading) return <PageLoader />;
  const top = [...students.data].sort((a, b) => b.xp - a.xp).slice(0, 5);
  const inactive = students.data.filter((s) => !s.last_active_date || (Date.now() - new Date(s.last_active_date)) / 86400000 > 3);
  const upcoming = (live.data || []).filter((l) => toDate(l.starts_at).getTime() + l.duration * 60000 > Date.now()).slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-900 to-violet-800 p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
        <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-violet-400/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="text-sm font-medium text-white/70">{_t("O'qituvchi paneli")}</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{_t("Salom, {0}! 👋", user.name.split(' ')[0])}</div>
            <div className="mt-1 text-sm text-white/70">{(pending.data || []).length ? _t("{0} ta ish tekshirilishini kutmoqda", pending.data.length) : _t("Bugun barcha ishlar tekshirilgan — ajoyib!")}</div>
          </div>
          <div className="flex gap-2">
            <Link to="/review" className="btn bg-white text-slate-900 hover:bg-white/90"><ClipboardCheck className="h-4 w-4" />{_t(" Tekshirish")}</Link>
            <Link to="/live" className="btn bg-white/15 text-white hover:bg-white/25"><Video className="h-4 w-4" />{_t(" Jonli dars")}</Link>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon={GraduationCap} label={_t("Guruhlarim")} value={groups.data.length} />
        <Stat icon={Users} label={_t("O'quvchilarim")} value={students.data.length} tone="green" />
        <Stat icon={ClipboardCheck} label={_t("Tekshirilishi kerak")} value={pending.data?.length ?? '…'} tone="amber" />
        <Stat icon={Video} label={_t("Yaqin jonli darslar")} value={upcoming.length} tone="sky" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">{_t("Tekshirilmagan ishlar")}</h2>
            <Link to="/review" className="text-sm font-semibold text-brand-600">{_t("Barchasi →")}</Link>
          </div>
          {(pending.data || []).length === 0 ? <Empty icon={ClipboardCheck} title={_t("Hammasi tekshirilgan 🎉")} /> : (
            <div className="divide-y divide-slate-100">
              {pending.data.slice(0, 6).map((p) => (
                <Link to="/review" key={p.id} className="flex items-center gap-3 py-3 hover:bg-slate-50">
                  <Avatar name={p.student_name} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold">{p.student_name}</div>
                    <div className="truncate text-xs text-slate-500">{p.lesson_title} · <span className="capitalize">{p.skill}</span></div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold">{_t("Guruhlarim")}</h2>
            {groups.data.length === 0 ? <p className="text-sm text-slate-500">{_t("Sizga hali guruh biriktirilmagan. Administratorga murojaat qiling.")}</p> : groups.data.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 [&:not(:last-child)]:mb-2">
                <div><div className="font-semibold">{g.name}</div><div className="text-xs text-slate-500">{_t("{0} · {1} o'quvchi", g.schedule || _t("Jadval belgilanmagan"), g.student_count)}</div></div>
                <LevelBadge level={g.level} />
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold">{_t("🏆 Eng faollar")}</h2>
            {top.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 py-1.5">
                <span className="w-5 text-sm font-bold text-slate-400">{i + 1}</span>
                <span className="flex-1 truncate text-sm font-semibold">{s.name}</span>
                <span className="text-sm font-bold text-brand-700">{s.xp} XP</span>
              </div>
            ))}
            {inactive.length > 0 && (
              <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
                <div className="flex items-center gap-1.5 font-bold"><Flame className="h-4 w-4" />{_t(" 3 kundan beri faol emas:")}</div>
                <div className="mt-1">{inactive.slice(0, 5).map((s) => s.name).join(', ')}{inactive.length > 5 && _t(" va yana {0}", inactive.length - 5)}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
