import { _t, lang, locale } from '../../lib/i18n.js';
import { Fragment, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Eye, EyeOff, Copy, Replace, StickyNote, Users, CheckCircle2, BookOpen, Headphones, PenLine, Mic, Lightbulb, FilePlus2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, toDate } from '../../lib/hooks.js';
import { levelOf } from '../../lib/levels.js';
import { PageHeader, PageLoader, Badge, Empty, Modal } from '../../components/ui.jsx';

const SK = [
  { id: 'vocabulary', label: _t("Lug'at"), icon: Lightbulb },
  { id: 'reading', label: 'Reading', icon: BookOpen },
  { id: 'listening', label: 'Listening', icon: Headphones },
  { id: 'writing', label: 'Writing', icon: PenLine },
  { id: 'speaking', label: 'Speaking', icon: Mic },
];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const WEEK = [_t("Yak"), _t("Dush"), _t("Sesh"), _t("Chor"), _t("Pay"), _t("Jum"), _t("Shan")];
const fmtDay = (d) => { const x = toDate(d + 'T00:00:00Z'); const m = lang === 'uz' ? `${x.getUTCDate()}-${MONTHS[x.getUTCMonth()]}` : x.toLocaleDateString(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' }); return `${m}, ${WEEK[x.getUTCDay()]}`; };

function NoteModal({ item, onClose, onSave }) {
  const [note, setNote] = useState(item.plan.note || '');
  return (
    <Modal open onClose={onClose} title={_t("{0}-dars uchun izoh", item.day)}>
      <div className="space-y-4">
        <p className="text-sm text-slate-500">{_t("Bu izoh o'quvchilarga dars sahifasining tepasida ko'rinadi (masalan: «Speaking'ni darsda birga qilamiz»).")}</p>
        <textarea className="input min-h-28" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex justify-end gap-2"><button className="btn-ghost" onClick={onClose}>{_t("Bekor")}</button><button className="btn-primary" onClick={() => onSave(note)}>{_t("Saqlash")}</button></div>
      </div>
    </Modal>
  );
}

export default function DailyPlan() {
  const nav = useNavigate();
  const groups = useApi('/plan/groups');
  const [gid, setGid] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [noteFor, setNoteFor] = useState(null);

  useEffect(() => { if (!gid && groups.data?.length) setGid(String(groups.data[0].id)); }, [groups.data, gid]);
  const load = () => { if (!gid) return; setLoading(true); api(`/plan/${gid}`).then(setData).finally(() => setLoading(false)); };
  useEffect(load, [gid]);

  const update = async (item, patch) => {
    const plan = await api(`/plan/${gid}/${item.id}`, { method: 'PUT', body: patch });
    setData((d) => ({ ...d, lessons: d.lessons.map((l) => (l.id === item.id ? { ...l, plan: { ...l.plan, ...plan } } : l)) }));
  };
  const toggleSkill = (item, s) => {
    const off = item.plan.skills_off || [];
    update(item, { skills_off: off.includes(s) ? off.filter((x) => x !== s) : [...off, s] });
  };

  if (groups.loading) return <PageLoader />;
  if (!groups.data?.length) return <div><PageHeader icon={CalendarDays} title={_t("Guruh dasturi")} /><div className="card"><Empty title={_t("Sizga guruh biriktirilmagan")} text={_t("Administrator guruh biriktirgach, shu yerda guruh dasturini boshqarasiz.")} /></div></div>;

  const lvl = data && levelOf(data.group.level);
  return (
    <div>
      <PageHeader icon={CalendarDays} title={_t("Guruh dasturi")} subtitle={_t("Guruh jadvali bo'yicha ochiladigan 36 ta darsni boshqaring: yashiring, bo'limlarni o'chiring yoki o'z vazifangiz bilan almashtiring")} />
      <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <select className="input sm:w-72" value={gid} onChange={(e) => setGid(e.target.value)}>
          {groups.data.map((g) => <option key={g.id} value={g.id}>{g.name} — {levelOf(g.level).name}</option>)}
        </select>
        {data && <div className="flex flex-wrap gap-2 text-sm text-slate-500"><Badge color="brand">{lvl.name} · {lvl.cefr}</Badge><span className="flex items-center gap-1"><Users className="h-4 w-4" />{_t(" {0} o'quvchi", data.students)}</span><span>{_t("· boshlangan: {0}", fmtDay(data.start))}</span></div>}
        <Link to={`/assignments/new?group=${gid}`} className="btn-primary sm:ml-auto"><FilePlus2 className="h-4 w-4" />{_t(" Qo'shimcha vazifa")}</Link>
      </div>

      {loading || !data ? <PageLoader /> : (
        <div className="space-y-3">
          {data.lessons.map((l) => {
            const month = (l.day - 1) % 12 === 0 && <div className="w-fit rounded-full bg-slate-900 px-4 py-1.5 text-sm font-bold text-white">{_t("{0}-oy", (l.day - 1) / 12 + 1)}</div>;
            const off = l.plan.skills_off || [];
            const hidden = l.plan.hidden;
            const repl = l.plan.replacement;
            return (
              <Fragment key={l.id}>{month}
              <div className={`card overflow-hidden ${l.when === 'today' ? 'ring-2 ring-brand-500' : ''} ${hidden || repl ? 'bg-slate-50/80' : ''}`}>
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  <div className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl text-white ${hidden || repl ? 'bg-slate-300' : l.when === 'past' ? 'bg-emerald-500' : `bg-gradient-to-br ${lvl.color}`}`}>
                    <span className="text-[10px] font-semibold uppercase opacity-90">{_t("dars")}</span><span className="text-xl font-extrabold leading-none">{l.day}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-bold ${hidden || repl ? 'text-slate-400 line-through' : ''}`}>{l.title}</span>
                      {l.when === 'today' && <Badge color="brand">{_t("Bugun")}</Badge>}
                      {l.is_custom ? <Badge>{_t("qo'shimcha dars")}</Badge> : null}
                      {hidden && <Badge color="red">{_t("Yashirilgan")}</Badge>}
                      {repl && <Badge color="amber">{_t("Almashtirilgan: {0}", repl.title)}</Badge>}
                    </div>
                    <div className="text-sm text-slate-500">{fmtDay(l.date)} · {l.topic} · {l.grammar}</div>
                    {!hidden && !repl && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {SK.map((s) => {
                          const on = !off.includes(s.id);
                          return (
                            <button key={s.id} onClick={() => toggleSkill(l, s.id)} title={on ? _t("O'chirish") : _t("Yoqish")} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${on ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-400 line-through'}`}>
                              <s.icon className="h-3.5 w-3.5" />{s.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {l.plan.note && <div className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-sm text-amber-900">📌 {l.plan.note}</div>}
                    {l.when !== 'future' && <div className="mt-2 flex items-center gap-1 text-xs text-slate-500"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />{_t(" {0}/{1} o'quvchi boshlagan", l.started, data.students)}</div>}
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5 sm:w-56 sm:flex-col">
                    <Link to={`/lesson/${l.id}`} className="btn-ghost justify-start px-2.5 py-1.5 text-sm"><Eye className="h-4 w-4" />{_t(" Ko'rish")}</Link>
                    {repl ? (
                      <Link to={`/assignments/${repl.id}/edit`} className="btn-ghost justify-start px-2.5 py-1.5 text-sm text-amber-700"><Replace className="h-4 w-4" />{_t(" Vazifani ochish")}</Link>
                    ) : (
                      <>
                        <button onClick={() => nav(`/assignments/new?group=${gid}&lesson=${l.id}&replace=1`)} className="btn-ghost justify-start px-2.5 py-1.5 text-sm"><Replace className="h-4 w-4" />{_t(" O'rniga vazifa berish")}</button>
                        <button onClick={() => nav(`/assignments/new?group=${gid}&lesson=${l.id}`)} className="btn-ghost justify-start px-2.5 py-1.5 text-sm"><Copy className="h-4 w-4" />{_t(" Nusxa olib tahrirlash")}</button>
                      </>
                    )}
                    <button onClick={() => update(l, { hidden: !hidden })} className="btn-ghost justify-start px-2.5 py-1.5 text-sm">{hidden ? <><Eye className="h-4 w-4" />{_t(" Qaytarish")}</> : <><EyeOff className="h-4 w-4" />{_t(" Yashirish")}</>}</button>
                    <button onClick={() => setNoteFor(l)} className="btn-ghost justify-start px-2.5 py-1.5 text-sm"><StickyNote className="h-4 w-4" />{_t(" Izoh")}</button>
                  </div>
                </div>
              </div>
              </Fragment>
            );
          })}
        </div>
      )}
      {noteFor && <NoteModal item={noteFor} onClose={() => setNoteFor(null)} onSave={async (note) => { await update(noteFor, { note }); setNoteFor(null); }} />}
    </div>
  );
}
