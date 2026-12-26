import { _t, dayMonth } from '../../lib/i18n.js';
import { Link } from 'react-router-dom';
import { BookOpen, Headphones, PenLine, Mic, Flame, Star, CheckCircle2, Lock, ArrowRight, Video, Megaphone, MessageCircle, ClipboardList, Award, BookMarked } from 'lucide-react';
import { useAuth } from '../../lib/auth.jsx';
import { useApi, timeAgo, toDate } from '../../lib/hooks.js';
import { levelOf } from '../../lib/levels.js';
import { PageLoader, Stat, Avatar, Empty, ProgressRing } from '../../components/ui.jsx';

const SKILL_ICON = { reading: BookOpen, listening: Headphones, writing: PenLine, speaking: Mic };

export default function StudentHome() {
  const { user, teacher, group } = useAuth();
  const course = useApi('/lessons/course');
  const ann = useApi('/announcements');
  const live = useApi('/live');
  const results = useApi('/lessons/me/results');
  const tasks = useApi('/assignments/my');
  const words = useApi('/tools/words/daily');
  if (course.loading) return <PageLoader />;
  const c = course.data;
  const lvl = levelOf(user.level);
  const done = c.lessons.filter((l) => l.status === 'completed').length;
  const pct = c.total ? Math.round((done / c.total) * 100) : 0;
  const nextLive = (live.data || []).find((l) => toDate(l.starts_at).getTime() + l.duration * 60000 > Date.now());
  const hour = new Date().getHours();
  const greet = hour < 12 ? _t("Xayrli tong") : hour < 18 ? _t("Xayrli kun") : _t("Xayrli kech");

  return (
    <div className="space-y-6">
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${lvl.color} p-6 text-white shadow-xl shadow-brand-900/10 sm:p-8`}>
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-4 sm:gap-6">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium opacity-90">{greet}, {user.name.split(' ')[0]}! 👋</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">{lvl.name}</div>
            <div className="mt-0.5 text-sm font-medium opacity-90">{_t("{0} · {1} / {2} dars tugatildi", lvl.cefr, done, c.total)}</div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-sm font-bold backdrop-blur"><Flame className="h-4 w-4" />{_t(" {0} kunlik streak", user.streak || 0)}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-sm font-bold backdrop-blur"><Star className="h-4 w-4" /> {user.xp || 0} XP</span>
            </div>
          </div>
          <ProgressRing value={pct} size={window.innerWidth < 640 ? 84 : 112} stroke={window.innerWidth < 640 ? 8 : 10}>
            <div className="text-center"><div className="text-xl font-extrabold sm:text-2xl">{pct}%</div><div className="text-[11px] font-semibold opacity-90">{_t("darajadan")}</div></div>
          </ProgressRing>
        </div>
      </div>

      {(tasks.data || []).filter((t) => !t.submission).length > 0 && (
        <Link to="/tasks" className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 transition hover:shadow-md">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white"><ClipboardList className="h-5 w-5" /></div>
          <div className="flex-1"><div className="font-bold text-amber-900">{_t("{0} ta yangi vazifa", tasks.data.filter((t) => !t.submission).length)}</div><div className="text-sm text-amber-800">{_t("O'qituvchingiz vazifa berdi — bajarishni unutmang")}</div></div>
          <ArrowRight className="h-5 w-5 text-amber-600" />
        </Link>
      )}

      {words.data?.due > 0 && (
        <Link to="/words" className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 transition hover:shadow-md">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"><BookMarked className="h-5 w-5" /></div>
          <div className="flex-1"><div className="font-bold text-emerald-900">{_t("Bugun {0} ta so'zni takrorlang", words.data.due)}</div><div className="text-sm text-emerald-800">{words.data.bonus ? _t("Taxminan 5 daqiqa · tugatsangiz +{0} XP", words.data.bonus) : _t("Taxminan 5 daqiqa")}</div></div>
          <ArrowRight className="h-5 w-5 text-emerald-600" />
        </Link>
      )}

      <Link to="/mock" className="flex items-center gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-4 transition hover:shadow-md">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white"><Award className="h-5 w-5" /></div>
        <div className="flex-1"><div className="font-bold text-slate-900">IELTS Mock test</div><div className="text-sm text-slate-600">{_t("Imtihon formatida ishlab, taxminiy band ballingizni bilib oling")}</div></div>
        <ArrowRight className="h-5 w-5 text-brand-600" />
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon={Flame} label={_t("Kunlik streak")} value={_t("{0} kun", user.streak || 0)} tone="amber" />
        <Stat icon={Star} label={_t("Jami XP")} value={user.xp || 0} tone="brand" />
        <Stat icon={CheckCircle2} label={_t("Tugatilgan darslar")} value={done} tone="green" />
        <Stat icon={ClipboardList} label={_t("Tekshiruvdagi ishlar")} value={(results.data?.results || []).filter((r) => r.status === 'pending').length} tone="sky" />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {c.today ? (
            <div className="card overflow-hidden">
              <div className="h-1.5 bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-500" />
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-600">{_t("Navbatdagi dars · {0}-dars", c.today.day)}</div>
                  <div className="mt-1 text-2xl font-extrabold">{c.today.title}</div>
                  <div className="mt-1 text-slate-500">{c.today.topic} · <span className="font-medium text-slate-700">{c.today.grammar}</span></div>
                </div>
                <Link to={`/lesson/${c.today.id}`} className="btn-primary px-6 py-3">
                  {c.today.status === 'in-progress' ? _t("Davom ettirish") : _t("Boshlash")} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 border-t border-slate-100 bg-slate-50/50 sm:grid-cols-4">
                {['reading', 'listening', 'writing', 'speaking'].map((s) => {
                  const I = SKILL_ICON[s];
                  const ok = c.today.doneSkills.includes(s);
                  return (
                    <div key={s} className="flex items-center gap-2 border-b border-slate-100 p-4 text-sm font-semibold capitalize odd:border-r sm:border-b-0 sm:[&:not(:last-child)]:border-r">
                      <I className={`h-4 w-4 shrink-0 ${ok ? 'text-emerald-500' : 'text-slate-400'}`} /> {s}
                      {ok && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-500" />}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="card p-8 text-center">
              <div className="text-4xl">🎉</div>
              <div className="mt-2 text-xl font-bold">{_t("Ochilgan barcha darslar tugatildi!")}</div>
              <p className="mt-1 text-slate-500">{c.nextDate ? _t("Keyingi dars {0} kuni ochiladi. Hozircha lug'atingizni takrorlang.", dayMonth(new Date(c.nextDate + 'T12:00:00'))) : _t("Siz bu darajadagi hamma darslarni tugatdingiz. Endi keyingi darajaga o'tish imtihonini topshiring.")}</p>
              {!c.nextDate && <Link to="/level-exam" className="btn-primary mr-2 mt-4">{_t("Daraja imtihoni")}</Link>}
              <Link to="/words" className="btn-outline mt-4">{_t("Lug'atni takrorlash")}</Link>
            </div>
          )}

          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{_t("Kurs xaritasi")}</h2>
              <Link to="/course" className="text-sm font-semibold text-brand-600">{_t("Barchasi")}</Link>
            </div>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
              {c.lessons.map((l) => {
                const cls =
                  l.status === 'completed' ? 'bg-emerald-500 text-white' : l.status === 'locked' ? 'bg-slate-100 text-slate-400' : l.status === 'in-progress' ? 'bg-amber-400 text-white' : 'bg-brand-600 text-white';
                const inner = (
                  <div className={`flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-bold ${cls}`} title={l.title}>
                    {l.status === 'locked' ? <Lock className="h-3.5 w-3.5" /> : l.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : l.day}
                  </div>
                );
                return l.status === 'locked' ? <div key={l.id}>{inner}</div> : <Link key={l.id} to={`/lesson/${l.id}`}>{inner}</Link>;
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <div className="card p-5">
            <div className="mb-3 text-sm font-bold text-slate-500">{_t("Mening o'qituvchim")}</div>
            {teacher ? (
              <div className="flex items-center gap-3">
                <Avatar name={teacher.name} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{teacher.name}</div>
                  <div className="truncate text-xs text-slate-500">{teacher.bio || group?.name}</div>
                </div>
                <Link to="/chat" className="btn-outline p-2.5" title={_t("Yozish")}><MessageCircle className="h-4 w-4" /></Link>
              </div>
            ) : (
              <p className="text-sm text-slate-500">{_t("Siz hali guruhga biriktirilmagansiz. Administrator tez orada sizni o'qituvchiga biriktiradi. Savollar bo'lsa, ")}<Link className="font-semibold text-brand-600" to="/chat">{_t("administratsiyaga yozing")}</Link>.</p>
            )}
            {group?.schedule && <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">{_t("📅 Guruh: {0} · {1}", group.name, group.schedule)}</div>}
          </div>

          {nextLive && (
            <div className="card border-brand-200 bg-brand-50/50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-brand-700"><Video className="h-4 w-4" />{_t(" Jonli dars")}</div>
              <div className="mt-2 font-bold">{nextLive.title}</div>
              <div className="text-sm text-slate-500">{dayMonth(toDate(nextLive.starts_at), { weekday: true, time: true })}</div>
              <Link to="/live" className="btn-primary mt-3 w-full">{_t("Qo'shilish")}</Link>
            </div>
          )}

          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-500"><Megaphone className="h-4 w-4" />{_t(" E'lonlar")}</div>
            {(ann.data || []).length === 0 ? (
              <Empty title={_t("E'lonlar yo'q")} />
            ) : (
              <div className="space-y-3">
                {ann.data.slice(0, 4).map((a) => (
                  <div key={a.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="text-sm font-bold">{a.title}</div>
                    <div className="mt-0.5 line-clamp-3 text-sm text-slate-600">{a.body}</div>
                    <div className="mt-1 text-xs text-slate-400">{a.author_name} · {timeAgo(a.created_at)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
