import { _t } from '../../lib/i18n.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Clock, Play, Volume2, Mic, Square, CheckCircle2, AlertTriangle, ArrowRight, Loader2, CloudOff, X, LogOut, RotateCcw } from 'lucide-react';
import { api, fileUrl } from '../../lib/api.js';
import { stopSpeaking } from '../../lib/hooks.js';
import { Modal } from '../../components/ui.jsx';
import { SECTIONS, QuestionGroup, Passage, MockChart, words } from '../../components/mock.jsx';

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// ---------- Listening ovozi ----------
const hasTTS = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
async function englishVoices() {
  if (!hasTTS()) return [];
  for (let i = 0; i < 8; i++) {
    const v = window.speechSynthesis.getVoices().filter((x) => /^en/i.test(x.lang));
    if (v.length) return v;
    await new Promise((r) => setTimeout(r, 200));
  }
  return [];
}
const FEMALE = /female|zira|susan|hazel|sonia|libby|jenny|aria|samantha|karen|moira|tessa|fiona|serena|kate|victoria|catherine|google us english/i;
const MALE = /\bmale|david|mark|george|ryan|guy|daniel|alex|oliver|james|fred|thomas|arthur|google uk english male/i;
function castVoices(all) {
  const gb = [...all].sort((a, b) => /GB/i.test(b.lang) - /GB/i.test(a.lang));
  const f = gb.filter((v) => FEMALE.test(v.name)); const m = gb.filter((v) => MALE.test(v.name) && !FEMALE.test(v.name));
  const any = gb[0];
  return {
    N: { v: m[1] || f[1] || any, pitch: 0.95 }, F: { v: f[0] || any, pitch: f[0] ? 1.05 : 1.35 }, F2: { v: f[1] || f[0] || any, pitch: f[1] ? 1 : 1.2 },
    M: { v: m[0] || any, pitch: m[0] ? 1 : 0.7 }, M2: { v: m[1] || m[0] || any, pitch: m[1] ? 1 : 0.75 },
  };
}
// Uzun gaplarda Chrome ovozi uzilib qoladi — jumlalarga bo'lamiz
const toLines = (script) => script.flatMap(([who, t]) => (t.match(/[^.?!]+[.?!]+["']?\s*|[^.?!]+$/g) || [t]).map((s, i, a) => [who, s.trim(), i === a.length - 1]));

function AudioBar({ id, parts, onPart }) {
  const store = `mock-audio-${id}`;
  const saved = () => { try { return JSON.parse(localStorage.getItem(store)) || { part: 0, pos: 0 }; } catch { return { part: 0, pos: 0 }; } };
  const [at, setAt] = useState(saved); // keyingi/joriy qism va to'xtagan joyi
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState('');
  const run = useRef(0); const audio = useRef(null); const keep = useRef(null);
  const put = (x) => { localStorage.setItem(store, JSON.stringify(x)); setAt(x); };
  useEffect(() => () => { run.current += 1; stopSpeaking(); audio.current?.pause(); }, []);

  const ended = (part) => { setPlaying(false); setProgress(0); put({ part: part + 1, pos: 0 }); };
  const playFile = (part, from, my) => {
    const a = audio.current;
    if (!parts[part].file) { setPlaying(false); return setErr(_t("Brauzeringiz ovozli o'qishni qo'llab-quvvatlamaydi. Chrome yoki Edge'dan foydalaning.")); }
    a.src = parts[part].file;
    a.onloadedmetadata = () => { if (from) a.currentTime = Math.min(from, a.duration - 1); };
    a.ontimeupdate = () => { if (my !== run.current || !a.duration) return; setProgress(a.currentTime / a.duration); localStorage.setItem(store, JSON.stringify({ part, pos: a.currentTime, file: true })); };
    a.onended = () => my === run.current && ended(part);
    a.onerror = () => { if (my === run.current) { setPlaying(false); setAt(saved()); setErr(_t("Audio yuklanmadi. Internetni tekshirib, qayta bosing.")); } };
    a.play().catch(() => { if (my === run.current) { setPlaying(false); setAt(saved()); setErr(_t("Ovozni boshlash uchun tugmani yana bir marta bosing.")); } });
  };

  const start = async () => {
    const my = ++run.current; const { part, pos, file } = at;
    setErr(''); setPlaying(true); onPart(part);
    const voices = file || parts[part].ready ? [] : await englishVoices();
    if (my !== run.current) return;
    if (!voices.length) return playFile(part, file ? pos : 0, my);
    const cast = castVoices(voices); const lines = toLines(parts[part].script);
    let begun = false;
    const next = (i) => {
      if (my !== run.current) return;
      if (i >= lines.length) return ended(part);
      setProgress(i / lines.length);
      localStorage.setItem(store, JSON.stringify({ part, pos: i }));
      const [who, text, last] = lines[i];
      const u = new SpeechSynthesisUtterance(text);
      const c = cast[who] || cast.N;
      u.voice = c.v; u.lang = c.v.lang; u.pitch = c.pitch; u.rate = 0.92;
      let went = false;
      const go = () => { if (!went) { went = true; clearTimeout(guard); setTimeout(() => next(i + 1), last ? 450 : 120); } };
      // Ayrim brauzerlarda "onend" kelmay qoladi
      const guard = setTimeout(go, 6000 + text.length * 130);
      u.onstart = () => { begun = true; };
      u.onend = go;
      u.onerror = go;
      keep.current = u;
      window.speechSynthesis.speak(u);
    };
    window.speechSynthesis.cancel();
    next(pos || 0);
    // Ovoz umuman chiqmasa — tayyor faylga o'tamiz
    setTimeout(() => { if (!begun && my === run.current) { const m2 = ++run.current; stopSpeaking(); playFile(part, 0, m2); } }, 4000);
  };

  const done = at.part >= parts.length;
  return (
    <div className="border-b border-fuchsia-100 bg-fuchsia-50 px-3 py-2.5 sm:px-5">
      <audio ref={audio} preload="none" />
      <div className="mx-auto flex max-w-4xl items-center gap-3">
        {done ? <><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /><span className="text-sm font-semibold text-slate-700">{_t("Barcha audio tugadi. Javoblaringizni tekshiring.")}</span></>
          : playing ? (
            <><Volume2 className="h-5 w-5 shrink-0 animate-pulse text-fuchsia-600" /><span className="shrink-0 text-sm font-bold text-fuchsia-900">Part {at.part + 1}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-fuchsia-200"><div className="h-full rounded-full bg-fuchsia-600 transition-all" style={{ width: `${progress * 100}%` }} /></div></>
          ) : (
            <><button type="button" onClick={start} className="btn shrink-0 bg-fuchsia-600 text-white hover:bg-fuchsia-700"><Play className="h-4 w-4" /> Part {at.part + 1} {at.pos ? _t("davomi") : _t("audiosi")}</button>
              <span className="text-xs text-fuchsia-900 sm:text-sm">{err || _t("Avval savollarni o'qib oling. Audio faqat bir marta eshittiriladi.")}</span></>
          )}
      </div>
    </div>
  );
}

// ---------- Speaking ----------
function SpeakingPart({ attemptId, part, index, value, onSaved, flushRef, onBusy }) {
  const [phase, setPhase] = useState('idle'); // idle | prep | rec | up
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState('');
  const blobRef = useRef(null); const mr = useRef(null); const recog = useRef(null); const tick = useRef(null); const finished = useRef(null); const alive = useRef(true);
  useEffect(() => { onBusy(phase === 'prep' || phase === 'rec' || phase === 'up'); }, [phase]); // eslint-disable-line

  const upload = async () => {
    const { blob, transcript, seconds } = blobRef.current;
    setPhase('up'); setErr('');
    try {
      const f = new FormData();
      f.append('transcript', transcript); f.append('seconds', String(seconds)); f.append('audio', blob, 'speaking.webm');
      const r = await api(`/mock/attempts/${attemptId}/audio/${index}?section=speaking`, { method: 'POST', form: f });
      blobRef.current = null; onSaved(index, r);
    } catch (e) { if (alive.current) setErr(_t("{0}. Yozuv yuborilmadi.", e.message)); }
    if (alive.current) setPhase('idle');
  };
  const stop = () => { clearInterval(tick.current); recog.current?.stop(); if (mr.current?.state === 'recording') mr.current.stop(); return finished.current; };

  const record = async () => {
    clearInterval(tick.current); setErr('');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { setPhase('idle'); return setErr(_t("Mikrofonga ruxsat berilmadi. Brauzer sozlamasidan ruxsat bering.")); }
    if (!alive.current) return stream.getTracks().forEach((t) => t.stop());
    const m = new MediaRecorder(stream); const chunks = []; const t0 = Date.now(); let text = '';
    m.ondataavailable = (e) => chunks.push(e.data);
    finished.current = new Promise((res) => {
      m.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        blobRef.current = { blob: new Blob(chunks, { type: m.mimeType || 'audio/webm' }), transcript: text, seconds: Math.round((Date.now() - t0) / 1000) };
        await upload(); res();
      };
    });
    mr.current = m; m.start();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) { try { const r = new SR(); r.lang = 'en-US'; r.continuous = true; r.onresult = (e) => { text = [...e.results].map((x) => x[0].transcript).join(' '); }; r.start(); recog.current = r; } catch { /* matn ixtiyoriy */ } }
    setSecs(part.seconds); setPhase('rec');
    tick.current = setInterval(() => { const left = part.seconds - Math.floor((Date.now() - t0) / 1000); setSecs(Math.max(0, left)); if (left <= 0) stop(); }, 500);
  };
  const begin = () => {
    if (!part.prep) return record();
    const t0 = Date.now(); setSecs(part.prep); setPhase('prep');
    tick.current = setInterval(() => { const left = part.prep - Math.floor((Date.now() - t0) / 1000); setSecs(Math.max(0, left)); if (left <= 0) record(); }, 500);
  };
  useEffect(() => { flushRef.current = async () => { if (mr.current?.state === 'recording') await stop(); }; });
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop(); }; }, []); // eslint-disable-line

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="card p-5 sm:p-6">
        <h2 className="text-lg font-extrabold">{part.title}</h2>
        <p className="mt-1 text-slate-600">{part.prompt}</p>
        {part.cue && <p className="mt-3 text-sm font-semibold">You should say:</p>}
        <ul className="mt-3 space-y-2">{part.questions.map((q, i) => <li key={i} className="flex gap-2.5 text-slate-800">{part.cue ? <span className="text-brand-600">•</span> : <b className="text-brand-600">{i + 1}.</b>}{q}</li>)}</ul>
        {part.cue && <p className="mt-4 text-sm text-slate-500">{_t("1 daqiqa tayyorgarlik, keyin 2 daqiqagacha gapirasiz. Yozib olish o'zi boshlanadi.")}</p>}
      </div>
      <div className="card flex flex-col items-center gap-3 p-6 text-center">
        {phase === 'idle' && <button type="button" onClick={begin} aria-label={_t("Boshlash")} className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg"><Mic className="h-8 w-8" /></button>}
        {phase === 'rec' && <button type="button" onClick={stop} aria-label={_t("To'xtatish")} className="flex h-20 w-20 animate-pulse items-center justify-center rounded-full bg-rose-600 text-white shadow-lg"><Square className="h-8 w-8" /></button>}
        {phase === 'up' && <Loader2 className="h-10 w-10 animate-spin text-brand-600" />}
        {(phase === 'prep' || phase === 'rec') && <div className="text-3xl font-extrabold tabular-nums">{mmss(secs)}</div>}
        <div className="text-sm font-medium text-slate-600">
          {{ idle: value?.audio ? _t("Javobingiz saqlandi") : part.prep ? _t("Tayyorgarlikni boshlash uchun bosing") : _t("Gapirishni boshlash uchun bosing"), prep: _t("Tayyorlaning…"), rec: _t("Yozilmoqda. Tugatgach, tugmani bosing"), up: _t("Saqlanmoqda…") }[phase]}
        </div>
        {phase === 'prep' && <button type="button" className="btn-outline" onClick={record}>{_t("Tayyorman, boshlash")}</button>}
        {phase === 'idle' && value?.audio && <audio controls src={fileUrl(value.audio)} className="w-full max-w-md" />}
        {err && <div className="text-sm text-rose-600">{err}{blobRef.current && <button type="button" className="ml-2 font-bold underline" onClick={upload}><RotateCcw className="inline h-3.5 w-3.5" />{_t(" Qayta yuborish")}</button>}</div>}
      </div>
    </div>
  );
}

