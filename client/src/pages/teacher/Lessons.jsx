import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, ShieldCheck, Trash2, Pencil, GraduationCap } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { LEVELS, levelOf } from '../../lib/levels.js';
import { PageHeader, PageLoader, Modal, Field, Badge } from '../../components/ui.jsx';

// "Savol? | variant | *to'g'ri | variant" formatini o'qish
const parseQs = (txt) =>
  txt.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
    const [q, ...opts] = line.split('|').map((x) => x.trim());
    const answer = Math.max(0, opts.findIndex((o) => o.startsWith('*')));
    return { q, options: opts.map((o) => o.replace(/^\*/, '')), answer };
  }).filter((q) => q.options.length >= 2);
const qsToText = (qs = []) => qs.map((q) => [q.q, ...q.options.map((o, i) => (i === q.answer ? `*${o}` : o))].join(' | ')).join('\n');
const parseVocab = (txt) => txt.split('\n').map((l) => l.split(/\s+[-—]\s+/)).filter((p) => p.length >= 2).map(([word, uz, example = '']) => ({ word: word.trim(), uz: uz.trim(), example: example.trim() }));

const EMPTY = { level: 'beginner', title: '', topic: '', cefr: '', grammar: '', grammarNote: '', vocab: '', rTitle: '', rText: '', rQs: '', lScript: '', lQs: '', wPrompt: '', wUz: '', wMin: 50, sPrompt: '', sUz: '', sQs: '', sourceNote: '' };

function toForm(l) {
  return {
    level: l.level, title: l.title, topic: l.topic, cefr: l.cefr || '', grammar: l.grammar || '', grammarNote: l.grammarNote || '',
    vocab: (l.vocabulary || []).map((v) => `${v.word} - ${v.uz} - ${v.example}`).join('\n'),
    rTitle: l.reading?.title || '', rText: l.reading?.text || '', rQs: qsToText(l.reading?.questions),
    lScript: l.listening?.script || '', lQs: qsToText(l.listening?.questions),
    wPrompt: l.writing?.prompt || '', wUz: l.writing?.promptUz || '', wMin: l.writing?.minWords || 50,
    sPrompt: l.speaking?.prompt || '', sUz: l.speaking?.promptUz || '', sQs: (l.speaking?.questions || []).join('\n'), sourceNote: l.sourceNote || '',
  };
}

