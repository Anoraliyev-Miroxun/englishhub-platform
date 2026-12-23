import { Link } from 'react-router-dom';
import { Users, ClipboardCheck, GraduationCap, Video, ArrowRight, Flame } from 'lucide-react';
import { useAuth } from '../../lib/auth.jsx';
import { useApi, toDate } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Stat, LevelBadge, Avatar, Empty } from '../../components/ui.jsx';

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
      <PageHeader title={`Salom, ${user.name.split(' ')[0]}! 👋`} subtitle="Bugungi o'qituvchilik paneli" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={GraduationCap} label="Guruhlarim" value={groups.data.length} />
        <Stat icon={Users} label="O'quvchilarim" value={students.data.length} tone="green" />
        <Stat icon={ClipboardCheck} label="Tekshirilishi kerak" value={pending.data?.length ?? '…'} tone="amber" />
        <Stat icon={Video} label="Yaqin jonli darslar" value={upcoming.length} tone="sky" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Tekshirilmagan ishlar</h2>
            <Link to="/review" className="text-sm font-semibold text-brand-600">Barchasi →</Link>
          </div>
          {(pending.data || []).length === 0 ? <Empty icon={ClipboardCheck} title="Hammasi tekshirilgan 🎉" /> : (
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
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold">Guruhlarim</h2>
            {groups.data.length === 0 ? <p className="text-sm text-slate-500">Sizga hali guruh biriktirilmagan. Administratorga murojaat qiling.</p> : groups.data.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 [&:not(:last-child)]:mb-2">
                <div><div className="font-semibold">{g.name}</div><div className="text-xs text-slate-500">{g.schedule || 'Jadval belgilanmagan'} · {g.student_count} o'quvchi</div></div>
                <LevelBadge level={g.level} />
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h2 className="mb-3 text-lg font-bold">🏆 Eng faollar</h2>
            {top.map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 py-1.5">
                <span className="w-5 text-sm font-bold text-slate-400">{i + 1}</span>
                <span className="flex-1 truncate text-sm font-semibold">{s.name}</span>
                <span className="text-sm font-bold text-brand-700">{s.xp} XP</span>
              </div>
            ))}
            {inactive.length > 0 && (
              <div className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
                <div className="flex items-center gap-1.5 font-bold"><Flame className="h-4 w-4" /> 3 kundan beri faol emas:</div>
                <div className="mt-1">{inactive.slice(0, 5).map((s) => s.name).join(', ')}{inactive.length > 5 && ` va yana ${inactive.length - 5}`}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
