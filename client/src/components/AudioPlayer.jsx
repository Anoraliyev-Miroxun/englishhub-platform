import { _t } from '../lib/i18n.js';
import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Undo2 } from 'lucide-react';

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const RATES = [[0.8, _t("Sekin")], [1, _t("Oddiy")], [1.2, _t("Tezroq")]];

/** Tayyor audio pleyeri: to'xtatish, 5 soniya orqaga, surish va tezlik. onBroken — fayl ochilmasa. */
export default function AudioPlayer({ src, title, onBroken }) {
  const el = useRef();
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [len, setLen] = useState(0);
  const [rate, setRate] = useState(1);
  const [plays, setPlays] = useState(0);
  useEffect(() => { if (el.current) el.current.playbackRate = rate; }, [rate]);
  const toggle = () => {
    const a = el.current;
    if (!a.paused) return a.pause();
    if (a.currentTime < 0.5 || a.ended) setPlays((p) => p + 1);
    a.playbackRate = rate;
    a.play().catch(() => setPlaying(false));
  };
  const seek = (x) => { const a = el.current; a.currentTime = Math.max(0, Math.min(x, len || 0)); setT(a.currentTime); };
  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-white sm:p-6">
      <audio ref={el} src={src} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => setLen(e.target.duration || 0)} onTimeUpdate={(e) => setT(e.target.currentTime)} onError={() => onBroken?.()} />
      <div className="flex items-center gap-4">
        <button type="button" aria-label={playing ? _t("To'xtatish") : _t("Tinglash")} onClick={toggle} className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-emerald-600 shadow-lg transition hover:scale-105">
          {playing ? <Pause className="h-7 w-7" /> : <Play className="ml-1 h-7 w-7" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold">{title}</div>
          <div className="text-sm opacity-90">{_t("Diqqat bilan tinglang, so'ng savollarga javob bering. Tinglandi: {0} marta", plays)}</div>
        </div>
      </div>
      <input type="range" aria-label={_t("Audio joyi")} min={0} max={len || 1} step="0.1" value={Math.min(t, len || 1)} onChange={(e) => seek(Number(e.target.value))} className="mt-4 w-full accent-white" />
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold tabular-nums">{mmss(t)} / {mmss(len)}</span>
        <button type="button" onClick={() => seek(t - 5)} className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25"><Undo2 className="h-3.5 w-3.5" />{_t("5 soniya")}</button>
        <div className="ml-auto flex gap-1 rounded-xl bg-white/15 p-1">
          {RATES.map(([r, l]) => <button type="button" key={r} aria-pressed={rate === r} onClick={() => setRate(r)} className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${rate === r ? 'bg-white text-emerald-700' : 'text-white'}`}>{l}</button>)}
        </div>
      </div>
    </div>
  );
}
