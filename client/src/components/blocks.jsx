import { _t } from '../lib/i18n.js';
// Vazifa shablonlari: muharrir (o'qituvchi), bajarish (o'quvchi) va natija ko'rinishi.
import { useEffect, useRef, useState } from 'react';
import {
  ListChecks, ToggleLeft, TextCursorInput, Shuffle, BookOpen, Headphones, Languages, PenLine, Mic,
  Plus, Trash2, Volume2, Square, RotateCcw, CheckCircle2, XCircle, Clock,
} from 'lucide-react';
import { speak, stopSpeaking, countWords } from '../lib/hooks.js';
import { fileUrl } from '../lib/api.js';

const uid = () => Math.random().toString(36).slice(2, 10);
const emptyQ = () => ({ q: '', options: ['', '', '', ''], answer: 0 });

export const BLOCKS = {
  mcq: { name: _t("Test (variantli)"), icon: ListChecks, color: 'from-indigo-500 to-violet-500', desc: _t("Savol va 2–6 ta variant, bitta to'g'ri javob"), auto: true, make: () => ({ questions: [emptyQ(), emptyQ(), emptyQ()] }) },
  truefalse: { name: _t("To'g'ri / Noto'g'ri"), icon: ToggleLeft, color: 'from-sky-500 to-cyan-500', desc: _t("Gaplar — o'quvchi to'g'ri yoki noto'g'ri ekanini belgilaydi"), auto: true, make: () => ({ items: [{ s: '', answer: true }, { s: '', answer: false }, { s: '', answer: true }] }) },
  gapfill: { name: _t("Bo'sh joyni to'ldirish"), icon: TextCursorInput, color: 'from-emerald-500 to-teal-500', desc: _t("Matndagi [javob] joylari bo'sh qoladi"), auto: true, make: () => ({ text: 'She [goes] to school every day.\nThey [are playing|\'re playing] football now.' }) },
  matching: { name: _t("Moslashtirish"), icon: Shuffle, color: 'from-amber-500 to-orange-500', desc: _t("Chap va o'ng ustundagi juftliklarni moslash"), auto: true, make: () => ({ pairs: [{ left: '', right: '' }, { left: '', right: '' }, { left: '', right: '' }] }) },
  reading: { name: _t("Reading (matn + savollar)"), icon: BookOpen, color: 'from-blue-500 to-indigo-500', desc: _t("O'qish matni va unga oid test savollari"), auto: true, make: () => ({ text: '', questions: [emptyQ(), emptyQ()] }) },
  listening: { name: _t("Listening (tinglash)"), icon: Headphones, color: 'from-fuchsia-500 to-pink-500', desc: _t("Matn ovozda o'qib beriladi yoki audio havola"), auto: true, make: () => ({ script: '', voice: 'en-GB', audioUrl: '', questions: [emptyQ(), emptyQ()] }) },
  vocab: { name: _t("Lug'at (tarjima)"), icon: Languages, color: 'from-lime-500 to-green-500', desc: _t("So'z — o'quvchi tarjimasini yozadi"), auto: true, make: () => ({ items: [{ word: '', answer: '' }, { word: '', answer: '' }, { word: '', answer: '' }] }) },
  writing: { name: _t("Writing (insho)"), icon: PenLine, color: 'from-violet-500 to-purple-500', desc: _t("Matn yozish — o'qituvchi baholaydi"), auto: false, make: () => ({ prompt: '', promptUz: '', minWords: 60 }) },
  speaking: { name: _t("Speaking (ovozli javob)"), icon: Mic, color: 'from-rose-500 to-pink-500', desc: _t("Ovoz yozib yuborish — o'qituvchi baholaydi"), auto: false, make: () => ({ prompt: '', promptUz: '', seconds: 60 }) },
};

export const newBlock = (type) => ({ id: uid(), type, title: '', instructions: '', ...BLOCKS[type].make() });

