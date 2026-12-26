import { _t, _s } from '../../lib/i18n.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen, Headphones, PenLine, Mic, Lightbulb, Volume2, Square, Play, Pause, CheckCircle2, XCircle, ArrowLeft, Send,
  Eye, ExternalLink, ShieldCheck, Languages, RotateCcw, Loader2, BookmarkPlus, ArrowRight,
} from 'lucide-react';
import { api, fileUrl } from '../../lib/api.js';
import { useApi, speak, stopSpeaking, countWords } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { PageLoader, Toast, ProgressRing } from '../../components/ui.jsx';
import { levelOf } from '../../lib/levels.js';
import AudioPlayer from '../../components/AudioPlayer.jsx';

function Feedback({ p }) {
  if (!p) return null;
  if (p.status === 'pending') return <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">{_t("⏳ Javobingiz o'qituvchiga yuborildi. Baholangandan keyin shu yerda ko'rasiz.")}</div>;
  if (p.status === 'reviewed')
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="font-bold text-emerald-800">{_t("O'qituvchi bahosi: {0}/10", p.score)}</div>
        {p.feedback && <p className="mt-1 whitespace-pre-wrap text-sm text-emerald-900">{p.feedback}</p>}
      </div>
    );
  return null;
}

/** Matndagi so'zni bosib tarjima qilish */
function ClickableText({ text }) {
  const [sel, setSel] = useState(null);
  const [tr, setTr] = useState(null);
  const [saved, setSaved] = useState(false);
  const pick = async (w) => {
    const word = w.replace(/[^A-Za-z'-]/g, '');
    if (!word) return;
    setSel(word);
    setTr(null);
    setSaved(false);
    try {
      const r = await api('/tools/translate', { method: 'POST', body: { q: word, from: 'en', to: 'uz' } });
      setTr(r.text);
    } catch {
      setTr('—');
    }
  };
  const paragraphs = text.split(/\n\s*\n/);
  return (
    <div>
      <div className="prose-lesson text-[17px] text-slate-800">
        {paragraphs.map((para, pi) => (
          <p key={pi}>
            {para.split(/(\s+)/).map((t, i) =>
              /\s+/.test(t) ? t : (
                <span key={i} onClick={() => pick(t)} className={`cursor-pointer rounded px-0.5 transition hover:bg-brand-100 ${sel && t.replace(/[^A-Za-z'-]/g, '') === sel ? 'bg-brand-100' : ''}`}>{t}</span>
              ),
            )}
          </p>
        ))}
      </div>
      {sel && (
        <div className="sticky bottom-3 mt-3 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-white shadow-xl">
          <Languages className="h-4 w-4 shrink-0 text-brand-200" />
          <span className="font-bold">{sel}</span>
          <span className="text-slate-300">→</span>
          <span className="flex-1">{tr ?? <Loader2 className="h-4 w-4 animate-spin" />}</span>
          <button className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => speak(sel)} title={_t("Tinglash")}><Volume2 className="h-4 w-4" /></button>
          {tr && (
            <button className="rounded-lg p-1.5 hover:bg-white/10" title={_t("Lug'atimga saqlash")} onClick={async () => { await api('/tools/words', { method: 'POST', body: { word: sel, translation: tr } }); setSaved(true); }}>
              {saved ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <BookmarkPlus className="h-4 w-4" />}
            </button>
          )}
          <button className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => setSel(null)}><XCircle className="h-4 w-4" /></button>
        </div>
      )}
      <div className="mt-2 text-xs text-slate-400">{_t("💡 Istalgan so'zni bosing — tarjimasi chiqadi.")}</div>
    </div>
  );
}