// ---------- Imtihon oynasi ----------
// Tugash vaqti javob kelgan paytda bir marta hisoblanadi
const withEnd = (d) => ({ ...d, endAt: d.started ? Date.now() + d.remaining : 0 });
const INTRO = {
  listening: [_t("Naushnik taqing va tinch joyda o'tiring"), _t("Har bir audio faqat bir marta eshittiriladi"), _t("Tinglash bilan birga javoblarni yozib boring")],
  reading: [_t("Matn va savollar yonma-yon ko'rinadi (telefonda almashtirib turasiz)"), _t("Bo'sh joyga so'zni matndagi kabi yozing, imloga e'tibor bering"), _t("Bilmasangiz ham javob belgilang: xato uchun ball ayrilmaydi")],
  writing: [_t("Javobni o'z so'zlaringiz bilan yozing"), _t("Task 2 bahosi Task 1 dan ikki barobar muhimroq"), _t("Yozganlaringiz avtomatik saqlanadi")],
  speaking: [_t("Mikrofonga ruxsat bering"), _t("Har bir qismni alohida yozib olasiz"), _t("Javobingizni o'qituvchi tinglab baholaydi")],
};

export default function MockExam({ initial, onDone }) {
  const nav = useNavigate();
  const [a, setA] = useState(() => withEnd(initial));
  const [ans, setAns] = useState(initial.answers || {});
  const [part, setPart] = useState(0);
  const [left, setLeft] = useState(0);
  const [saveState, setSaveState] = useState('saved');
  const [modal, setModal] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pane, setPane] = useState('text');
  const [recBusy, setRecBusy] = useState(false);
  const latest = useRef(ans); const dirty = useRef(false); const finishing = useRef(false); const flush = useRef(null); const scroller = useRef(null);
  latest.current = ans;
  const sec = a.section; const S = SECTIONS[sec];

  const apply = useCallback((d) => {
    if (d.status !== 'in_progress') return onDone(d);
    dirty.current = false; setAns(d.answers || {}); setPart(0); setPane('text'); setModal(''); setErr(''); setSaveState('saved'); setRecBusy(false); setA(withEnd(d));
  }, [onDone]);

  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true; setBusy(true); setErr('');
    try {
      if (sec === 'speaking') await flush.current?.();
      apply(await api(`/mock/attempts/${a.id}/finish`, { method: 'POST', body: { section: sec, answers: sec === 'speaking' ? undefined : latest.current } }));
    } catch (e) {
      // Vaqt serverda allaqachon tugagan bo'lsa, holatni qayta olamiz
      try { const d = await api(`/mock/attempts/${a.id}`); if (d.status !== 'in_progress' || d.section !== sec || !d.started) apply(d); else setErr(e.message); } catch { setErr(_t("Internet yo'q. Javoblaringiz shu yerda turibdi, qayta urinib ko'ring.")); }
    }
    finishing.current = false; setBusy(false);
  }, [a.id, sec, apply]);

  // Taymer
  useEffect(() => {
    if (!a.started) return undefined;
    let retryAt = 0;
    const tick = () => {
      const l = Math.max(0, Math.ceil((a.endAt - Date.now()) / 1000)); setLeft(l);
      if (l === 0 && Date.now() > retryAt) { retryAt = Date.now() + 5000; finish(); }
    };
    tick(); const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [a, finish]);

  // Avtomatik saqlash
  const save = useCallback(async () => {
    if (!dirty.current || finishing.current) return;
    dirty.current = false; setSaveState('saving');
    try {
      await api(`/mock/attempts/${a.id}/answers`, { method: 'PUT', body: { section: sec, answers: latest.current } });
      setSaveState(dirty.current ? 'saving' : 'saved');
    } catch { dirty.current = true; setSaveState('error'); }
  }, [a.id, sec]);
  useEffect(() => {
    if (!a.started || sec === 'speaking') return undefined;
    const t = setInterval(save, 2500);
    const hide = () => document.visibilityState === 'hidden' && save();
    document.addEventListener('visibilitychange', hide);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', hide); save(); };
  }, [a, sec, save]);
  const change = (k, v) => { dirty.current = true; setAns((o) => ({ ...o, [k]: v })); };

  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; stopSpeaking(); }; }, []);

  useEffect(() => { const from = a.content?.[part]?.from; if (from) document.querySelector(`[data-n="${from}"]`)?.scrollIntoView({ inline: 'start', block: 'nearest' }); }, [a, part]);

  const begin = async () => { setBusy(true); setErr(''); try { apply(await api(`/mock/attempts/${a.id}/begin`, { method: 'POST' })); } catch (e) { setErr(e.message); } setBusy(false); };
  const cancel = async () => { try { await api(`/mock/attempts/${a.id}`, { method: 'DELETE' }); nav('/mock'); } catch (e) { setErr(e.message); setModal(''); } };
  const goTo = (n, i) => { setPart(i); setPane('q'); setTimeout(() => document.getElementById(`q-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); };
  const openPart = (i) => { setPart(i); setTimeout(() => scroller.current?.scrollTo(0, 0), 0); };

  const wrap = (x) => createPortal(<div className="fixed inset-0 z-40 flex h-dvh flex-col bg-slate-50">{x}</div>, document.body);
  const cancelModal = (
    <Modal open={modal === 'cancel'} onClose={() => setModal('')} title={_t("Testni bekor qilasizmi?")}>
      <p className="text-slate-600">{_t("Bu urinishdagi barcha javoblar o'chadi va ularni qaytarib bo'lmaydi.")}</p>
      <div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setModal('')}>{_t("Yo'q, davom etaman")}</button><button className="btn-danger" onClick={cancel}>{_t("Ha, bekor qilish")}</button></div>
    </Modal>
  );

  if (!a.started) {
    return wrap(
      <div className="flex flex-1 items-start justify-center overflow-y-auto p-4 sm:items-center">
        <div className="card w-full max-w-lg p-6 sm:p-8">
          <div className="mb-5 flex gap-1.5">{a.sections.map((s, i) => <div key={s} className={`h-1.5 flex-1 rounded-full ${i < a.cur ? 'bg-emerald-500' : i === a.cur ? 'bg-brand-600' : 'bg-slate-200'}`} />)}</div>
          <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white ${S.color}`}><S.icon className="h-7 w-7" /></div>
          <div className="text-sm font-semibold text-slate-500">{a.title}</div>
          <h1 className="text-2xl font-extrabold">{S.label}</h1>
          <div className="mt-1 text-slate-600">{_t("{0} daqiqa · {1}", a.minutes[sec], a.count ? _t("{0} ta savol", a.count) : _t("{0} ta qism", a.parts))}</div>
          <ul className="mt-5 space-y-2.5 text-slate-700">{INTRO[sec].map((x) => <li key={x} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />{x}</li>)}</ul>
          <div className="mt-5 flex gap-2.5 rounded-xl bg-amber-50 p-3.5 text-sm text-amber-900"><AlertTriangle className="h-5 w-5 shrink-0" />{_t("Boshlaganingizdan keyin vaqt to'xtamaydi, sahifadan chiqib ketsangiz ham.")}</div>
          {err && <div className="mt-3 text-sm text-rose-600">{err}</div>}
          <button className="btn-primary mt-5 w-full py-3 text-base" disabled={busy} onClick={begin}>{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <>{_t("Boshlash ")}<ArrowRight className="h-5 w-5" /></>}</button>
          <div className="mt-2 flex justify-between"><button className="btn-ghost" onClick={() => nav('/mock')}><LogOut className="h-4 w-4" />{_t(" Keyinroq")}</button><button className="btn-ghost text-rose-600" onClick={() => setModal('cancel')}><X className="h-4 w-4" />{_t(" Testni bekor qilish")}</button></div>
        </div>
        {cancelModal}
      </div>,
    );
  }

  const P = a.content[part] || a.content[0];
  const isQ = sec === 'listening' || sec === 'reading';
  const answered = isQ ? Object.values(ans).filter((v) => String(v || '').trim()).length : 0;
  const total = isQ ? a.content.at(-1).to : 0;
  const lastSection = a.cur === a.sections.length - 1;
  const questions = isQ && <div className="space-y-8">{P.groups.map((g) => <QuestionGroup key={g.from} g={g} value={ans} onChange={change} />)}</div>;
  const tabs = a.content.map((p, i) => (isQ ? (sec === 'reading' ? `Passage ${i + 1}` : `Part ${i + 1}`) : sec === 'writing' ? p.title : `Part ${i + 1}`));

  return wrap(
    <>
      <header className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:gap-4 sm:px-5">
        <div className={`hidden h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white sm:flex ${S.color}`}><S.icon className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1"><div className="truncate font-extrabold leading-tight">{S.label}</div><div className={`truncate text-xs ${saveState === 'error' ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{saveState === 'error' ? <><CloudOff className="inline h-3.5 w-3.5" />{_t(" Saqlanmadi, internetni tekshiring")}</> : saveState === 'saving' ? _t("Saqlanmoqda…") : _t("Saqlandi")}</div></div>
        <div role="timer" className={`flex items-center gap-1.5 rounded-xl px-3 py-2 font-extrabold tabular-nums ${left <= 60 ? 'animate-pulse bg-rose-600 text-white' : left <= 300 ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-800'}`}><Clock className="h-4 w-4" />{mmss(left)}</div>
        <button className="btn-primary px-3 sm:px-4" disabled={busy || recBusy} onClick={() => setModal('finish')}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : _t("Tugatish")}</button>
      </header>
      {err && <div className="shrink-0 bg-rose-600 px-4 py-2 text-center text-sm font-semibold text-white">{err}</div>}
      {sec === 'listening' && <AudioBar id={a.id} parts={a.content} onPart={openPart} />}
      {a.content.length > 1 && (
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 sm:px-5">
          {tabs.map((t, i) => <button key={t} disabled={recBusy} onClick={() => openPart(i)} className={`shrink-0 border-b-2 px-3 py-2.5 text-sm font-bold disabled:opacity-40 ${i === part ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'}`}>{t}{sec === 'speaking' && ans[i]?.audio && <CheckCircle2 className="ml-1 inline h-4 w-4 text-emerald-500" />}</button>)}
        </div>
      )}
      {sec === 'reading' && (
        <div className="flex shrink-0 gap-1 bg-white p-2 lg:hidden">
          {[['text', _t("Matn")], ['q', _t("Savollar {0}–{1}", P.from, P.to)]].map(([k, l]) => <button key={k} onClick={() => setPane(k)} className={`flex-1 rounded-xl py-2 text-sm font-bold ${pane === k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{l}</button>)}
        </div>
      )}

      <main className="min-h-0 flex-1">
        {sec === 'reading' ? (
          <div className="flex h-full">
            <div key={`t${part}`} className={`h-full flex-1 overflow-y-auto bg-white p-4 sm:p-7 lg:block lg:border-r lg:border-slate-200 ${pane === 'text' ? '' : 'hidden'}`}><Passage p={P} /></div>
            <div key={`q${part}`} className={`h-full flex-1 overflow-y-auto p-4 sm:p-7 lg:block ${pane === 'q' ? '' : 'hidden'}`}>{questions}</div>
          </div>
        ) : (
          <div ref={scroller} className="h-full overflow-y-auto p-4 sm:p-7">
            {sec === 'listening' && <div className="mx-auto max-w-3xl"><p className="mb-5 text-slate-600">{P.intro}</p>{questions}</div>}
            {sec === 'writing' && (
              <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="min-w-0 space-y-4"><div className="card p-5"><div className="mb-2 text-sm font-semibold text-slate-500">{_t("Taxminan {0} daqiqa · kamida {1} so'z", P.minutes, P.minWords)}</div><p className="whitespace-pre-line leading-7">{P.prompt}</p></div>{P.chart && <MockChart chart={P.chart} />}</div>
                <div className="flex flex-col">
                  <textarea aria-label={P.title} value={ans[part] || ''} onChange={(e) => change(part, e.target.value)} spellCheck={false} maxLength={20000} placeholder="Write your answer here…" className="input min-h-[55vh] flex-1 resize-none text-base leading-7" />
                  <div className={`mt-2 text-sm font-bold ${words(ans[part]) >= P.minWords ? 'text-emerald-600' : 'text-slate-500'}`}>{_t("{0} / {1} so'z", words(ans[part]), P.minWords)}</div>
                </div>
              </div>
            )}
            {sec === 'speaking' && <SpeakingPart key={part} attemptId={a.id} part={P} index={part} value={ans[part]} flushRef={flush} onBusy={setRecBusy} onSaved={(i, v) => setAns((o) => ({ ...o, [i]: v }))} />}
          </div>
        )}
      </main>

      {isQ && (
        <footer className="shrink-0 border-t border-slate-200 bg-white px-3 py-2 sm:px-5">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {a.content.map((p, i) => Array.from({ length: p.to - p.from + 1 }, (_, k) => p.from + k).map((n) => (
              <button key={n} data-n={n} aria-label={_t("{0}-savol", n)} onClick={() => goTo(n, i)} className={`h-8 min-w-8 shrink-0 rounded-lg text-xs font-bold ${String(ans[n] || '').trim() ? 'bg-brand-600 text-white' : i === part ? 'border border-brand-200 bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>{n}</button>
            )))}
          </div>
        </footer>
      )}

      <Modal open={modal === 'finish'} onClose={() => setModal('')} title={_t("{0} bo'limini tugatasizmi?", S.label)}>
        <p className="text-slate-600">
          {isQ && answered < total && <b className="block text-amber-700">{_t("{0} ta savolga javob berilmagan.", total - answered)}</b>}
          {sec === 'writing' && a.content.map((p, i) => <span key={i} className="block">{_t("{0}: {1} so'z{2}", p.title, words(ans[i]), words(ans[i]) < p.minWords ? _t(" (kamida {0} kerak)", p.minWords) : '')}</span>)}
          {sec === 'speaking' && a.content.some((_, i) => !ans[i]?.audio) && <b className="block text-amber-700">{_t("Hamma qism yozib olinmagan.")}</b>}{_t("Bu bo'limga qaytib bo'lmaydi.{0}", !lastSection && _t(" Keyingi bo'limdan oldin dam olishingiz mumkin."))}</p>
        <div className="mt-5 flex justify-end gap-2"><button className="btn-ghost" onClick={() => setModal('')}>{_t("Davom etaman")}</button><button className="btn-primary" disabled={busy} onClick={finish}>{lastSection ? _t("Testni topshirish") : _t("Bo'limni tugatish")}</button></div>
      </Modal>
      {busy && !modal && left === 0 && <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-lg font-extrabold">{_t("Vaqt tugadi. Javoblar topshirilmoqda…")}</div>}
    </>,
  );
}