// Tayyor shablonlar (vazifa yaratishda tanlanadi)
export const PRESETS = [
  { id: 'quiz', name: _t("Kunlik test"), emoji: '✅', desc: _t("5 ta variantli savol — tez tekshiruv"), blocks: () => [{ ...newBlock('mcq'), title: _t("Test"), questions: [emptyQ(), emptyQ(), emptyQ(), emptyQ(), emptyQ()] }] },
  { id: 'grammar', name: _t("Grammatika mashqi"), emoji: '🧩', desc: _t("Bo'sh joy to'ldirish + to'g'ri/noto'g'ri"), blocks: () => [{ ...newBlock('gapfill'), title: _t("Bo'sh joylarni to'ldiring") }, { ...newBlock('truefalse'), title: _t("Gaplar to'g'rimi?") }] },
  { id: 'reading', name: _t("Reading vazifasi"), emoji: '📖', desc: _t("Matn va tushunish savollari"), blocks: () => [{ ...newBlock('reading'), title: 'Reading' }] },
  { id: 'listening', name: _t("Listening vazifasi"), emoji: '🎧', desc: _t("Tinglab, savollarga javob berish"), blocks: () => [{ ...newBlock('listening'), title: 'Listening' }] },
  { id: 'vocab', name: _t("So'z yodlash"), emoji: '🔤', desc: _t("Tarjima + moslashtirish"), blocks: () => [{ ...newBlock('vocab'), title: _t("So'zlarni tarjima qiling") }, { ...newBlock('matching'), title: _t("So'z va ma'nosini moslang") }] },
  { id: 'writing', name: _t("Insho (Writing)"), emoji: '✍️', desc: _t("Mavzu bo'yicha matn yozish"), blocks: () => [{ ...newBlock('writing'), title: 'Writing' }] },
  { id: 'speaking', name: 'Speaking', emoji: '🎤', desc: _t("Savollarga ovozli javob"), blocks: () => [{ ...newBlock('speaking'), title: 'Speaking' }] },
  { id: 'ielts', name: 'IELTS mock', emoji: '🎓', desc: 'Reading, Listening, Writing, Speaking', blocks: () => [
    { ...newBlock('reading'), title: 'Reading' },
    { ...newBlock('listening'), title: 'Listening' },
    { ...newBlock('writing'), title: 'Writing Task 2', minWords: 250 },
    { ...newBlock('speaking'), title: 'Speaking Part 2', seconds: 120 },
  ] },
  { id: 'blank', name: _t("Bo'sh vazifa"), emoji: '➕', desc: _t("Topshiriqlarni o'zingiz qo'shasiz"), blocks: () => [] },
];

