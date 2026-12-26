import { _t } from '../lib/i18n.js';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, MessageSquareText, Send } from 'lucide-react';
import { api, fileUrl } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { PageLoader, Badge, Tabs } from '../components/ui.jsx';
import { SECTIONS, QuestionGroup, Passage, MockChart, fmtBand, words, cefr } from '../components/mock.jsx';
import MockExam from './student/MockExam.jsx';

const CRIT = {
  writing: { task: _t("Vazifaga javob (Task)"), coherence: _t("Izchillik (Coherence)"), lexis: _t("Lug'at (Lexical)"), grammar: _t("Grammatika (Grammar)") },
  speaking: { fluency: _t("Ravonlik (Fluency)"), lexis: _t("Lug'at (Lexical)"), grammar: _t("Grammatika (Grammar)"), pronunciation: _t("Talaffuz (Pronunciation)") },
};
const BANDS = Array.from({ length: 19 }, (_, i) => 9 - i / 2);

export default function MockAttempt() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const { data, error, setData, reload } = useApi(`/mock/attempts/${id}`, [id]);
  if (error) return <div className="card p-6"><p className="text-rose-600">{error}</p><Link to="/mock" className="btn-outline mt-4">{_t("Orqaga")}</Link></div>;
  if (!data) return <PageLoader />;
  if (data.status === 'in_progress') return <MockExam key={data.id} initial={data} onDone={(d) => { setData(d); refresh?.(); window.scrollTo(0, 0); }} />;
  return <Result key={`${data.id}-${data.status}`} d={data} staff={user.role !== 'student'} reload={reload} />;
}

