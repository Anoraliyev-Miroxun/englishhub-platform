import { _t } from '../../lib/i18n.js';
import { Link } from 'react-router-dom';
import { BookOpen, Headphones, PenLine, Mic, BarChart3 } from 'lucide-react';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { SKILL_NAMES } from '../../lib/levels.js';
import { PageLoader, PageHeader, Badge, Empty, Progress } from '../../components/ui.jsx';

const META = { reading: [BookOpen, 'bg-sky-500'], listening: [Headphones, 'bg-emerald-500'], writing: [PenLine, 'bg-amber-500'], speaking: [Mic, 'bg-rose-500'] };

export default function Results() {
  const { data, loading } = useApi('/lessons/me/results');
  if (loading) return <PageLoader />;
  return (
    <div>
      <PageHeader icon={BarChart3} title={_t("Natijalarim")} subtitle={_t("Ko'nikmalar bo'yicha o'rtacha ko'rsatkich va o'qituvchi izohlari")} />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Object.entries(META).map(([s, [I, c]]) => (
          <div key={s} className="card p-5">
            <div className="flex items-center gap-3">
              <div className={`rounded-xl p-2.5 text-white ${c}`}><I className="h-5 w-5" /></div>
              <div className="font-bold">{SKILL_NAMES[s]}</div>
              <div className="ml-auto text-2xl font-extrabold">{data.bySkill[s]}%</div>
            </div>
            <Progress value={data.bySkill[s]} className="mt-4" color={c} />
          </div>
        ))}
      </div>
      <div className="card divide-y divide-slate-100">
        {data.results.length === 0 && <Empty title={_t("Hali natijalar yo'q")} text={_t("Birinchi darsingizni boshlang!")} action={<Link to="/course" className="btn-primary">{_t("Kursga o'tish")}</Link>} />}
        {data.results.map((r) => (
          <div key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start">
            <div className="flex-1">
              <Link to={`/lesson/${r.lesson_id}`} className="font-semibold hover:text-brand-600">{r.lesson_title}</Link>
              <div className="text-xs text-slate-400">{SKILL_NAMES[r.skill]} · {timeAgo(r.updated_at)}{r.last_percent !== null && <> · {_t("oxirgi mashq {0}%", r.last_percent)}</>}</div>
              {r.feedback && <div className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">💬 {r.feedback}</div>}
            </div>
            {r.status === 'pending' ? <Badge color="amber">{_t("Tekshiruvda")}</Badge> : <Badge color={r.score / (r.max_score || 1) >= 0.7 ? 'green' : 'red'}>{r.score}/{r.max_score}</Badge>}
          </div>
        ))}
      </div>
    </div>
  );
}
