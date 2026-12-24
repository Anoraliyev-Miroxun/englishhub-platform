// IELTS mock test uchun umumiy qismlar (imtihon va natija sahifalari ishlatadi)
import { Headphones, BookOpenText, PenLine, Mic, Check, X } from 'lucide-react';

export const SECTIONS = {
  listening: { label: 'Listening', icon: Headphones, color: 'from-fuchsia-500 to-purple-600', soft: 'bg-fuchsia-50 text-fuchsia-700' },
  reading: { label: 'Reading', icon: BookOpenText, color: 'from-sky-500 to-blue-600', soft: 'bg-sky-50 text-sky-700' },
  writing: { label: 'Writing', icon: PenLine, color: 'from-amber-500 to-orange-600', soft: 'bg-amber-50 text-amber-700' },
  speaking: { label: 'Speaking', icon: Mic, color: 'from-rose-500 to-pink-600', soft: 'bg-rose-50 text-rose-700' },
};
export const ORDER = Object.keys(SECTIONS);
export const fmtBand = (b) => (typeof b === 'number' ? b.toFixed(1) : '—');
export const words = (t) => (String(t || '').trim().match(/\S+/g) || []).length;
export const cefr = (b) => (b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : 'A1–A2');

/**
 * Savollar guruhi. value: {raqam: javob}. review berilsa ({right:[..], key}) — tekshirilgan ko'rinish.
 */
