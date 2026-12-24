import { _t, _s } from '../lib/i18n.js';
import { useState } from 'react';
import { Plus, ExternalLink, Trash2, ShieldCheck, Library } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { LEVELS } from '../lib/levels.js';
import { PageHeader, PageLoader, Modal, Field, LevelBadge, Badge, Empty, Tabs } from '../components/ui.jsx';

export default function Materials() {
  const { user } = useAuth();
  const staff = user.role !== 'student';
  const [level, setLevel] = useState(staff ? '' : user.level);
  const { data, loading, reload } = useApi(`/materials${level ? `?level=${level}` : ''}`);
  const { data: sources } = useApi('/sources');
  const [tab, setTab] = useState('materials');
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ title: '', level: '', skill: 'general', url: '', description: '', source: '' });

  return (
    <div>
      <PageHeader
        title={_t("Materiallar va manbalar")}
        subtitle={_t("Ishonchli manbalardan qo'shimcha o'quv materiallari")}
        actions={staff && <button className="btn-primary" onClick={() => setShow(true)}><Plus className="h-4 w-4" />{_t(" Material qo'shish")}</button>}
      />
      {staff && <div className="mb-5 max-w-md"><Tabs value={tab} onChange={setTab} tabs={[{ id: 'materials', label: _t("Materiallar"), icon: Library }, { id: 'sources', label: _t("Dastur manbalari"), icon: ShieldCheck }]} /></div>}

      {tab === 'sources' ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900">
            <b>{_t("O'qituvchilar uchun:")}</b>{_t(" platformadagi 216 ta dars matni va mashqlari EnglishHub uchun original yozilgan (mualliflik huquqi buzilmasligi uchun). Darajalar, grammatika ketma-ketligi, lug'at darajasi va IELTS topshiriq formatlari quyidagi rasmiy manbalarga moslab tuzilgan. Har bir darsning \"Manbalar\" bo'limida u qaysi manbalarga tayanishi ko'rsatilgan.")}</div>
          {sources && Object.entries(sources).map(([k, s]) => (
            <a key={k} href={s.url} target="_blank" rel="noreferrer" className="card flex items-start gap-4 p-5 transition hover:border-brand-200">
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" />
              <div className="flex-1">
                <div className="font-bold">{_s(s.name)}</div>
                <div className="text-sm text-slate-500">{s.org}</div>
                <div className="mt-1 text-sm text-slate-700">{_s(s.use)}</div>
                <div className="mt-1 truncate text-xs text-brand-600">{s.url}</div>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
          ))}
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            <button onClick={() => setLevel('')} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${!level ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{_t("Barchasi")}</button>
            {LEVELS.map((l) => <button key={l.id} onClick={() => setLevel(l.id)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${level === l.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{l.name}</button>)}
          </div>
          {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty title={_t("Materiallar yo'q")} /></div> : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.map((m) => (
                <div key={m.id} className="card flex flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    {m.level ? <LevelBadge level={m.level} /> : <Badge>{_t("Barcha darajalar")}</Badge>}
                    <Badge color="brand">{m.skill}</Badge>
                  </div>
                  <div className="mt-3 font-bold">{m.title}</div>
                  <p className="mt-1 flex-1 text-sm text-slate-500">{_s(m.description)}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />{_t(" Manba: ")}<b>{m.source}</b></div>
                  <div className="mt-3 flex gap-2">
                    {m.url && <a href={m.url} target="_blank" rel="noreferrer" className="btn-outline flex-1 py-2"><ExternalLink className="h-4 w-4" />{_t(" Ochish")}</a>}
                    {staff && (user.role !== 'teacher' || m.created_by === user.id) && (
                      <button className="btn-danger py-2" onClick={async () => { if (confirm(_t("O'chirilsinmi?"))) { await api(`/materials/${m.id}`, { method: 'DELETE' }); reload(); } }}><Trash2 className="h-4 w-4" /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Modal open={show} onClose={() => setShow(false)} title={_t("Yangi material")}>
        <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); await api('/materials', { method: 'POST', body: f }); setShow(false); setF({ title: '', level: '', skill: 'general', url: '', description: '', source: '' }); reload(); }}>
          <Field label={_t("Nomi")}><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={_t("Daraja")}>
              <select className="input" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>
                <option value="">{_t("Barchasi")}</option>
                {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </Field>
            <Field label={_t("Ko'nikma")}>
              <select className="input" value={f.skill} onChange={(e) => setF({ ...f, skill: e.target.value })}>
                {['general', 'grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking', 'exam'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field label={_t("Havola (URL)")}><input className="input" type="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://" /></Field>
          <Field label={_t("Manba (majburiy)")} hint={_t("Material qayerdan olingan: masalan, British Council LearnEnglish, Cambridge, kitob nomi va muallifi")}><input className="input" required value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} /></Field>
          <Field label={_t("Tavsif")}><textarea className="input" rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <button className="btn-primary w-full">{_t("Saqlash")}</button>
        </form>
      </Modal>
    </div>
  );
}