const gapsOf = (text) => [...String(text || '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);

// ======================= MUHARRIR =======================
function Row({ children, onRemove }) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">{children}</div>
      {onRemove && <button type="button" onClick={onRemove} className="mt-1.5 rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>}
    </div>
  );
}
const AddBtn = ({ onClick, children }) => <button type="button" onClick={onClick} className="btn-ghost px-2 py-1.5 text-sm text-brand-600"><Plus className="h-4 w-4" /> {children}</button>;

function QuestionsEditor({ questions, onChange }) {
  const set = (i, q) => onChange(questions.map((x, j) => (j === i ? q : x)));
  return (
    <div className="space-y-3">
      {questions.map((q, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3">
          <Row onRemove={questions.length > 1 ? () => onChange(questions.filter((_, j) => j !== i)) : null}>
            <input className="input font-semibold" placeholder={_t("{0}-savol", i + 1)} value={q.q} onChange={(e) => set(i, { ...q, q: e.target.value })} />
          </Row>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {q.options.map((o, k) => (
              <div key={k} className={`flex items-center gap-2 rounded-xl border bg-white px-2 ${q.answer === k ? 'border-emerald-400 ring-2 ring-emerald-100' : 'border-slate-200'}`}>
                <button type="button" title={_t("To'g'ri javob")} onClick={() => set(i, { ...q, answer: k })} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold ${q.answer === k ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-slate-400'}`}>{'ABCDEF'[k]}</button>
                <input className="w-full bg-transparent py-2 text-sm outline-none" placeholder={_t("Variant {0}", 'ABCDEF'[k])} value={o} onChange={(e) => set(i, { ...q, options: q.options.map((x, m) => (m === k ? e.target.value : x)) })} />
                {q.options.length > 2 && <button type="button" onClick={() => set(i, { ...q, options: q.options.filter((_, m) => m !== k), answer: q.answer === k ? 0 : q.answer > k ? q.answer - 1 : q.answer })} className="text-slate-300 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>}
              </div>
            ))}
          </div>
          <div className="mt-1 flex items-center justify-between">
            {q.options.length < 6 ? <AddBtn onClick={() => set(i, { ...q, options: [...q.options, ''] })}>{_t("variant")}</AddBtn> : <span />}
            <span className="text-xs text-slate-400">{_t("To'g'ri javob: harfni bosing")}</span>
          </div>
        </div>
      ))}
      <AddBtn onClick={() => onChange([...questions, emptyQ()])}>{_t("Savol qo'shish")}</AddBtn>
    </div>
  );
}

export function BlockEditor({ block: b, onChange }) {
  const set = (patch) => onChange({ ...b, ...patch });
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className="label">{_t("Topshiriq nomi")}</span><input className="input" value={b.title} onChange={(e) => set({ title: e.target.value })} placeholder={BLOCKS[b.type].name} /></label>
        <label><span className="label">{_t("Ko'rsatma (ixtiyoriy)")}</span><input className="input" value={b.instructions} onChange={(e) => set({ instructions: e.target.value })} placeholder={_t("masalan: Matnni o'qing va javob bering")} /></label>
      </div>

      {b.type === 'reading' && <label className="block"><span className="label">{_t("O'qish matni")}</span><textarea className="input min-h-40 leading-relaxed" value={b.text} onChange={(e) => set({ text: e.target.value })} placeholder={_t("Inglizcha matnni shu yerga yozing yoki joylang...")} /></label>}
      {b.type === 'listening' && (
        <div className="space-y-3">
          <label className="block"><span className="label">{_t("Tinglash matni (ovozda o'qib beriladi)")}</span><textarea className="input min-h-32" value={b.script} onChange={(e) => set({ script: e.target.value })} placeholder={_t("O'quvchi bu matnni ko'rmaydi, faqat eshitadi")} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className="label">{_t("Talaffuz")}</span><select className="input" value={b.voice || 'en-GB'} onChange={(e) => set({ voice: e.target.value })}><option value="en-GB">{_t("Britaniya (en-GB)")}</option><option value="en-US">{_t("Amerika (en-US)")}</option></select></label>
            <label><span className="label">{_t("Yoki audio havola (mp3, ixtiyoriy)")}</span><input className="input" value={b.audioUrl || ''} onChange={(e) => set({ audioUrl: e.target.value })} placeholder="https://..." /></label>
          </div>
          {b.script && <button type="button" className="btn-outline py-1.5 text-sm" onClick={() => speak(b.script, { lang: b.voice })}><Volume2 className="h-4 w-4" />{_t(" Tinglab ko'rish")}</button>}
        </div>
      )}
      {['mcq', 'reading', 'listening'].includes(b.type) && <QuestionsEditor questions={b.questions} onChange={(questions) => set({ questions })} />}

      {b.type === 'truefalse' && (
        <div className="space-y-2">
          {b.items.map((x, i) => (
            <Row key={i} onRemove={b.items.length > 1 ? () => set({ items: b.items.filter((_, j) => j !== i) }) : null}>
              <div className="flex gap-2">
                <input className="input" placeholder={_t("{0}-gap", i + 1)} value={x.s} onChange={(e) => set({ items: b.items.map((y, j) => (j === i ? { ...y, s: e.target.value } : y)) })} />
                <div className="flex shrink-0 overflow-hidden rounded-xl border border-slate-200">
                  {[true, false].map((v) => (
                    <button type="button" key={String(v)} onClick={() => set({ items: b.items.map((y, j) => (j === i ? { ...y, answer: v } : y)) })} className={`px-3 text-sm font-semibold ${x.answer === v ? (v ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') : 'bg-white text-slate-500'}`}>{v ? 'True' : 'False'}</button>
                  ))}
                </div>
              </div>
            </Row>
          ))}
          <AddBtn onClick={() => set({ items: [...b.items, { s: '', answer: true }] })}>{_t("Gap qo'shish")}</AddBtn>
        </div>
      )}

      {b.type === 'gapfill' && (
        <div className="space-y-2">
          <textarea className="input min-h-32 font-mono text-sm leading-relaxed" value={b.text} onChange={(e) => set({ text: e.target.value })} />
          <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">{_t("To'g'ri javobni kvadrat qavsga yozing: ")}<code className="rounded bg-white px-1">She [goes] home.</code>{_t(" Bir nechta to'g'ri javob bo'lsa ")}<code className="rounded bg-white px-1">[is not|isn't]</code>{_t(". Katta-kichik harf farqlanmaydi.")}<div className="mt-1 font-semibold">{_t("Bo'sh joylar: {0} ta", gapsOf(b.text).length)}</div>
          </div>
        </div>
      )}

      {b.type === 'matching' && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold uppercase text-slate-400"><span>{_t("Chap ustun")}</span><span>{_t("Unga mos (o'ng ustun)")}</span></div>
          {b.pairs.map((p, i) => (
            <Row key={i} onRemove={b.pairs.length > 2 ? () => set({ pairs: b.pairs.filter((_, j) => j !== i) }) : null}>
              <div className="grid grid-cols-2 gap-2">
                <input className="input" value={p.left} placeholder={_t("masalan: happy")} onChange={(e) => set({ pairs: b.pairs.map((y, j) => (j === i ? { ...y, left: e.target.value } : y)) })} />
                <input className="input" value={p.right} placeholder={_t("masalan: xursand")} onChange={(e) => set({ pairs: b.pairs.map((y, j) => (j === i ? { ...y, right: e.target.value } : y)) })} />
              </div>
            </Row>
          ))}
          <AddBtn onClick={() => set({ pairs: [...b.pairs, { left: '', right: '' }] })}>{_t("Juftlik qo'shish")}</AddBtn>
          <div className="text-xs text-slate-400">{_t("O'quvchiga o'ng ustun aralashtirib ko'rsatiladi.")}</div>
        </div>
      )}

      {b.type === 'vocab' && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold uppercase text-slate-400"><span>{_t("So'z (inglizcha)")}</span><span>{_t("To'g'ri tarjima")}</span></div>
          {b.items.map((x, i) => (
            <Row key={i} onRemove={b.items.length > 1 ? () => set({ items: b.items.filter((_, j) => j !== i) }) : null}>
              <div className="grid grid-cols-2 gap-2">
                <input className="input" value={x.word} placeholder="journey" onChange={(e) => set({ items: b.items.map((y, j) => (j === i ? { ...y, word: e.target.value } : y)) })} />
                <input className="input" value={x.answer} placeholder="sayohat|safar" onChange={(e) => set({ items: b.items.map((y, j) => (j === i ? { ...y, answer: e.target.value } : y)) })} />
              </div>
            </Row>
          ))}
          <AddBtn onClick={() => set({ items: [...b.items, { word: '', answer: '' }] })}>{_t("So'z qo'shish")}</AddBtn>
          <div className="text-xs text-slate-400">{_t("Bir nechta to'g'ri tarjima: ")}<code>sayohat|safar</code></div>
        </div>
      )}

      {(b.type === 'writing' || b.type === 'speaking') && (
        <div className="space-y-3">
          <label className="block"><span className="label">{_t("Topshiriq (inglizcha)")}</span><textarea className="input min-h-24" value={b.prompt} onChange={(e) => set({ prompt: e.target.value })} placeholder={b.type === 'writing' ? 'Write about your last holiday. Where did you go?...' : 'Talk about your favourite place in your city...'} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label><span className="label">{_t("O'zbekcha izoh (ixtiyoriy)")}</span><input className="input" value={b.promptUz || ''} onChange={(e) => set({ promptUz: e.target.value })} /></label>
            {b.type === 'writing'
              ? <label><span className="label">{_t("Kamida so'z")}</span><input className="input" type="number" min="1" value={b.minWords} onChange={(e) => set({ minWords: Number(e.target.value) })} /></label>
              : <label><span className="label">{_t("Tavsiya etilgan davomiylik (soniya)")}</span><input className="input" type="number" min="10" value={b.seconds} onChange={(e) => set({ seconds: Number(e.target.value) })} /></label>}
          </div>
          <div className="rounded-xl bg-violet-50 p-3 text-xs text-violet-900">{_t("Bu topshiriqni siz 10 ballik shkalada baholaysiz.")}</div>
        </div>
      )}
    </div>
  );
}