function Quiz({ questions, onSubmit, result, preview }) {
  const [ans, setAns] = useState({});
  const [busy, setBusy] = useState(false);
  const submitted = !!result;
  const all = questions.every((_, i) => ans[i] !== undefined);
  return (
    <div className="space-y-4">
      {questions.map((q, i) => {
        const correctIdx = preview ? q.answer : result?.answers?.[i];
        const chosen = submitted ? result.given?.[i] : ans[i];
        return (
          <div key={i} className="rounded-xl border border-slate-100 p-4">
            <div className="mb-3 font-semibold"><span className="mr-2 text-brand-600">{i + 1}.</span>{q.q}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, oi) => {
                let cls = 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/40';
                if (submitted || preview) {
                  if (oi === correctIdx) cls = 'border-emerald-400 bg-emerald-50 text-emerald-800';
                  else if (oi === Number(chosen)) cls = 'border-rose-300 bg-rose-50 text-rose-700';
                  else cls = 'border-slate-100 text-slate-400';
                } else if (ans[i] === oi) cls = 'border-brand-500 bg-brand-50 text-brand-800 ring-2 ring-brand-500/20';
                return (
                  <button key={oi} disabled={submitted || preview} onClick={() => setAns({ ...ans, [i]: oi })} className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${cls}`}>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/70 text-xs font-bold">{String.fromCharCode(65 + oi)}</span>
                    {o}
                  </button>
                );
              })}
            </div>
            {(submitted || preview) && (result?.explain?.[i] || q.explain) && <div className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800">💡 {result?.explain?.[i] || q.explain}</div>}
          </div>
        );
      })}
      {!submitted && !preview && (
        <button className="btn-primary" disabled={!all || busy} onClick={async () => { setBusy(true); await onSubmit(questions.map((_, i) => ans[i])); setBusy(false); }}>
          <Send className="h-4 w-4" />{_t(" Javoblarni tekshirish")}</button>
      )}
    </div>
  );
}

const splitGap = (q) => { const i = q.indexOf('___'); return i < 0 ? [q, ''] : [q.slice(0, i), q.slice(i + 3)]; };

function VocabSection({ lesson, progress, onSubmitted, preview }) {
  const vocab = lesson.vocabulary || [];
  const practice = lesson.practice || [];
  // Har bir so'zga 5 ta variant: to'g'ri tarjima va shu darsdagi boshqa 4 ta so'z
  const options = useMemo(() => {
    const mix = (arr) => arr.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return Object.fromEntries(vocab.map((v) => [v.word, mix([v.uz, ...mix(vocab.filter((x) => x.uz !== v.uz).map((x) => x.uz)).slice(0, 4)])]));
  }, [vocab]);
  const [ans, setAns] = useState({});
  const [gaps, setGaps] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState(progress ? { score: progress.score, max: progress.max_score, given: progress.answer?.__g ? progress.answer : null } : null);
  const [quiz, setQuiz] = useState(!!progress);
  const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  const left = vocab.filter((v) => !ans[v.word]).length + practice.filter((_, i) => !gaps[i]?.trim()).length;

  const submit = async () => {
    setBusy(true); setErr('');
    try {
      const answers = { ...ans, __g: practice.map((_, i) => gaps[i] || '') };
      const r = await api(`/lessons/${lesson.id}/submit`, { method: 'POST', body: { skill: 'vocabulary', answers } });
      setRes({ score: r.score, max: r.max, first: r.first, given: answers, gapCorrect: r.gapCorrect, gapAnswers: r.gapAnswers });
      onSubmitted(r);
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-5">
        <div className="flex items-center gap-2 font-bold text-brand-700"><Lightbulb className="h-5 w-5" />{_t(" Grammatika: {0}", lesson.grammar)}</div>
        <p className="mt-2 leading-relaxed text-slate-700">{lesson.grammarNote}</p>
        {lesson.grammarExamples?.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {lesson.grammarExamples.map((e, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <button onClick={() => speak(e.split('→')[0])} className="mt-0.5 text-brand-500"><Volume2 className="h-4 w-4" /></button>
                <span className="font-medium text-slate-800">{e}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">{_t("Yangi so'zlar")}</h3>
          {!preview && <button className={quiz ? 'btn-outline py-2 text-xs' : 'btn-primary py-2 text-xs'} onClick={() => setQuiz((q) => !q)}>{quiz ? _t("Ro'yxatga qaytish") : _t("Testni boshlash: {0} ta so'z, {1} ta mashq", vocab.length, practice.length)}</button>}
        </div>
        {!quiz ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {vocab.map((v) => (
              <div key={v.word} className="card flex items-start gap-3 p-4">
                <button onClick={() => speak(v.word)} className="rounded-lg bg-brand-50 p-2 text-brand-600 hover:bg-brand-100"><Volume2 className="h-4 w-4" /></button>
                <div className="min-w-0">
                  <div className="font-bold text-slate-900">{v.word} <span className="font-medium text-slate-500">— {v.uz}</span></div>
                  <div className="mt-0.5 text-sm italic text-slate-500">"{v.example}"</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {res && <div className="rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800">{_t("✅ Natija: {0}/{1}. ", res.score, res.max)}<button className="ml-2 underline" onClick={() => { setRes(null); setAns({}); setGaps({}); }}>{_t("Qayta urinish")}</button><div className="mt-1 text-sm font-medium">{res.first ? _t("Baho birinchi urinishdan: {0}/{1}. Bu urinish mashq hisoblanadi.", res.first.score, res.first.max) : _t("Bahoga shu birinchi natija yoziladi, qayta urinish faqat mashq uchun.")}</div></div>}
            {!res && <p className="text-sm text-slate-500">{_t("So'z tarjimasini tanlang")}</p>}
            {(!res || res.given) && vocab.map((v) => {
              const ok = res && same(res.given[v.word], v.uz);
              return (
                <div key={v.word} className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center ${res ? (ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50') : 'border-slate-100'}`}>
                  <div className="font-bold sm:w-48">{v.word}</div>
                  {res ? (
                    <div className="flex-1 text-sm">{ok ? <span className="text-emerald-700">{v.uz}</span> : <><span className="text-rose-700 line-through">{res.given[v.word] || '—'}</span> <span className="ml-2 font-semibold text-emerald-700">{v.uz}</span></>}</div>
                  ) : (
                    <select aria-label={v.word} className="input flex-1" value={ans[v.word] || ''} onChange={(e) => setAns({ ...ans, [v.word]: e.target.value })}>
                      <option value="">{_t("Tarjimasini tanlang…")}</option>
                      {options[v.word].map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {practice.length > 0 && (quiz || preview) && (!res || res.given) && (
        <div>
          <h3 className="font-bold">{_t("Grammatika mashqi")}</h3>
          <p className="mb-3 text-sm text-slate-500">{_t("Bo'sh joyga mos so'zni yozing")}</p>
          <ol className="space-y-2.5">
            {practice.map((p, i) => {
              const [a, b] = splitGap(p.q);
              const right = (res?.gapAnswers?.[i] ?? p.a ?? '').split('/').join(' / ');
              const given = res?.given?.__g?.[i];
              const ok = res && (res.gapCorrect ? res.gapCorrect[i] : progress?.gapCorrect?.[i]);
              return (
                <li key={i} className={`rounded-xl border p-3 leading-loose ${res ? (ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-rose-200 bg-rose-50/50') : 'border-slate-100'}`}>
                  <span className="mr-2 font-bold text-slate-400">{i + 1}.</span>{a}
                  {preview ? <b className="rounded-md bg-emerald-100 px-2 py-0.5 text-emerald-800">{right}</b>
                    : res ? <b className={ok ? 'text-emerald-700' : 'text-rose-700 line-through'}>{given || '—'}</b>
                      : <input aria-label={`${_t("Mashq")} ${i + 1}`} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder={_t("javobingiz")} className="mx-1 w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-base font-semibold text-brand-700 outline-none placeholder:text-sm placeholder:font-normal placeholder:text-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20" value={gaps[i] || ''} onChange={(e) => setGaps({ ...gaps, [i]: e.target.value })} />}
                  {b}
                  {res && !ok && <span className="ml-2 text-sm font-semibold text-emerald-700">{_t("To'g'ri javob: {0}", right)}</span>}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {quiz && !res && !preview && (
        <div>
          {err && <div className="mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{_s(err)}</div>}
          <button className="btn-primary" disabled={busy || left > 0} onClick={submit}><Send className="h-4 w-4" />{_t(" Tekshirish")}{left > 0 && ` (${vocab.length + practice.length - left}/${vocab.length + practice.length})`}</button>
        </div>
      )}
    </div>
  );
}

const PLAN_2H = [[10, _t("Eski dars va vazifani tekshirish")], [25, _t("Grammatika")], [20, _t("So'zlar va mashq")], [20, 'Reading'], [15, 'Listening'], [15, 'Speaking'], [15, _t("Writing — boshlash, uyda tugatish")]];

function ListeningSection({ lesson, progress, onSubmit, preview }) {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(0.9);
  const [plays, setPlays] = useState(0);
  const [showScript, setShowScript] = useState(preview);
  const [broken, setBroken] = useState(false);
  const L = lesson.listening;
  useEffect(() => () => stopSpeaking(), []);
  const play = () => {
    if (playing) { stopSpeaking(); return setPlaying(false); }
    const ok = speak(L.script.replace(/\b([A-Z][a-z]*|[A-Z]):\s/g, ''), { lang: L.voice, rate, onend: () => setPlaying(false) });
    if (ok) { setPlaying(true); setPlays((p) => p + 1); }
    else alert(_t("Brauzeringiz ovozli o'qishni qo'llab-quvvatlamaydi. Chrome yoki Edge'dan foydalaning."));
  };
  return (
    <div className="space-y-5">
      {L.audio && !broken ? <AudioPlayer src={L.audio} title={L.title} onBroken={() => setBroken(true)} /> : <div className="flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white sm:flex-row">
        <button onClick={play} className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow-lg transition hover:scale-105">
          {playing ? <Pause className="h-7 w-7" /> : <Play className="ml-1 h-7 w-7" />}
        </button>
        <div className="flex-1 text-center sm:text-left">
          <div className="text-lg font-bold">{L.title}</div>
          <div className="text-sm opacity-90">{_t("Diqqat bilan tinglang, so'ng savollarga javob bering. Tinglandi: {0} marta", plays)}</div>
        </div>
        <div className="flex gap-1 rounded-xl bg-white/15 p-1">
          {[0.75, 0.9, 1.05].map((r) => (
            <button key={r} onClick={() => setRate(r)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${rate === r ? 'bg-white text-emerald-700' : 'text-white'}`}>{r === 0.75 ? _t("Sekin") : r === 0.9 ? _t("O'rtacha") : _t("Tabiiy")}</button>
          ))}
        </div>
      </div>}
      {(progress || preview) && (
        <button className="btn-ghost text-sm" onClick={() => setShowScript((s) => !s)}><Eye className="h-4 w-4" /> {showScript ? _t("Matnni yashirish") : _t("Matnni (transcript) ko'rish")}</button>
      )}
      {showScript && <div className="whitespace-pre-line rounded-xl bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-700">{L.script.replace(/\s([A-Z][a-z]*|[A-Z]):\s/g, '\n$1: ')}</div>}
      <Quiz questions={L.questions} onSubmit={onSubmit} result={progress?.result} preview={preview} />
    </div>
  );
}

function WritingSection({ lesson, progress, onSubmitted, preview }) {
  const W = lesson.writing;
  const [text, setText] = useState(progress?.answer?.text || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const words = countWords(text);
  const locked = progress?.status === 'reviewed';
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5">
        <div className="font-bold text-slate-900">{W.prompt}</div>
        <div className="mt-1 text-sm text-slate-600">🇺🇿 {W.promptUz}</div>
        {W.tips?.length > 0 && <ul className="mt-3 list-inside list-disc text-sm text-slate-600">{W.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
        <div className="mt-2 text-xs font-semibold text-amber-700">{_t("Kamida {0} ta so'z", W.minWords)}</div>
      </div>
      {!preview && (
        <>
          <textarea value={text} onChange={(e) => setText(e.target.value)} disabled={locked} rows={12} className="input font-[450] leading-relaxed" placeholder={_t("Javobingizni inglizcha yozing...")} spellCheck />
          <div className="flex items-center justify-between">
            <span className={`text-sm font-semibold ${words >= W.minWords ? 'text-emerald-600' : 'text-slate-400'}`}>{_t("{0} / {1} so'z", words, W.minWords)}</span>
            {!locked && (
              <button className="btn-primary" disabled={busy || words < W.minWords} onClick={async () => {
                setBusy(true); setErr('');
                try { onSubmitted(await api(`/lessons/${lesson.id}/submit`, { method: 'POST', body: { skill: 'writing', text } })); } catch (e) { setErr(e.message); }
                setBusy(false);
              }}>
                <Send className="h-4 w-4" /> {progress ? _t("Qayta yuborish") : _t("O'qituvchiga yuborish")}
              </button>
            )}
          </div>
          {err && <div className="text-sm text-rose-600">{err}</div>}
          <Feedback p={progress} />
        </>
      )}
    </div>
  );
}

function SpeakingSection({ lesson, progress, onSubmitted, preview }) {
  const S = lesson.speaking;
  const [rec, setRec] = useState(false);
  const [blob, setBlob] = useState(null);
  const [secs, setSecs] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const mr = useRef(); const timer = useRef(); const recog = useRef();
  const locked = progress?.status === 'reviewed';

  const start = async () => {
    setErr('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const m = new MediaRecorder(stream);
      m.ondataavailable = (e) => chunks.push(e.data);
      m.onstop = () => { setBlob(new Blob(chunks, { type: m.mimeType || 'audio/webm' })); stream.getTracks().forEach((t) => t.stop()); };
      m.start();
      mr.current = m;
      setSecs(0); setBlob(null); setTranscript('');
      timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
      setRec(true);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const r = new SR(); r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
        r.onresult = (e) => setTranscript([...e.results].map((x) => x[0].transcript).join(' '));
        try { r.start(); recog.current = r; } catch { /* ignore */ }
      }
    } catch {
      setErr(_t("Mikrofonga ruxsat berilmadi. Brauzer sozlamalaridan mikrofonni yoqing."));
    }
  };
  const stop = () => { mr.current?.stop(); recog.current?.stop(); clearInterval(timer.current); setRec(false); };
  useEffect(() => () => { clearInterval(timer.current); recog.current?.stop(); }, []);

  const send = async () => {
    setBusy(true); setErr('');
    const fd = new FormData();
    fd.append('skill', 'speaking');
    fd.append('audio', blob, 'answer.webm');
    fd.append('transcript', transcript);
    fd.append('seconds', String(secs));
    try { onSubmitted(await api(`/lessons/${lesson.id}/submit`, { method: 'POST', form: fd })); setBlob(null); } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
        <div className="font-bold">{S.prompt}</div>
        <div className="mt-1 text-sm text-slate-600">🇺🇿 {S.promptUz}</div>
        {S.questions?.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {S.questions.map((q) => (
              <li key={q} className="flex items-center gap-2 text-sm font-medium"><button onClick={() => speak(q)} className="text-rose-500"><Volume2 className="h-4 w-4" /></button>{q}</li>
            ))}
          </ul>
        )}
        <div className="mt-2 text-xs font-semibold text-rose-700">{_t("Tavsiya etilgan davomiylik: {0} soniya", S.seconds)}</div>
      </div>
      {!preview && !locked && (
        <div className="card flex flex-col items-center gap-4 p-6 text-center">
          <button onClick={rec ? stop : start} className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-xl transition hover:scale-105 ${rec ? 'animate-pulse bg-rose-600' : 'bg-gradient-to-br from-rose-500 to-pink-600'}`}>
            {rec ? <Square className="h-8 w-8" /> : <Mic className="h-9 w-9" />}
          </button>
          <div className="text-2xl font-extrabold tabular-nums">{String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>
          <div className="text-sm text-slate-500">{rec ? _t("Yozilmoqda… tugatish uchun bosing") : blob ? _t("Yozuvni tinglab ko'ring va yuboring") : _t("Yozishni boshlash uchun mikrofonni bosing")}</div>
          {transcript && <div className="w-full rounded-xl bg-slate-50 p-3 text-left text-sm text-slate-600"><b>{_t("Avtomatik matn:")}</b> {transcript}</div>}
          {blob && !rec && (
            <div className="flex w-full flex-col items-center gap-3">
              <audio controls src={URL.createObjectURL(blob)} className="w-full max-w-md" />
              <div className="flex gap-2">
                <button className="btn-outline" onClick={start}><RotateCcw className="h-4 w-4" />{_t(" Qayta yozish")}</button>
                <button className="btn-primary" disabled={busy} onClick={send}><Send className="h-4 w-4" />{_t(" Yuborish")}</button>
              </div>
            </div>
          )}
          {err && <div className="text-sm text-rose-600">{err}</div>}
        </div>
      )}
      {progress?.audio_path && (
        <div className="card p-4">
          <div className="mb-2 text-sm font-bold text-slate-500">{_t("Yuborilgan javobingiz")}</div>
          <audio controls src={fileUrl(progress.audio_path)} className="w-full" />
        </div>
      )}
      <Feedback p={progress} />
    </div>
  );
}

export default function LessonPage() {
  const { id } = useParams();
  const { user, refresh } = useAuth();
  const { data: lesson, error, loading, setData } = useApi(`/lessons/${id}`);
  const [tab, setTab] = useState('learn');
  const [toast, setToast] = useState('');
  const [results, setResults] = useState({});
  const { data: sources } = useApi('/sources');
  const preview = user.role !== 'student';

  if (loading) return <PageLoader />;
  if (error) return <div className="card p-8 text-center"><div className="text-lg font-bold">{error}</div><Link to="/course" className="btn-outline mt-4">{_t("Kursga qaytish")}</Link></div>;

  const progress = lesson.progress || {};
  const merged = { ...progress };
  Object.entries(results).forEach(([k, v]) => (merged[k] = { ...(merged[k] || {}), ...v }));

  const handleResult = (skill) => (r) => {
    if (r.xp) setToast(`+${r.xp} XP! ${r.max && r.status === 'auto' ? _t("Natija: {0}/{1}", r.score, r.max) : ''}`);
    else setToast(r.status === 'pending' ? _t("Yuborildi! O'qituvchi tekshiradi.") : _t("Natija: {0}/{1}", r.score, r.max));
    refresh();
    if (skill === 'reading' || skill === 'listening') {
      api(`/lessons/${id}`).then(setData);
    } else setResults((x) => ({ ...x, [skill]: { status: r.status, score: r.score, max_score: r.max } }));
    if (skill === 'writing' || skill === 'speaking') api(`/lessons/${id}`).then(setData);
  };
  const quizSubmit = (skill) => async (answers) => {
    const r = await api(`/lessons/${id}/submit`, { method: 'POST', body: { skill, answers } });
    setResults((x) => ({ ...x, [skill]: { result: { answers: r.answers, explain: r.explain, given: answers } } }));
    handleResult(skill)(r);
  };
  const quizResult = (skill) => {
    if (results[skill]?.result) return results[skill].result;
    const p = progress[skill];
    if (!p) return null;
    return { answers: lesson[skill].questions.map((q) => q.answer), explain: lesson[skill].questions.map((q) => q.explain), given: p.answer };
  };

  const tabs = [
    { id: 'learn', label: _t("Grammatika va lug'at"), icon: Lightbulb, done: !!merged.vocabulary },
    { id: 'reading', label: 'Reading', icon: BookOpen, done: !!merged.reading },
    { id: 'listening', label: 'Listening', icon: Headphones, done: !!merged.listening },
    { id: 'writing', label: 'Writing', icon: PenLine, done: !!merged.writing },
    { id: 'speaking', label: 'Speaking', icon: Mic, done: !!merged.speaking },
  ];
  const off = lesson.skills_off || [];
  const visibleTabs = tabs.filter((t) => !off.includes(t.id === 'learn' ? 'vocabulary' : t.id));
  tabs.length = 0; tabs.push(...visibleTabs);
  const totalSections = tabs.length;
  if (preview) tabs.push({ id: 'sources', label: _t("Manbalar"), icon: ShieldCheck });
  const doneCount = tabs.filter((t) => t.done).length;
  const nextTab = tabs[tabs.findIndex((t) => t.id === tab) + 1];
  const lvl = levelOf(lesson.level);
  if (tabs.length && !tabs.some((t) => t.id === tab)) setTimeout(() => setTab(tabs[0].id));

  return (
    <div className="mx-auto max-w-4xl">
      <Link to={preview ? '/lessons' : '/course'} className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" /> {preview ? _t("Darslar dasturi") : _t("Mening kursim")}</Link>
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${lvl.color} p-6 text-white shadow-lg sm:p-7`}>
        <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10" />
        <div className="relative flex items-center gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-white/20 px-2.5 py-1">{lvl.name}</span>
              {lesson.cefr && <span className="rounded-full bg-white/20 px-2.5 py-1">CEFR {lesson.cefr}</span>}
              <span className="rounded-full bg-white/20 px-2.5 py-1">{_t("{0}-dars", lesson.order_no)}</span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{lesson.title}</h1>
            <p className="mt-1 text-sm opacity-90">{lesson.topic} · {lesson.grammar}</p>
          </div>
          {!preview && (
            <ProgressRing value={(doneCount / Math.max(1, totalSections)) * 100} size={84} stroke={8}>
              <div className="text-center leading-none"><div className="text-xl font-extrabold">{doneCount}/{totalSections}</div><div className="mt-0.5 text-[10px] font-semibold opacity-90">{_t("bo'lim")}</div></div>
            </ProgressRing>
          )}
        </div>
      </div>

      <div className="scrollbar-thin -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {tabs.map((t, i) => {
          const on = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-semibold transition ${on ? 'border-brand-500 bg-white text-brand-700 shadow-md shadow-brand-600/10 ring-4 ring-brand-500/10' : 'border-slate-200 bg-white/70 text-slate-600 hover:border-slate-300 hover:bg-white'}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${t.done ? 'bg-emerald-500 text-white' : on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                {t.done ? <CheckCircle2 className="h-4 w-4" /> : <t.icon className="h-4 w-4" />}
              </span>
              <span>{i + 1}. {t.label}</span>
            </button>
          );
        })}
      </div>

      {preview && (
        <div className="card mt-4 p-4 text-sm">
          <b>{_t("2 soatlik dars rejasi")}</b>
          <div className="mt-2 flex flex-wrap gap-2">{PLAN_2H.map(([m, l]) => <span key={l} className="rounded-lg bg-slate-100 px-2.5 py-1"><b>{m}′</b> {l}</span>)}</div>
        </div>
      )}
      {lesson.teacher_note && <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">📌 <b>{_t("O'qituvchi izohi:")}</b> {lesson.teacher_note}</div>}
      {!preview && totalSections > 0 && doneCount === totalSections && (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4">
          <div className="text-3xl">🎉</div>
          <div className="flex-1">
            <div className="font-bold text-emerald-900">{_t("Dars tugatildi! Barakalla!")}</div>
            <div className="text-sm text-emerald-800">{_t("Keyingi dars guruh jadvali bo'yicha ochiladi. Writing va Speaking bahosini o'qituvchingiz qo'yadi.")}</div>
          </div>
          <Link to="/course" className="btn-primary hidden sm:inline-flex">{_t("Kursga")}</Link>
        </div>
      )}
      <div className="card mt-4 p-5 sm:p-8">
        {tab === 'learn' && <VocabSection lesson={lesson} progress={progress.vocabulary} onSubmitted={handleResult('vocabulary')} preview={preview} />}
        {tab === 'reading' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold">{lesson.reading.title}</h2>
            <ClickableText text={lesson.reading.text} />
            <div className="border-t border-slate-100 pt-5"><Quiz questions={lesson.reading.questions} onSubmit={quizSubmit('reading')} result={quizResult('reading')} preview={preview} /></div>
          </div>
        )}
        {tab === 'listening' && <ListeningSection lesson={lesson} progress={progress.listening || results.listening ? { result: quizResult('listening') } : null} onSubmit={quizSubmit('listening')} preview={preview} />}
        {tab === 'writing' && <WritingSection lesson={lesson} progress={progress.writing} onSubmitted={handleResult('writing')} preview={preview} />}
        {tab === 'speaking' && <SpeakingSection lesson={lesson} progress={progress.speaking} onSubmitted={handleResult('speaking')} preview={preview} />}
        {tab === 'sources' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900">{_t("Bu dars matnlari va mashqlari EnglishHub uchun original yozilgan. Daraja, grammatika va lug'at tanlovi quyidagi xalqaro manbalarga muvofiqlashtirilgan — tekshirish va qo'shimcha mashq uchun foydalaning.")}</div>
            {(lesson.sources || []).map((k) => sources?.[k] && (
              <a key={k} href={sources[k].url} target="_blank" rel="noreferrer" className="flex items-start gap-3 rounded-xl border border-slate-100 p-4 hover:border-brand-200 hover:bg-brand-50/30">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div className="flex-1">
                  <div className="font-bold">{_s(sources[k].name)}</div>
                  <div className="text-xs text-slate-500">{sources[k].org}</div>
                  <div className="mt-1 text-sm text-slate-600">{_s(sources[k].use)}</div>
                </div>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
            ))}
            {lesson.facts?.length > 0 && (
              <div>
                <div className="mb-2 font-bold">{_t("Matndagi haqiqiy faktlar haqida")}</div>
                {lesson.facts.map((e) => <a key={e.url} href={e.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-sm font-medium text-brand-600 hover:underline"><ExternalLink className="h-3.5 w-3.5 shrink-0" />{e.title}</a>)}
              </div>
            )}
            {lesson.sourceNote && <div className="rounded-xl border border-slate-100 p-4 text-sm"><b>{_t("O'qituvchi izohi:")}</b> {lesson.sourceNote}</div>}
            {lesson.extra?.length > 0 && (
              <div>
                <div className="mb-2 font-bold">{_t("Qo'shimcha mashqlar uchun")}</div>
                {lesson.extra.map((e) => <a key={e.url} href={e.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-sm font-medium text-brand-600 hover:underline"><ExternalLink className="h-3.5 w-3.5" />{e.title}</a>)}
              </div>
            )}
          </div>
        )}
        {nextTab && (
          <div className="mt-8 flex justify-end border-t border-slate-100 pt-5">
            <button className="btn-outline" onClick={() => { setTab(nextTab.id); window.scrollTo({ top: 0, behavior: 'smooth' }); document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' }); }}>{_t("Keyingi bo'lim: {0} ", nextTab.label)}<ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
