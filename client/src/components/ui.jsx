import { _t } from '../lib/i18n.js';
import { X, Loader2, Inbox } from 'lucide-react';
import { useEffect } from 'react';
import { levelOf } from '../lib/levels.js';

export const Spinner = ({ className = '' }) => <Loader2 className={`h-5 w-5 animate-spin text-brand-600 ${className}`} />;

export const PageLoader = () => (
  <div className="flex h-64 items-center justify-center">
    <Spinner className="h-8 w-8" />
  </div>
);

export function Avatar({ name = '?', size = 40, className = '' }) {
  const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-sky-500', 'bg-violet-500', 'bg-teal-500', 'bg-fuchsia-500'];
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % colors.length;
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className={`${colors[idx]} flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`} style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </div>
  );
}

export function LevelBadge({ level, className = '' }) {
  const l = levelOf(level);
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${l.soft} ${className}`}>{l.name}</span>;
}

export function Badge({ children, color = 'slate', className = '' }) {
  const map = {
    slate: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-rose-50 text-rose-700',
    brand: 'bg-brand-50 text-brand-700',
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[color]} ${className}`}>{children}</span>;
}

export function Stat({ icon: Icon, label, value, hint, tone = 'brand' }) {
  const tones = {
    brand: ['bg-brand-50 text-brand-600', 'from-brand-500/10'],
    green: ['bg-emerald-50 text-emerald-600', 'from-emerald-500/10'],
    amber: ['bg-amber-50 text-amber-600', 'from-amber-500/10'],
    rose: ['bg-rose-50 text-rose-600', 'from-rose-500/10'],
    sky: ['bg-sky-50 text-sky-600', 'from-sky-500/10'],
  };
  const [chip, glow] = tones[tone];
  return (
    <div className={`card relative overflow-hidden bg-gradient-to-br ${glow} to-white to-60% p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-2">
        <div className="text-[13px] font-semibold leading-snug text-slate-500">{label}</div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${chip}`}><Icon className="h-[18px] w-[18px]" /></div>
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-slate-400">{hint}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div className={`card animate-pop max-h-[92vh] w-full overflow-y-auto rounded-b-none sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
          <h3 className="text-lg font-bold">{title}</h3>
          <button className="btn-ghost p-2" onClick={onClose} aria-label={_t("Yopish")}><X className="h-5 w-5" /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Empty({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Icon className="h-7 w-7" /></div>
      <div className="font-semibold text-slate-700">{title}</div>
      {text && <div className="mt-1 max-w-sm text-sm text-slate-500">{text}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, icon: Icon }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        {Icon && <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-lg shadow-brand-600/25 sm:flex"><Icon className="h-6 w-6" /></div>}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500 sm:text-base">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export function Progress({ value, className = '', color = 'bg-brand-600' }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="scrollbar-thin flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${value === t.id ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
        >
          {t.icon && <t.icon className="h-4 w-4" />}
          {t.label}
          {t.done && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
        </button>
      ))}
    </div>
  );
}

export function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [message, onClose]);
  if (!message) return null;
  return (
    <div className="fixed bottom-24 left-1/2 z-[60] max-w-[90vw] -translate-x-1/2 animate-pop rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl lg:bottom-6">
      {message}
    </div>
  );
}

export function ProgressRing({ value = 0, size = 72, stroke = 7, track = 'rgba(255,255,255,.25)', color = '#fff', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-progress">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, value) / 100)} style={{ transition: 'stroke-dashoffset .6s ease' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
