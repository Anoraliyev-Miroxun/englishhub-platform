import { Globe } from 'lucide-react';
import { LANGS, lang, setLang } from '../lib/i18n.js';

/** Sayt tilini almashtirish. full — til nomi to'liq, aks holda UZ/RU/EN. */
export default function LangSwitch({ full = false, className = '' }) {
  return (
    <label className={`relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-700 focus-within:ring-4 focus-within:ring-brand-500/20 hover:bg-slate-50 ${className}`}>
      <Globe className="h-4 w-4 shrink-0 text-slate-500" />
      <span aria-hidden="true">{full ? LANGS.find(([id]) => id === lang)[1] : lang.toUpperCase()}</span>
      <select aria-label="Til / Язык / Language" value={lang} onChange={(e) => setLang(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0">
        {LANGS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}