export function QuestionGroup({ g, value = {}, onChange, review }) {
  const set = (n, v) => onChange?.(n, v);
  const isRight = (n) => review?.right.includes(n);
  const tone = (n) => (review ? (isRight(n) ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-rose-300 bg-rose-50 text-rose-800') : '');
  const KeyText = ({ n }) => review && !isRight(n) && <span className="ml-1.5 inline-block rounded-md bg-emerald-100 px-1.5 text-sm font-bold text-emerald-800">{review.key[n].split('|')[0]}</span>;
  const Num = ({ n }) => (
    <span className={`mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md px-1 text-xs font-bold ${review ? (isRight(n) ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') : 'bg-slate-800 text-white'}`}>{n}</span>
  );

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-extrabold text-slate-900">Questions {g.from === g.to ? g.from : `${g.from}–${g.to}`}</h3>
        <p className="mt-0.5 text-sm italic text-slate-600">{g.note}</p>
      </div>

      {g.type === 'gap' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          {g.title && <div className="mb-3 text-center font-bold">{g.title}</div>}
          <div className="space-y-2.5 leading-9">
            {g.lines.map((l, i) => (
              <div key={i} className={/\{\d+\}/.test(l) || l.startsWith('•') ? '' : 'pt-1 font-bold leading-6'}>
                {l.split(/(\{\d+\})/).map((s, j) => {
                  const m = s.match(/^\{(\d+)\}$/);
                  if (!m) return <span key={j}>{s}</span>;
                  const n = Number(m[1]);
                  return (
                    <span key={j} id={`q-${n}`} className="mx-1 inline-flex scroll-mt-24 items-center whitespace-nowrap align-middle leading-6">
                      <span className="mr-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded bg-slate-800 px-1 text-[11px] font-bold text-white">{n}</span>
                      {review
                        ? <span className={`inline-block min-w-16 rounded-lg border px-2 text-center text-sm font-semibold ${tone(n)}`}>{value[n] || '—'}</span>
                        : <input aria-label={`Question ${n}`} value={value[n] || ''} maxLength={60} onChange={(e) => set(n, e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} className="h-9 w-36 rounded-lg border border-slate-300 bg-white px-2 text-base font-semibold outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 sm:text-sm" />}
                      <KeyText n={n} />
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {(g.type === 'tfng' || g.type === 'ynng') && (
        <div className="space-y-3">
          {g.items.map(({ n, q }) => (
            <div key={n} id={`q-${n}`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex gap-2.5"><Num n={n} /><span className="text-slate-800">{q}</span></div>
              <div className="mt-3 flex flex-wrap gap-2 sm:pl-8">
                {[g.type === 'tfng' ? 'TRUE' : 'YES', g.type === 'tfng' ? 'FALSE' : 'NO', 'NOT GIVEN'].map((o) => (
                  <Choice key={o} on={value[n] === o} review={review} right={review?.key[n] === o} onClick={() => set(n, o)} className="px-3 py-2 text-xs font-bold">{o}</Choice>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {g.type === 'mcq' && (
        <div className="space-y-3">
          {g.items.map(({ n, q, options }) => (
            <div key={n} id={`q-${n}`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex gap-2.5 font-semibold"><Num n={n} /><span>{q}</span></div>
              <div className="mt-3 space-y-2 sm:pl-8">
                {options.map((o, i) => {
                  const L = 'ABCD'[i];
                  return <Choice key={L} on={value[n] === L} review={review} right={review?.key[n] === L} onClick={() => set(n, L)} className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left text-sm"><b>{L}</b><span>{o}</span></Choice>;
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {g.type === 'match' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          {g.title && <div className="mb-3 font-bold">{g.title}</div>}
          {!g.options[0][1].startsWith('Paragraph') && (
            <div className="mb-4 space-y-1 rounded-xl bg-slate-50 p-3.5 text-sm">
              {g.options.map(([L, t]) => <div key={L} className="flex gap-2.5"><b>{L}</b><span>{t}</span></div>)}
            </div>
          )}
          <div className="space-y-3">
            {g.items.map(({ n, q }) => (
              <div key={n} id={`q-${n}`} className="flex scroll-mt-24 items-start gap-2.5">
                <Num n={n} /><span className="min-w-0 flex-1 text-slate-800">{q}</span>
                {review
                  ? <span className="shrink-0"><span className={`inline-block min-w-9 rounded-lg border px-2 py-0.5 text-center text-sm font-bold ${tone(n)}`}>{value[n] || '—'}</span><KeyText n={n} /></span>
                  : (
                    <select aria-label={`Question ${n}`} value={value[n] || ''} onChange={(e) => set(n, e.target.value)} className="h-9 w-16 shrink-0 rounded-lg border border-slate-300 bg-white px-2 text-base font-bold outline-none focus:border-brand-500 sm:text-sm">
                      <option value="">—</option>
                      {g.options.map(([L]) => <option key={L} value={L}>{L}</option>)}
                    </select>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function Choice({ on, review, right, onClick, className, children }) {
  const look = review
    ? right ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : on ? 'border-rose-400 bg-rose-50 text-rose-900' : 'border-slate-200 text-slate-500'
    : on ? 'border-brand-600 bg-brand-50 text-brand-700 ring-1 ring-brand-600' : 'border-slate-200 text-slate-700 hover:border-brand-200 hover:bg-slate-50';
  return (
    <button type="button" disabled={!!review} aria-pressed={on} onClick={onClick} className={`rounded-xl border transition ${look} ${className}`}>
      {children}
      {review && on && (right ? <Check className="ml-1 inline h-4 w-4 shrink-0" /> : <X className="ml-1 inline h-4 w-4 shrink-0" />)}
    </button>
  );
}

export function Source({ s }) {
  return s ? <p className="mt-3 text-xs text-slate-500">Source: <a href={s.url} target="_blank" rel="noreferrer" className="underline">{s.name}</a></p> : null;
}

export function Passage({ p }) {
  return (
    <article className="text-[15px] leading-7 text-slate-800">
      <h2 className="mb-4 text-xl font-extrabold text-slate-900">{p.title}</h2>
      {p.paragraphs.map((t, i) => (
        <p key={i} className="mb-4">{p.letters && <b className="mr-2 text-brand-700">{'ABCDEFGHIJ'[i]}</b>}{t}</p>
      ))}
      <Source s={p.source} />
    </article>
  );
}

/** Writing Task 1 ustunli diagrammasi: yillar bitta rangning och → to'q tuslarida */
export function MockChart({ chart }) {
  const shades = ['#a5b4fc', '#6366f1', '#312e81'];
  const max = chart.max || 60; const step = max / (max > 60 ? 5 : 3); const H = 200; const W = 560; const left = 34; const gw = (W - left) / chart.rows.length; const bw = 26;
  const y = (v) => 24 + H - (v / max) * H;
  return (
    <figure className="rounded-2xl border border-slate-200 bg-white p-4">
      <figcaption className="mb-2 text-sm font-bold">{chart.title}</figcaption>
      <div className="mb-1 flex gap-4 text-xs font-semibold text-slate-600">
        {chart.years.map((yr, i) => <span key={yr} className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm" style={{ background: shades[i] }} />{yr}</span>)}
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H + 52}`} className="w-full min-w-[460px]" role="img" aria-label={`${chart.title}. ${chart.rows.map(([n, v]) => `${n}: ${v.map((x, i) => `${chart.years[i]} — ${x}%`).join(', ')}`).join('; ')}`}>
          {Array.from({ length: max / step + 1 }, (_, i) => i * step).map((v) => <g key={v}><line x1={left} x2={W} y1={y(v)} y2={y(v)} stroke="#e2e8f0" /><text x={left - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#64748b">{v}</text></g>)}
          {chart.rows.map(([name, vals], r) => {
            const x0 = left + r * gw + (gw - bw * 3 - 4) / 2;
            return (
              <g key={name}>
                {vals.map((v, i) => <g key={i}><rect x={x0 + i * (bw + 2)} y={y(v)} width={bw} height={(v / max) * H} rx="3" fill={shades[i]} /><text x={x0 + i * (bw + 2) + bw / 2} y={y(v) - 5} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">{v}</text></g>)}
                <text x={left + r * gw + gw / 2} y={H + 44} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#334155">{name}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <Source s={chart.source} />
    </figure>
  );
}
