import { _t } from '../lib/i18n.js';
import { useCallback, useState } from 'react';
import { Volume2, BookOpen, Languages } from 'lucide-react';
import { api } from '../lib/api.js';
import Translator from '../components/Translator.jsx';
import { PageHeader, Spinner } from '../components/ui.jsx';

export default function TranslatorPage() {
  const [def, setDef] = useState(null);
  const [loading, setLoading] = useState(false);
  const lookup = useCallback(async (word) => {
    setLoading(true);
    try { setDef(await api(`/tools/dictionary/${encodeURIComponent(word)}`)); } catch { setDef(null); }
    setLoading(false);
  }, []);
  return (
    <div>
      <PageHeader icon={Languages} title={_t("Tarjimon va lug'at")} subtitle={_t("Matnni 12 ta tilga tarjima qiling. Inglizcha so'z kiritsangiz — izohli lug'at va talaffuz ham chiqadi.")} />
      <div className="card p-5 sm:p-6"><Translator onDefinition={lookup} /></div>
      {(loading || def) && (
        <div className="card mt-6 p-6">
          {loading ? <Spinner /> : (
            <>
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-brand-600" />
                <span className="text-2xl font-extrabold">{def.word}</span>
                {def.phonetic && <span className="text-slate-500">{def.phonetic}</span>}
                {def.audio && <button className="btn-ghost p-2" onClick={() => new Audio(def.audio).play()}><Volume2 className="h-5 w-5" /></button>}
              </div>
              <div className="mt-4 space-y-4">
                {def.meanings.map((m, i) => (
                  <div key={i}>
                    <div className="text-sm font-bold italic text-brand-700">{m.partOfSpeech}</div>
                    <ol className="mt-1 list-inside list-decimal space-y-1.5 text-slate-700">
                      {m.definitions.map((d, j) => (
                        <li key={j}>{d.definition}{d.example && <div className="ml-5 text-sm italic text-slate-500">"{d.example}"</div>}</li>
                      ))}
                    </ol>
                    {m.synonyms.length > 0 && <div className="mt-1 text-sm text-slate-500">{_t("Sinonimlar: {0}", m.synonyms.join(', '))}</div>}
                  </div>
                ))}
              </div>
              <div className="mt-4 text-xs text-slate-400">{_t("Manba: {0}", def.source)}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