function Result({ d, staff, reload }) {
  const [tab, setTab] = useState(staff ? d.sections.find((s) => d.result[s]?.pending) || d.sections[0] : d.sections[0]);
  const gradable = d.sections.filter((s) => CRIT[s] && !d.result[s]?.empty);
  const [grades, setGrades] = useState(() => Object.fromEntries(gradable.map((s) => [s, d.result[s]?.criteria || Array.from({ length: s === 'writing' ? d.content.writing.length : 1 }, () => ({}))])));
  const [feedback, setFeedback] = useState(d.feedback || '');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const complete = gradable.every((s) => grades[s].every((g) => Object.keys(CRIT[s]).every((c) => typeof g[c] === 'number')));
  const submit = async () => {
    setBusy(true); setMsg('');
    try { await api(`/mock/attempts/${d.id}/grade`, { method: 'POST', body: { ...grades, feedback } }); setMsg(_t("Baho saqlandi")); reload(); } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  const Crit = ({ s, i }) => {
    if (!staff) {
      const g = d.result[s]?.criteria?.[i];
      return g ? <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{Object.entries(CRIT[s]).map(([c, l]) => <div key={c} className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-500">{l}</div><div className="text-lg font-extrabold">{fmtBand(g[c])}</div></div>)}</div> : null;
    }
    return (
      <div className="grid gap-3 rounded-2xl bg-brand-50 p-4 sm:grid-cols-4">
        {Object.entries(CRIT[s]).map(([c, l]) => (
          <label key={c} className="text-xs font-semibold text-slate-600">{l}
            <select className="input mt-1 font-bold" value={grades[s][i][c] ?? ''} onChange={(e) => setGrades((o) => ({ ...o, [s]: o[s].map((g, k) => (k === i ? { ...g, [c]: e.target.value === '' ? undefined : Number(e.target.value) } : g)) }))}>
              <option value="">Band…</option>{BANDS.map((b) => <option key={b} value={b}>{b.toFixed(1)}</option>)}
            </select>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/mock" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-800"><ArrowLeft className="h-4 w-4" /> IELTS Mock</Link>
      <div className="card mb-5 overflow-hidden">
        <div className="flex items-center gap-4 bg-gradient-to-br from-brand-700 to-violet-600 p-5 text-white sm:p-7">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white/85">{d.title}</div>
            <h1 className="text-xl font-extrabold sm:text-2xl">{d.student ? d.student.name : _t("Natijangiz")}</h1>
            <p className="mt-1 text-sm text-white/90">{d.status === 'pending' ? (staff ? _t("Writing va Speaking bahosini qo'ying") : _t("Writing va Speaking o'qituvchi tekshiruvida. Baho qo'yilganda xabar keladi.")) : d.overall !== null ? _t("Taxminiy daraja: {0}", cefr(d.overall)) : _t("Umumiy ball to'rtala bo'lim ishlanganda chiqadi")}</p>
            {!staff && d.result.xp > 0 && <span className="mt-2 inline-block rounded-lg bg-white/20 px-2 py-1 text-sm font-bold">{_t("+{0} ball", d.result.xp)}</span>}
          </div>
          <div className="shrink-0 text-center"><div className="text-4xl font-extrabold sm:text-5xl">{fmtBand(d.overall)}</div><div className="text-xs font-semibold text-white/85">Overall band</div></div>
        </div>
        <div className="grid grid-cols-2 gap-px bg-slate-100 sm:grid-cols-4">
          {d.sections.map((s) => { const S = SECTIONS[s]; const r = d.result[s]; return (
            <div key={s} className="bg-white p-4"><div className="flex items-center gap-1.5 text-sm font-semibold text-slate-600"><S.icon className="h-4 w-4" />{S.label}</div><div className="mt-1 text-2xl font-extrabold">{fmtBand(r.band)}</div><div className="text-xs text-slate-500">{r.total ? _t("{0} / {1} to'g'ri", r.correct, r.total) : r.pending ? _t("tekshiruvda") : r.empty ? _t("javob berilmagan") : _t("baholandi")}</div></div>
          ); })}
        </div>
      </div>
      {d.feedback && !staff && <div className="card mb-5 flex gap-3 p-5"><MessageSquareText className="h-5 w-5 shrink-0 text-brand-600" /><div><div className="font-bold">{_t("O'qituvchi izohi")}</div><p className="mt-1 whitespace-pre-line text-slate-700">{d.feedback}</p></div></div>}

      {d.sections.length > 1 && <div className="mb-5 overflow-x-auto"><Tabs tabs={d.sections.map((s) => ({ id: s, label: SECTIONS[s].label }))} value={tab} onChange={setTab} /></div>}

      {(tab === 'listening' || tab === 'reading') && d.content[tab].map((p, i) => (
        <div key={i} className="mb-8 space-y-5">
          <h2 className="text-lg font-extrabold">{tab === 'reading' ? `Passage ${i + 1}` : p.title}</h2>
          <details className="card p-5"><summary className="cursor-pointer font-bold">{tab === 'reading' ? _t("Matn: {0}", p.title) : _t("Audio va uning matni")}</summary>
            <div className="mt-4">{tab === 'reading' ? <Passage p={p} /> : <>{p.file && <audio controls preload="none" src={p.file} className="mb-4 w-full" />}<div className="space-y-2 text-sm leading-6">{p.script.map(([w, t], k) => <p key={k}><b className="mr-1.5 text-slate-500">{{ N: 'Narrator', F: 'Woman', F2: 'Woman', M: 'Man', M2: 'Man' }[w]}:</b>{t}</p>)}</div></>}</div>
          </details>
          {p.groups.map((g) => <QuestionGroup key={g.from} g={g} value={d.answers[tab] || {}} review={{ right: d.result[tab].right, key: d.key[tab] }} />)}
        </div>
      ))}

      {tab === 'writing' && <div className="space-y-5">{d.content.writing.map((p, i) => { const text = d.answers.writing?.[i]; return (
        <div key={i} className="card space-y-4 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold">{p.title}</h2><Badge color={words(text) >= p.minWords ? 'green' : 'amber'}>{_t("{0} / {1} so'z", words(text), p.minWords)}</Badge></div>
          <p className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{p.prompt}</p>
          {p.chart && <MockChart chart={p.chart} />}
          <div className="whitespace-pre-wrap break-words leading-7 text-slate-800">{text || <span className="text-slate-400">{_t("Javob yozilmagan")}</span>}</div>
          {gradable.includes('writing') && Crit({ s: 'writing', i })}
        </div>
      ); })}</div>}

      {tab === 'speaking' && <div className="space-y-5">
        {d.content.speaking.map((p, i) => { const x = d.answers.speaking?.[i]; return (
          <div key={i} className="card space-y-3 p-5 sm:p-6">
            <h2 className="text-lg font-extrabold">{p.title}</h2>
            <p className="text-sm font-semibold text-slate-700">{p.prompt}</p>
            <ul className="space-y-1 text-sm text-slate-600">{p.questions.map((q) => <li key={q}>• {q}</li>)}</ul>
            {x?.audio ? <audio controls preload="none" src={fileUrl(x.audio)} className="w-full" /> : <div className="text-slate-400">{_t("Javob yozib olinmagan")}</div>}
            {x?.transcript && <p className="rounded-xl bg-slate-50 p-3.5 text-sm"><b className="block text-xs text-slate-500">{_t("Avtomatik matn (xato bo'lishi mumkin)")}</b>{x.transcript}</p>}
          </div>
        ); })}
        {gradable.includes('speaking') && <div className="card p-5"><h2 className="mb-3 font-extrabold">{_t("Speaking bahosi")}</h2>{Crit({ s: 'speaking', i: 0 })}</div>}
      </div>}

      {staff && gradable.length > 0 && (
        <div className="card mt-6 space-y-3 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-extrabold"><Award className="h-5 w-5 text-brand-600" />{_t(" Baho va izoh")}</h2>
          <textarea className="input min-h-28" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder={_t("O'quvchiga izoh: nimasi yaxshi, nimani yaxshilash kerak")} />
          <div className="flex flex-wrap items-center gap-3"><button className="btn-primary" disabled={!complete || busy} onClick={submit}><Send className="h-4 w-4" /> {d.status === 'done' ? _t("Bahoni yangilash") : _t("Bahoni yuborish")}</button><span className="text-sm text-slate-600">{msg || (!complete && _t("Barcha mezonlarga band qo'ying ({0})", gradable.map((s) => SECTIONS[s].label).join(', ')))}</span></div>
        </div>
      )}
    </div>
  );
}