// ======================= BAJARISH / NATIJA =======================
const mark = (ok) => (ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="h-4 w-4 shrink-0 text-rose-600" />);

function Choice({ label, text, state, onClick, disabled }) {
  const cls = {
    idle: 'border-slate-200 bg-white hover:border-brand-300',
    picked: 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20',
    right: 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-900',
    wrong: 'border-rose-400 bg-rose-50 font-semibold text-rose-900',
    muted: 'border-slate-200 bg-white text-slate-500',
  }[state];
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${cls}`}>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold">{label}</span>
      <span className="flex-1">{text}</span>
    </button>
  );
}

function Recorder({ value, onChange, seconds }) {
  const [rec, setRec] = useState(false);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState('');
  const mr = useRef(); const timer = useRef(); const recog = useRef(); const tr = useRef('');
  const start = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const m = new MediaRecorder(stream);
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => { onChange({ blob: new Blob(chunks, { type: m.mimeType || 'audio/webm' }), transcript: tr.current, seconds: secsRef.current }); stream.getTracks().forEach((t) => t.stop()); };
      m.start(); mr.current = m; tr.current = '';
      setSecs(0); secsRef.current = 0;
      timer.current = setInterval(() => { secsRef.current += 1; setSecs(secsRef.current); }, 1000);
      setRec(true);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const r = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
        r.onresult = (e) => { tr.current = [...e.results].map((x) => x[0].transcript).join(' '); };
        try { r.start(); recog.current = r; } catch { /* */ }
      }
    } catch { setErr(_t("Mikrofonga ruxsat berilmadi")); }
  };
  const secsRef = useRef(0);
  const stop = () => { mr.current?.stop(); recog.current?.stop(); clearInterval(timer.current); setRec(false); };
  useEffect(() => () => { clearInterval(timer.current); recog.current?.stop(); }, []);
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center">
      <button type="button" onClick={rec ? stop : start} className={`flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg ${rec ? 'animate-pulse bg-rose-600' : 'bg-gradient-to-br from-rose-500 to-pink-600'}`}>
        {rec ? <Square className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
      </button>
      <div className="text-xl font-extrabold tabular-nums">{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')} <span className="text-sm font-medium text-slate-400">/ ~{seconds}s</span></div>
      {value?.blob && !rec && (
        <div className="flex w-full flex-col items-center gap-2">
          <audio controls src={URL.createObjectURL(value.blob)} className="w-full max-w-md" />
          <button type="button" className="btn-ghost py-1 text-sm" onClick={start}><RotateCcw className="h-4 w-4" />{_t(" Qayta yozish")}</button>
        </div>
      )}
      {!value?.blob && !rec && <div className="text-sm text-slate-500">{_t("Yozishni boshlash uchun bosing")}</div>}
      {err && <div className="text-sm text-rose-600">{err}</div>}
    </div>
  );
}

/**
 * block — o'quvchiga ko'rinadigan blok (javobsiz) yoki to'liq blok
 * value/onChange — o'quvchi javobi
 * result — {correct[], score, max, pending, feedback}; keyBlock — to'g'ri javoblar bilan to'liq blok
 */
export function BlockPlayer({ block: b, value, onChange, result, keyBlock, readOnly }) {
  const done = !!result;
  const set = (i, v) => { const a = Array.isArray(value) ? [...value] : []; a[i] = v; onChange?.(a); };
  const arr = Array.isArray(value) ? value : [];
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stopSpeaking?.(), []);

  if (['mcq', 'reading', 'listening'].includes(b.type)) {
    return (
      <div className="space-y-4">
        {b.type === 'reading' && b.text && <div className="whitespace-pre-line rounded-2xl bg-slate-50 p-5 leading-relaxed text-slate-800">{b.text}</div>}
        {b.type === 'listening' && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-fuchsia-50 p-4">
            {b.audioUrl || b.audio ? <audio controls src={b.audioUrl || b.audio} className="w-full" /> : (
              <button type="button" className="btn-primary" onClick={() => { if (playing) { stopSpeaking(); setPlaying(false); } else { setPlaying(true); speak(b.script, { lang: b.voice, onend: () => setPlaying(false) }); } }}>
                {playing ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />} {playing ? _t("To'xtatish") : _t("Tinglash")}
              </button>
            )}
            <span className="text-sm text-fuchsia-900">{_t("Diqqat bilan tinglang, keyin savollarga javob bering.")}</span>
            {readOnly && keyBlock?.script && <details className="w-full text-sm text-slate-600"><summary className="cursor-pointer font-semibold">{_t("Matnni ko'rish")}</summary><p className="mt-2 whitespace-pre-line">{keyBlock.script}</p></details>}
          </div>
        )}
        {b.questions.map((q, i) => (
          <div key={i}>
            <div className="mb-2 flex items-start gap-2 font-semibold">{done && result.correct && mark(result.correct[i])}<span>{i + 1}. {q.q}</span></div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, k) => {
                const picked = arr[i] === k;
                const right = keyBlock && keyBlock.questions[i].answer === k;
                const state = done ? (right ? 'right' : picked ? 'wrong' : picked ? 'picked' : 'muted') : picked ? 'picked' : 'idle';
                const st = done && !keyBlock ? (picked ? (result.correct?.[i] ? 'right' : 'wrong') : 'muted') : state;
                return <Choice key={k} label={'ABCDEF'[k]} text={o} state={st} disabled={done || readOnly} onClick={() => set(i, k)} />;
              })}
            </div>
            {done && keyBlock?.questions[i]?.explain && <div className="mt-1 text-sm text-slate-500">💡 {keyBlock.questions[i].explain}</div>}
          </div>
        ))}
      </div>
    );
  }

  if (b.type === 'truefalse') {
    return (
      <div className="space-y-2">
        {b.items.map((x, i) => (
          <div key={i} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-start gap-2 text-sm font-medium">{done && result.correct && mark(result.correct[i])}<span>{i + 1}. {x.s}</span></div>
            <div className="flex gap-2">
              {[true, false].map((v) => {
                const picked = arr[i] === v;
                const right = keyBlock && keyBlock.items[i].answer === v;
                const st = done ? (right ? 'right' : picked ? (keyBlock ? 'wrong' : result.correct?.[i] ? 'right' : 'wrong') : 'muted') : picked ? 'picked' : 'idle';
                return <div key={String(v)} className="w-28"><Choice label={v ? 'T' : 'F'} text={v ? 'True' : 'False'} state={st} disabled={done || readOnly} onClick={() => set(i, v)} /></div>;
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (b.type === 'gapfill') {
    let gi = -1;
    const keys = keyBlock ? gapsOf(keyBlock.text) : [];
    return (
      <div className="whitespace-pre-line rounded-2xl bg-slate-50 p-5 leading-[2.6] text-slate-800">
        {b.parts.map((p, i) => {
          if (!p.gap) return <span key={i}>{p.t}</span>;
          gi += 1;
          const k = gi;
          const ok = result?.correct?.[k];
          return (
            <span key={i} className="inline-flex items-center gap-1 align-middle">
              <input
                disabled={done || readOnly}
                value={arr[k] || ''}
                onChange={(e) => set(k, e.target.value)}
                className={`mx-1 w-32 rounded-lg border-b-2 bg-white px-2 py-1 text-center text-sm font-semibold outline-none ${done ? (ok ? 'border-emerald-500 text-emerald-700' : 'border-rose-500 text-rose-700') : 'border-brand-300 focus:border-brand-600'}`}
              />
              {done && !ok && keys[k] && <span className="rounded bg-emerald-100 px-1.5 text-xs font-bold text-emerald-800">{keys[k].split('|')[0]}</span>}
            </span>
          );
        })}
      </div>
    );
  }

  if (b.type === 'matching') {
    return (
      <div className="space-y-2">
        {b.lefts.map((l, i) => (
          <div key={i} className="grid items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 font-semibold">{done && result.correct && mark(result.correct[i])}{l}</div>
            <div className="flex items-center gap-2">
              <select disabled={done || readOnly} className="input" value={arr[i] || ''} onChange={(e) => set(i, e.target.value)}>
                <option value="">{_t("— tanlang —")}</option>
                {b.rights.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {done && keyBlock && !result.correct?.[i] && <span className="shrink-0 rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">{keyBlock.pairs[i].right}</span>}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (b.type === 'vocab') {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {b.items.map((x, i) => (
          <div key={i} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 pl-3">
            {done && result.correct && mark(result.correct[i])}
            <button type="button" onClick={() => speak(x.word)} className="text-brand-500"><Volume2 className="h-4 w-4" /></button>
            <span className="w-28 shrink-0 font-semibold">{x.word}</span>
            <input disabled={done || readOnly} className="input py-2" placeholder="tarjimasi" value={arr[i] || ''} onChange={(e) => set(i, e.target.value)} />
            {done && keyBlock && !result.correct?.[i] && <span className="shrink-0 rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">{keyBlock.items[i].answer.split('|')[0]}</span>}
          </div>
        ))}
      </div>
    );
  }

  const prompt = (
    <div className="rounded-2xl bg-violet-50 p-4">
      <div className="whitespace-pre-line font-semibold">{b.prompt}</div>
      {b.promptUz && <div className="mt-1 text-sm text-slate-600">🇺🇿 {b.promptUz}</div>}
    </div>
  );
  const fb = result && (result.pending
    ? <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><Clock className="h-4 w-4" />{_t(" O'qituvchi tekshiradi")}</div>
    : <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><b>{_t("Baho: {0}/10", result.score)}</b>{result.feedback && <div className="mt-1 whitespace-pre-line">{result.feedback}</div>}</div>);

  if (b.type === 'writing') {
    const text = typeof value === 'string' ? value : value?.text || '';
    const words = countWords(text);
    return (
      <div className="space-y-3">
        {prompt}
        <textarea disabled={done || readOnly} className="input min-h-48 leading-relaxed" value={text} onChange={(e) => onChange?.({ text: e.target.value })} placeholder={_t("Javobingizni inglizcha yozing...")} />
        <div className={`text-sm ${words >= (b.minWords || 0) ? 'text-emerald-600' : 'text-slate-400'}`}>{_t("{0} / {1} so'z", words, b.minWords)}</div>
        {fb}
      </div>
    );
  }

  if (b.type === 'speaking') {
    return (
      <div className="space-y-3">
        {prompt}
        {done || readOnly
          ? (value?.audio ? <audio controls src={fileUrl(value.audio)} className="w-full" /> : <div className="text-sm text-slate-400">{_t("Ovoz yuborilmagan")}</div>)
          : <Recorder value={value} onChange={onChange} seconds={b.seconds} />}
        {(done || readOnly) && value?.transcript && <div className="rounded-xl bg-slate-50 p-3 text-sm italic text-slate-600">«{value.transcript}»</div>}
        {fb}
      </div>
    );
  }
  return null;
}

// To'liq blokni BlockPlayer ko'rinishiga o'tkazish (o'qituvchi ko'rishi uchun)
export function toPlayable(b) {
  if (b.type === 'gapfill') return { ...b, parts: String(b.text).split(/\[([^\]]+)\]/g).map((t, i) => (i % 2 ? { gap: true } : { t })) };
  if (b.type === 'matching') return { ...b, lefts: b.pairs.map((p) => p.left), rights: [...b.pairs.map((p) => p.right)].sort() };
  if (b.type === 'listening') return { ...b, script: b.script };
  return b;
}
export const blockMax = (b) =>
  ['writing', 'speaking'].includes(b.type) ? 10
    : ['mcq', 'reading', 'listening'].includes(b.type) ? b.questions.length
      : b.type === 'gapfill' ? gapsOf(b.text).length
        : b.type === 'matching' ? b.pairs.length : (b.items || []).length;
