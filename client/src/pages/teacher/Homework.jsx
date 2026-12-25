import { _t, locale } from '../../lib/i18n.js';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { NotebookPen, CheckCircle2, XCircle, Clock, RotateCcw, MinusCircle, Search } from 'lucide-react';
import { fileUrl } from '../../lib/api.js';
import { useApi, toDate } from '../../lib/hooks.js';
import { SKILL_NAMES, levelOf } from '../../lib/levels.js';
import { PageHeader, PageLoader, Avatar, Modal, Badge, Empty } from '../../components/ui.jsx';

const SKILLS = ['vocabulary', 'reading', 'listening', 'writing', 'speaking'];
const LETTERS = 'ABCDEFGH';

export const fmtDate = (s) =>
  s ? toDate(s).toLocaleString(locale, { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

const tone = (p) => (p === null || p === undefined ? 'slate' : p >= 80 ? 'green' : p >= 50 ? 'amber' : 'red');
const toneBar = { green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-rose-500', slate: 'bg-slate-300' };

function Percent({ value, status }) {
  if (status === 'pending') return <Badge color="amber"><Clock className="h-3 w-3" />{_t(" tekshiruvda")}</Badge>;
  return <Badge color={tone(value)} className="text-sm">{value}%</Badge>;
}

function Detail({ id, onClose }) {
  const { data: d, loading } = useApi(`/lessons/homework/${id}`);
  return (
    <Modal open onClose={onClose} title={_t("Vazifa tafsilotlari")} wide>
      {loading || !d ? <PageLoader /> : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 p-4">
            <Avatar name={d.student_name} size={44} />
            <div className="min-w-0 flex-1">
              <div className="font-bold">{d.student_name} <span className="font-normal text-slate-500">· {d.group_name}</span></div>
              <div className="text-sm text-slate-500">{_t("{0} · {1}-dars «{2}» · ", levelOf(d.level).name, d.order_no, d.lesson_title)}<b>{SKILL_NAMES[d.skill]}</b></div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold">{d.status === 'pending' ? '—' : `${d.percent}%`}</div>
              <div className="text-xs text-slate-500">{d.status === 'pending' ? 'baholanmagan' : _t("{0} / {1} ball", d.score, d.max_score)}</div>
            </div>
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-xl border border-slate-100 p-3"><div className="text-xs text-slate-400">{_t("Birinchi topshirgan")}</div><div className="font-semibold">{fmtDate(d.created_at)}</div></div>
            <div className="rounded-xl border border-slate-100 p-3"><div className="text-xs text-slate-400">{_t("Oxirgi topshirgan")}</div><div className="font-semibold">{fmtDate(d.updated_at)}</div></div>
            <div className="rounded-xl border border-slate-100 p-3"><div className="text-xs text-slate-400">{_t("Urinishlar soni")}</div><div className="font-semibold">{_t("{0} marta", d.attempts || 1)}</div>{d.last_percent !== null && d.last_percent !== undefined && <div className="mt-0.5 text-xs text-slate-500">{_t("Baho — birinchi urinish. Oxirgi mashq: {0}%", d.last_percent)}</div>}</div>
          </div>

          {(d.skill === 'reading' || d.skill === 'listening') && (
            <div className="space-y-3">
              {d.items.map((q, i) => (
                <div key={i} className={`rounded-2xl border p-4 ${q.isCorrect ? 'border-emerald-200 bg-emerald-50/40' : 'border-rose-200 bg-rose-50/40'}`}>
                  <div className="mb-3 flex items-start gap-2 font-semibold">
                    {q.isCorrect ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />}
                    <span>{i + 1}. {q.q}</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((o, j) => {
                      const chosen = q.chosen === j, correct = q.correct === j;
                      return (
                        <div key={j} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${correct ? 'border-emerald-400 bg-emerald-100/70 font-semibold text-emerald-900' : chosen ? 'border-rose-400 bg-rose-100/70 font-semibold text-rose-900' : 'border-slate-200 bg-white text-slate-600'}`}>
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/80 text-xs font-bold">{LETTERS[j]}</span>
                          <span className="flex-1">{o}</span>
                          {chosen && <span className="text-[11px] font-bold uppercase">{_t("o'quvchi")}</span>}
                          {correct && <span className="text-[11px] font-bold uppercase text-emerald-700">{_t("to'g'ri")}</span>}
                        </div>
                      );
                    })}
                  </div>
                  {q.chosen === null && <div className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MinusCircle className="h-4 w-4" />{_t(" Javob belgilanmagan")}</div>}
                  {q.explain && <div className="mt-2 text-sm text-slate-500">💡 {q.explain}</div>}
                </div>
              ))}
            </div>
          )}

          {d.skill === 'vocabulary' && (
            <div className="overflow-hidden rounded-2xl border border-slate-100">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400"><tr><th className="p-3">{_t("So'z")}</th><th className="p-3">{_t("O'quvchi javobi")}</th><th className="p-3">{_t("To'g'ri javob")}</th><th /></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {d.items.map((v) => (
                    <tr key={v.word} className={v.isCorrect ? '' : 'bg-rose-50/40'}>
                      <td className="p-3 font-semibold">{v.word}</td>
                      <td className={`p-3 ${v.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>{v.given || <i className="text-slate-400">{_t("bo'sh")}</i>}</td>
                      <td className="p-3 text-emerald-700">{v.correct}</td>
                      <td className="p-3">{v.isCorrect ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-rose-600" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {d.gaps?.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-bold">{_t("Grammatika mashqi")}</h3>
              {d.gaps.map((g, i) => (
                <div key={i} className={`rounded-xl border p-3 text-sm ${g.isCorrect ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50'}`}>
                  <div className="flex items-start gap-2"><span className="flex-1 font-medium">{i + 1}. {g.q}</span>{g.isCorrect ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : <XCircle className="h-5 w-5 shrink-0 text-rose-600" />}</div>
                  <div className="mt-1 text-slate-600">{_t("O'quvchi javobi")}: <b>{g.given || '—'}</b>{!g.isCorrect && <span className="ml-3 text-emerald-700">{_t("To'g'ri javob: {0}", g.correct.split('/').join(' / '))}</span>}</div>
                </div>
              ))}
            </div>
          )}

          {d.skill === 'writing' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-brand-50/60 p-4 text-sm"><b>{_t("Topshiriq:")}</b> {d.task?.prompt}</div>
              <div className="whitespace-pre-wrap rounded-xl border border-slate-200 p-4 leading-relaxed">{d.answer?.text}</div>
              <div className="text-xs text-slate-500">{_t("{0} ta so'z", d.answer?.words)}</div>
            </div>
          )}

          {d.skill === 'speaking' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-brand-50/60 p-4 text-sm"><b>{_t("Topshiriq:")}</b> {d.task?.prompt}</div>
              {d.audio_path && <audio controls src={fileUrl(d.audio_path)} className="w-full" />}
              {d.answer?.transcript && <div className="rounded-xl border border-slate-200 p-4 text-sm italic text-slate-600">«{d.answer.transcript}»</div>}
            </div>
          )}

          {d.feedback && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm"><b>{_t("O'qituvchi izohi:")}</b> {d.feedback}</div>}
        </div>
      )}
    </Modal>
  );
}

export default function Homework() {
  const [params, setParams] = useSearchParams();
  const studentId = params.get('student') || '';
  const skill = params.get('skill') || '';
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const students = useApi('/users/my-students');
  const qs = new URLSearchParams({ ...(studentId && { studentId }), ...(skill && { skill }) }).toString();
  const { data, loading } = useApi(`/lessons/homework/list${qs ? '?' + qs : ''}`, [qs]);
  const set = (k, v) => { const p = new URLSearchParams(params); v ? p.set(k, v) : p.delete(k); setParams(p, { replace: true }); };

  const items = (data?.items || []).filter((x) => !q || x.lesson_title.toLowerCase().includes(q.toLowerCase()) || x.student_name.toLowerCase().includes(q.toLowerCase()));
  const s = data?.summary;
  const student = (students.data || []).find((x) => String(x.id) === studentId);

  return (
    <div>
      <PageHeader icon={NotebookPen} title={_t("Uy vazifalari")} subtitle={_t("O'quvchilaringizning barcha topshirgan vazifalari: natija, vaqt va javoblar")} />

      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-3">
        <select className="input" value={studentId} onChange={(e) => set('student', e.target.value)}>
          <option value="">{_t("Barcha o'quvchilar")}</option>
          {(students.data || []).map((x) => <option key={x.id} value={x.id}>{x.name} ({x.group_name || _t("guruhsiz")})</option>)}
        </select>
        <select className="input" value={skill} onChange={(e) => set('skill', e.target.value)}>
          <option value="">{_t("Barcha bo'limlar")}</option>
          {SKILLS.map((k) => <option key={k} value={k}>{SKILL_NAMES[k]}</option>)}
        </select>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder={_t("Dars yoki o'quvchi nomi...")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {loading || !data ? <PageLoader /> : (
        <>
          <div className="mb-5 grid gap-4 lg:grid-cols-3">
            <div className="card flex items-center gap-4 p-5">
              {student ? <Avatar name={student.name} size={52} /> : <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-brand-50 p-3 text-brand-600"><NotebookPen className="h-7 w-7" /></div>}
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold">{student ? student.name : _t("Barcha o'quvchilar")}</div>
                <div className="text-sm text-slate-500">{_t("{0} ta vazifa · {1} ta dars · {2} ta tekshiruvda", s.total, s.lessons, s.pending)}</div>
              </div>
              <div className="text-right">
                <div className={`text-3xl font-extrabold ${s.average === null ? 'text-slate-300' : s.average >= 80 ? 'text-emerald-600' : s.average >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>{s.average === null ? '—' : `${s.average}%`}</div>
                <div className="text-xs text-slate-400">{_t("o'rtacha")}</div>
              </div>
            </div>
            <div className="card p-5 lg:col-span-2">
              <div className="mb-3 text-sm font-bold text-slate-500">{_t("Bo'limlar bo'yicha o'rtacha natija")}</div>
              <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                {SKILLS.map((k) => {
                  const v = s.bySkill[k];
                  return (
                    <div key={k} className="flex items-center gap-3 text-sm">
                      <span className="w-20 font-semibold">{SKILL_NAMES[k]}</span>
                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${toneBar[tone(v)]}`} style={{ width: `${v || 0}%` }} /></div>
                      <span className="w-10 text-right font-bold">{v === null ? '—' : `${v}%`}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {items.length === 0 ? <div className="card"><Empty title={_t("Vazifalar topilmadi")} text={_t("O'quvchilar vazifa topshirganda shu yerda ko'rinadi.")} /></div> : (
            <div className="card overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <tr><th className="p-4">{_t("O'quvchi")}</th><th className="p-4">{_t("Dars")}</th><th className="p-4">{_t("Bo'lim")}</th><th className="p-4">{_t("Natija")}</th><th className="p-4">{_t("Topshirgan vaqti")}</th><th className="p-4">{_t("Urinish")}</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((x) => (
                    <tr key={x.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setSel(x.id)}>
                      <td className="p-4"><div className="flex items-center gap-3"><Avatar name={x.student_name} size={32} /><div><div className="font-semibold">{x.student_name}</div><div className="text-xs text-slate-400">{x.group_name}</div></div></div></td>
                      <td className="p-4"><div className="font-medium">{x.lesson_title}</div><div className="text-xs text-slate-400">{_t("{0} · {1}-dars", levelOf(x.level).name, x.order_no)}</div></td>
                      <td className="p-4 font-semibold">{SKILL_NAMES[x.skill]}</td>
                      <td className="p-4"><div className="flex items-center gap-2"><Percent value={x.percent} status={x.status} />{x.status !== 'pending' && <span className="text-xs text-slate-400">{x.score}/{x.max_score}</span>}</div></td>
                      <td className="whitespace-nowrap p-4 text-slate-600">{fmtDate(x.updated_at)}</td>
                      <td className="p-4">{(x.attempts || 1) > 1 ? <Badge><RotateCcw className="h-3 w-3" /> {x.attempts}</Badge> : <span className="text-slate-400">1</span>}{x.last_percent !== null && <div className="mt-1 whitespace-nowrap text-xs text-slate-400">{_t("oxirgisi {0}%", x.last_percent)}</div>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {sel && <Detail id={sel} onClose={() => setSel(null)} />}
    </div>
  );
}