function LessonEditor({ initial, id, onClose, onSaved }) {
  const [f, setF] = useState(initial || EMPTY);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    setErr('');
    const body = {
      level: f.level, title: f.title, topic: f.topic, cefr: f.cefr, grammar: f.grammar, grammarNote: f.grammarNote, grammarExamples: [],
      vocabulary: parseVocab(f.vocab),
      reading: { title: f.rTitle, text: f.rText, questions: parseQs(f.rQs) },
      listening: { title: 'Listening', script: f.lScript, questions: parseQs(f.lQs), voice: 'en-GB' },
      writing: { prompt: f.wPrompt, promptUz: f.wUz, minWords: Number(f.wMin) || 30, tips: [] },
      speaking: { prompt: f.sPrompt, promptUz: f.sUz, questions: f.sQs.split('\n').filter(Boolean), seconds: 90 },
      sources: [], extra: [], sourceNote: f.sourceNote,
    };
    if (!body.reading.questions.length || !body.listening.questions.length) return setErr(_t("Reading va Listening uchun kamida 1 ta savol kiriting (format: Savol | variant | *to'g'ri | variant)"));
    try {
      await api(id ? `/lessons/${id}` : '/lessons', { method: id ? 'PUT' : 'POST', body });
      onSaved();
    } catch (e2) { setErr(e2.message); }
  };
  const ta = (k, rows = 3, ph = '') => <textarea className="input font-mono text-[13px]" rows={rows} value={f[k]} onChange={set(k)} placeholder={ph} />;
  return (
    <Modal open onClose={onClose} title={id ? _t("Darsni tahrirlash") : _t("Yangi dars yaratish")} wide>
      <form onSubmit={save} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={_t("Daraja")}><select className="input" value={f.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
          <div className="sm:col-span-2"><Field label={_t("Dars nomi")}><input className="input" required value={f.title} onChange={set('title')} /></Field></div>
          <Field label={_t("Mavzu")}><input className="input" value={f.topic} onChange={set('topic')} /></Field>
          <Field label="CEFR"><input className="input" value={f.cefr} onChange={set('cefr')} placeholder="A2" /></Field>
          <Field label={_t("Grammatika")}><input className="input" value={f.grammar} onChange={set('grammar')} /></Field>
        </div>
        <Field label={_t("Grammatika tushuntirishi (o'zbekcha)")}>{ta('grammarNote', 3)}</Field>
        <Field label={_t("Lug'at")} hint={_t("Har qatorda: word - tarjima - example sentence")}>{ta('vocab', 4, 'travel - sayohat qilmoq - I love to travel.')}</Field>
        <div className="rounded-xl border border-slate-100 p-4">
          <div className="mb-3 font-bold">📖 Reading</div>
          <div className="space-y-3">
            <input className="input" placeholder={_t("Matn sarlavhasi")} value={f.rTitle} onChange={set('rTitle')} />
            {ta('rText', 6, _t("Matn..."))}
            <Field label={_t("Savollar")} hint={_t("Har qatorda: Savol | variant | *to'g'ri variant | variant")}>{ta('rQs', 4, 'Where does she live? | London | *Paris | Rome')}</Field>
          </div>
        </div>
        <div className="rounded-xl border border-slate-100 p-4">
          <div className="mb-3 font-bold">🎧 Listening <span className="text-xs font-normal text-slate-500">{_t("(matn brauzerda ovozli o'qiladi)")}</span></div>
          <div className="space-y-3">{ta('lScript', 5, 'A: Hello! B: Hi...')}{ta('lQs', 3, _t("Savol | *javob | variant"))}</div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-100 p-4">
            <div className="font-bold">✍️ Writing</div>
            <input className="input" placeholder={_t("Topshiriq (inglizcha)")} value={f.wPrompt} onChange={set('wPrompt')} required />
            <input className="input" placeholder={_t("Izoh (o'zbekcha)")} value={f.wUz} onChange={set('wUz')} />
            <input className="input" type="number" placeholder={_t("Min. so'z")} value={f.wMin} onChange={set('wMin')} />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-100 p-4">
            <div className="font-bold">🎤 Speaking</div>
            <input className="input" placeholder={_t("Topshiriq (inglizcha)")} value={f.sPrompt} onChange={set('sPrompt')} required />
            <input className="input" placeholder={_t("Izoh (o'zbekcha)")} value={f.sUz} onChange={set('sUz')} />
            {ta('sQs', 2, _t("Har qatorda bitta savol"))}
          </div>
        </div>
        <Field label={_t("Manba (majburiy)")} hint={_t("Material qayerdan olingan yoki nimaga asoslangan: kitob, sayt, o'z muallifligingiz")}>
          <input className="input" required value={f.sourceNote} onChange={set('sourceNote')} placeholder={_t("Masalan: o'qituvchi tomonidan yozilgan; grammatika — English Grammar Profile A2")} />
        </Field>
        {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
        <button className="btn-primary w-full py-3">{_t("Saqlash")}</button>
      </form>
    </Modal>
  );
}

export default function Lessons() {
  const { user } = useAuth();
  const [level, setLevel] = useState('beginner');
  const { data, loading, reload } = useApi(`/lessons?level=${level}`);
  const [editor, setEditor] = useState(null);
  const lvl = levelOf(level);

  const edit = async (id) => setEditor({ id, initial: toForm(await api(`/lessons/${id}`)) });

  return (
    <div>
      <PageHeader icon={GraduationCap} title={_t("Darslar dasturi")} subtitle={_t("Har bir daraja — 36 ta dars, 3 oy. O'quvchiga guruh jadvali bo'yicha (haftada 3 marta) ochiladi.")} actions={user.role === 'teacher' ? <Link to="/assignments/new" className="btn-primary"><Plus className="h-4 w-4" />{_t(" Guruhimga vazifa")}</Link> : <button className="btn-primary" onClick={() => setEditor({})}><Plus className="h-4 w-4" />{_t(" Dars qo'shish")}</button>} />
      <div className="mb-5 flex flex-wrap gap-2">
        {LEVELS.map((l) => <button key={l.id} onClick={() => setLevel(l.id)} className={`rounded-xl px-4 py-2 text-sm font-bold transition ${level === l.id ? `bg-gradient-to-r ${l.color} text-white shadow` : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>{l.name}</button>)}
      </div>
      <div className="card mb-5 flex items-center gap-3 p-4 text-sm text-slate-600">
        <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
        <span><b>{lvl.name} ({lvl.cefr}):</b>{_t(" {0} Dastur CEFR va English Profile asosida. Har darsning “Manbalar” bo'limida manbalar ko'rsatilgan.", lvl.desc)}</span>
      </div>
      {loading ? <PageLoader /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((l) => (
            <div key={l.id} className="card flex items-start gap-4 p-5">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${lvl.color} font-extrabold text-white`}>{l.order_no}</div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{l.title}</span>{l.is_custom ? <Badge color="amber">{_t("O'qituvchi darsi")}</Badge> : null}</div>
                <div className="text-sm text-slate-500">{l.topic}</div>
                <div className="mt-1 text-xs font-medium text-slate-600">📐 {l.grammar}</div>
                <div className="mt-3 flex gap-2">
                  <Link to={`/lesson/${l.id}`} className="btn-outline py-1.5 text-xs"><Eye className="h-3.5 w-3.5" />{_t(" Ko'rish")}</Link>
                  {l.is_custom && (user.role !== 'teacher' || l.created_by === user.id) ? (
                    <>
                      <button className="btn-outline py-1.5 text-xs" onClick={() => edit(l.id)}><Pencil className="h-3.5 w-3.5" />{_t(" Tahrirlash")}</button>
                      <button className="btn-danger py-1.5 text-xs" onClick={async () => { if (confirm(_t("Dars o'chirilsinmi?"))) { await api(`/lessons/${l.id}`, { method: 'DELETE' }); reload(); } }}><Trash2 className="h-3.5 w-3.5" /></button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {editor && <LessonEditor id={editor.id} initial={editor.initial || { ...EMPTY, level }} onClose={() => setEditor(null)} onSaved={() => { setEditor(null); reload(); }} />}
    </div>
  );
}
