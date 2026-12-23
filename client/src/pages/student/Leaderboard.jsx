import { useState } from 'react';
import { Trophy, Flame } from 'lucide-react';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { PageLoader, PageHeader, Avatar, LevelBadge, Tabs } from '../../components/ui.jsx';

export default function Leaderboard() {
  const { user } = useAuth();
  const [scope, setScope] = useState('all');
  const { data, loading } = useApi(`/leaderboard?scope=${scope}`);
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader icon={Trophy} title="Reyting" subtitle="Eng faol o'quvchilar — XP bo'yicha" />
      {user.role === 'student' && <div className="mb-5"><Tabs value={scope} onChange={setScope} tabs={[{ id: 'all', label: 'Barcha' }, { id: 'level', label: 'Mening darajam' }, { id: 'group', label: 'Mening guruhim' }]} /></div>}
      {loading ? <PageLoader /> : (
        <div className="card divide-y divide-slate-100">
          {data.map((s, i) => (
            <div key={s.id} className={`flex items-center gap-4 px-5 py-3.5 ${s.id === user.id ? 'bg-brand-50/60' : ''}`}>
              <div className="w-8 text-center text-lg font-extrabold text-slate-400">{medals[i] || i + 1}</div>
              <Avatar name={s.name} size={40} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{s.name} {s.id === user.id && <span className="text-xs text-brand-600">(siz)</span>}</div>
                <div className="flex items-center gap-2 text-xs text-slate-500"><LevelBadge level={s.level} />{s.group_name}</div>
              </div>
              <div className="hidden items-center gap-1 text-sm font-semibold text-amber-600 sm:flex"><Flame className="h-4 w-4" />{s.streak}</div>
              <div className="flex items-center gap-1 font-extrabold text-brand-700"><Trophy className="h-4 w-4" />{s.xp}</div>
            </div>
          ))}
          {data.length === 0 && <div className="p-8 text-center text-slate-500">Hali ma'lumot yo'q</div>}
        </div>
      )}
    </div>
  );
}
