import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Flame, Coins, Search } from 'lucide-react';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { num } from '../../lib/money.js';
import { PageLoader, PageHeader, Avatar, LevelBadge, Tabs } from '../../components/ui.jsx';

const medals = ['🥇', '🥈', '🥉'];

function Podium({ top }) {
  const order = [top[1], top[0], top[2]].filter(Boolean);
  const h = { 0: 'h-28', 1: 'h-20', 2: 'h-14' };
  return (
    <div className="mb-6 flex items-end justify-center gap-3 sm:gap-6">
      {order.map((s) => {
        const i = top.indexOf(s);
        return (
          <div key={s.id} className="flex w-28 flex-col items-center sm:w-36">
            <div className="relative">
              <Avatar name={s.name} size={i === 0 ? 68 : 54} />
              <span className="absolute -bottom-1 -right-1 text-2xl">{medals[i]}</span>
            </div>
            <div className="mt-2 w-full truncate text-center text-sm font-bold">{s.name}</div>
            <div className="text-xs font-extrabold text-brand-700">{num(s.xp)} XP</div>
            <div className={`mt-2 w-full rounded-t-2xl ${h[i]} ${i === 0 ? 'bg-gradient-to-b from-amber-300 to-amber-500' : i === 1 ? 'bg-gradient-to-b from-slate-200 to-slate-400' : 'bg-gradient-to-b from-orange-200 to-orange-400'} flex items-start justify-center pt-2 text-2xl font-extrabold text-white`}>{i + 1}</div>
          </div>
        );
      })}
    </div>
  );
}

export default function Leaderboard() {
  const { user } = useAuth();
  const staff = user.role !== 'student';
  const [scope, setScope] = useState(user.role === 'teacher' ? 'mine' : 'all');
  const [q, setQ] = useState('');
  const { data, loading } = useApi(`/leaderboard?scope=${scope}`, [scope]);
  const tabs = user.role === 'student'
    ? [{ id: 'all', label: _t("Barcha") }, { id: 'level', label: _t("Mening darajam") }, { id: 'group', label: _t("Mening guruhim") }]
    : user.role === 'teacher' ? [{ id: 'mine', label: _t("Mening o'quvchilarim") }, { id: 'all', label: _t("Butun markaz") }] : null;
  const list = (data || []).filter((s) => !q || s.name.toLowerCase().includes(q.toLowerCase()));
  const me = (data || []).find((s) => s.id === user.id);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon={Trophy} title={_t("Reyting")} subtitle={staff ? _t("O'quvchilarning o'rni, yig'gan XP va almashtirish mumkin bo'lgan ballari") : _t("Eng faol o'quvchilar — jami yig'ilgan XP bo'yicha")} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        {tabs && <Tabs value={scope} onChange={setScope} tabs={tabs} />}
        {staff && (
          <div className="relative sm:ml-auto sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder={_t("O'quvchi ismi...")} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        )}
      </div>

      {loading || !data ? <PageLoader /> : (
        <>
          {!q && data.length >= 3 && <Podium top={data.slice(0, 3)} />}
          {me && (
            <div className="mb-4 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-brand-600 to-violet-600 p-4 text-white">
              <div className="text-3xl font-extrabold">#{me.rank}</div>
              <div className="flex-1 text-sm"><div className="font-bold">{_t("Sizning o'rningiz")}</div><div className="opacity-90">{_t("{0} XP · {1} ball almashtirish mumkin", num(me.xp), num(me.balance))}</div></div>
              <Link to="/rewards" className="btn bg-white/20 py-2 text-white hover:bg-white/30"><Coins className="h-4 w-4" />{_t(" Almashtirish")}</Link>
            </div>
          )}
          <div className="card overflow-hidden">
            <div className="hidden grid-cols-[3rem_1fr_6rem_7rem_8rem] gap-3 border-b border-slate-100 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:grid">
              <span className="text-center">{_t("O'rin")}</span><span>{_t("O'quvchi")}</span><span className="text-center">{_t("Streak")}</span><span className="text-right">{_t("Jami XP")}</span><span className="text-right">{staff ? _t("Balans (ball)") : ''}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {list.map((s) => (
                <div key={s.id} className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[3rem_1fr_6rem_7rem_8rem] sm:px-5 ${s.id === user.id ? 'bg-brand-50/60' : ''}`}>
                  <div className="text-center text-lg font-extrabold text-slate-400">{medals[s.rank - 1] || s.rank}</div>
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={s.name} size={38} />
                    <div className="min-w-0">
                      <div className="truncate font-bold">{s.name} {s.id === user.id && <span className="text-xs text-brand-600">{_t("(siz)")}</span>}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-500"><LevelBadge level={s.level} /><span className="truncate">{s.group_name}</span></div>
                    </div>
                  </div>
                  <div className="hidden items-center justify-center gap-1 text-sm font-semibold text-amber-600 sm:flex"><Flame className="h-4 w-4" />{s.streak}</div>
                  <div className="text-right">
                    <div className="font-extrabold text-brand-700">{num(s.xp)} <span className="text-xs sm:hidden">XP</span></div>
                    {staff && <div className="text-xs font-semibold text-orange-600 sm:hidden">{_t("{0} ball", num(s.balance))}</div>}
                  </div>
                  <div className="hidden text-right sm:block">
                    {s.balance !== undefined && (staff || s.id === user.id) && <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-600"><Coins className="h-3.5 w-3.5" />{num(s.balance)}</span>}
                  </div>
                </div>
              ))}
              {list.length === 0 && <div className="p-8 text-center text-slate-500">{_t("Hali ma'lumot yo'q")}</div>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
