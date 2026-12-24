import { _t } from '../lib/i18n.js';
import { useState } from 'react';
import { Languages, X } from 'lucide-react';
import Translator from './Translator.jsx';

export default function TranslatorWidget() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-xl shadow-brand-600/30 transition hover:scale-105"
        aria-label={_t("Tarjimon")}
        title={_t("Tezkor tarjimon")}
      >
        {open ? <X className="h-6 w-6" /> : <Languages className="h-6 w-6" />}
      </button>
      {open && (
        <div className="card animate-pop fixed bottom-36 right-4 z-40 lg:bottom-24 w-[calc(100vw-2rem)] max-w-sm p-4 shadow-2xl">
          <div className="mb-3 flex items-center gap-2 font-bold">
            <Languages className="h-5 w-5 text-brand-600" />{_t(" Tezkor tarjimon")}</div>
          <Translator compact />
        </div>
      )}
    </>
  );
}
