import { _t } from '../../lib/i18n.js';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp, Trash2, Plus, Save, Copy, FilePlus2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { levelOf } from '../../lib/levels.js';
import { PageLoader, Modal } from '../../components/ui.jsx';
import { BLOCKS, PRESETS, newBlock, BlockEditor, blockMax } from '../../components/blocks.jsx';

const todayStr = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);

function PresetGallery({ onPick, groupId }) {
  const [lessonPick, setLessonPick] = useState(false);
  const groups = useApi('/plan/groups');
  const [gid, setGid] = useState(groupId || '');
  const plan = useApi(gid ? `/plan/${gid}` : null, [gid]);
  useEffect(() => { if (!gid && groups.data?.length) setGid(String(groups.data[0].id)); }, [groups.data, gid]);
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight">{_t("Yangi vazifa")}</h1>
      <p className="mb-6 mt-1 text-slate-500">{_t("Shablonni tanlang — keyin savollarni to'ldirasiz va xohlagancha topshiriq qo'shasiz.")}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((p) => (
          <button key={p.id} onClick={() => onPick({ template: p.id, title: p.id === 'blank' ? '' : p.name, blocks: p.blocks() })} className="card group flex items-start gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-2xl transition group-hover:scale-110">{p.emoji}</span>
            <span><span className="block font-bold">{p.name}</span><span className="text-sm text-slate-500">{p.desc}</span></span>
          </button>
        ))}
        <button onClick={() => setLessonPick(true)} className="card flex items-start gap-4 border-dashed p-5 text-left transition hover:border-brand-300 hover:shadow-lg">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><Copy className="h-6 w-6" /></span>
          <span><span className="block font-bold">{_t("Tizim darsidan nusxa")}</span><span className="text-sm text-slate-500">{_t("Tizim darsini nusxalab, o'zingizga moslang")}</span></span>
        </button>
      </div>
      <Modal open={lessonPick} onClose={() => setLessonPick(false)} title={_t("Qaysi darsdan nusxa olamiz?")} wide>
        <div className="space-y-3">
          <select className="input" value={gid} onChange={(e) => setGid(e.target.value)}>
            {(groups.data || []).map((g) => <option key={g.id} value={g.id}>{g.name} — {levelOf(g.level).name}</option>)}
          </select>
          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
            {(plan.data?.lessons || []).map((l) => (
              <button key={l.id} onClick={async () => { const d = await api(`/assignments/from-lesson/${l.id}`); onPick({ ...d, template: 'lesson-copy', group_id: gid }); }} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                <span className="w-12 text-sm font-bold text-slate-400">{_t("{0}-dars", l.day)}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{l.title}</span><span className="text-xs text-slate-500">{l.grammar}</span></span>
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AssignmentEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const groups = useApi('/plan/groups');
  const [f, setF] = useState(null);
  const [open, setOpen] = useState(0);
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const lessonsOfGroup = useApi(f?.group_id ? `/plan/${f.group_id}` : null, [f?.group_id]);

  const base = { title: '', instructions: '', group_id: params.get('group') || '', available_from: todayStr(), due_date: '', allow_retry: false, replaces_lesson_id: '', template: 'custom', blocks: [] };

  useEffect(() => {
    if (id) { api(`/assignments/${id}`).then((a) => setF({ ...base, ...a, group_id: String(a.group_id), blocks: a.data.blocks, due_date: a.due_date || '', replaces_lesson_id: a.replaces_lesson_id || '' })); return; }
    const lesson = params.get('lesson');
    if (lesson) {
      api(`/assignments/from-lesson/${lesson}`).then((d) => setF({
        ...base, ...d, template: 'lesson-copy',
        title: params.get('replace') ? d.title : _t("{0} (qo'shimcha)", d.title),
        replaces_lesson_id: params.get('replace') ? lesson : '',
        blocks: params.get('replace') ? d.blocks : d.blocks,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => { if (f && !f.group_id && groups.data?.length) setF((x) => ({ ...x, group_id: String(groups.data[0].id) })); }, [groups.data, f]);

  if (!id && !f && !params.get('lesson')) return <div className="mx-auto max-w-5xl"><Link to="/assignments" className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" />{_t(" Vazifalar")}</Link><PresetGallery groupId={params.get('group')} onPick={(p) => setF({ ...base, ...p, group_id: p.group_id || base.group_id })} /></div>;
  if (!f || groups.loading) return <PageLoader />;

  const set = (patch) => setF((x) => ({ ...x, ...patch }));
  const setBlock = (i, b) => set({ blocks: f.blocks.map((x, j) => (j === i ? b : x)) });
  const move = (i, d) => { const a = [...f.blocks]; [a[i], a[i + d]] = [a[i + d], a[i]]; set({ blocks: a }); setOpen(i + d); };
  const total = f.blocks.reduce((s, b) => { try { return s + blockMax(b); } catch { return s; } }, 0);

  const save = async () => {
    setErr(''); setBusy(true);
    try {
      const body = { ...f, data: undefined };
      if (id) await api(`/assignments/${id}`, { method: 'PUT', body });
      else await api('/assignments', { method: 'POST', body });
      nav('/assignments');
    } catch (e) { setErr(e.message); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-4xl pb-24">
      <Link to="/assignments" className="btn-ghost -ml-3 mb-3"><ArrowLeft className="h-4 w-4" />{_t(" Vazifalar")}</Link>
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight">{id ? _t("Vazifani tahrirlash") : _t("Yangi vazifa")}</h1>
      {err && <div className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{err}</div>}

      <div className="card mb-5 space-y-4 p-5 sm:p-6">
        <label className="block"><span className="label">{_t("Vazifa nomi")}</span><input className="input text-lg font-bold" value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder={_t("masalan: Present Simple — mustahkamlash")} /></label>
        <label className="block"><span className="label">{_t("Umumiy ko'rsatma (ixtiyoriy)")}</span><textarea className="input min-h-20" value={f.instructions} onChange={(e) => set({ instructions: e.target.value })} placeholder={_t("O'quvchilarga izoh...")} /></label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label><span className="label">{_t("Guruh")}</span><select className="input" value={f.group_id} onChange={(e) => set({ group_id: e.target.value, replaces_lesson_id: '' })}>{(groups.data || []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
          <label><span className="label">{_t("Ochiladi")}</span><input type="date" className="input" value={f.available_from || ''} onChange={(e) => set({ available_from: e.target.value })} /></label>
          <label><span className="label">{_t("Muddat (ixtiyoriy)")}</span><input type="date" className="input" value={f.due_date || ''} onChange={(e) => set({ due_date: e.target.value })} /></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className="label">{_t("Vazifa turi")}</span>
            <div className="flex overflow-hidden rounded-xl border border-slate-200">
              <button type="button" onClick={() => set({ replaces_lesson_id: '' })} className={`flex-1 px-3 py-2.5 text-sm font-semibold ${!f.replaces_lesson_id ? 'bg-brand-600 text-white' : 'bg-white text-slate-600'}`}>{_t("Qo'shimcha")}</button>
              <button type="button" onClick={() => set({ replaces_lesson_id: String(lessonsOfGroup.data?.lessons?.find((l) => l.when !== 'past')?.id || lessonsOfGroup.data?.lessons?.[0]?.id || '') })} className={`flex-1 px-3 py-2.5 text-sm font-semibold ${f.replaces_lesson_id ? 'bg-amber-500 text-white' : 'bg-white text-slate-600'}`}>{_t("Tizim darsi o'rniga")}</button>
            </div>
          </div>
          {f.replaces_lesson_id ? (
            <label><span className="label">{_t("Qaysi kunning o'rniga")}</span>
              <select className="input" value={f.replaces_lesson_id} onChange={(e) => set({ replaces_lesson_id: e.target.value })}>
                {(lessonsOfGroup.data?.lessons || []).map((l) => <option key={l.id} value={l.id}>{_t("{0}-dars: {1}", l.day, l.title)}</option>)}
              </select>
            </label>
          ) : (
            <label className="flex items-center gap-2 self-end pb-2.5 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={!!f.allow_retry} onChange={(e) => set({ allow_retry: e.target.checked })} />{_t(" Qayta topshirishga ruxsat")}</label>
          )}
        </div>
        {f.replaces_lesson_id && <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{_t("Shu kunning tizim darsi guruhingiz o'quvchilaridan yashiriladi, o'rniga bu vazifa ko'rinadi.")}</div>}
      </div>

      <div className="mb-3 flex items-center justify-between">
        <div className="font-bold">{_t("Topshiriqlar ")}<span className="font-normal text-slate-400">{_t("· {0} ta · jami {1} ball", f.blocks.length, total)}</span></div>
      </div>
      <div className="space-y-3">
        {f.blocks.map((b, i) => {
          const M = BLOCKS[b.type];
          const isOpen = open === i;
          return (
            <div key={b.id} className={`card overflow-hidden ${isOpen ? 'ring-2 ring-brand-500/30' : ''}`}>
              <div className="flex items-center gap-3 p-4">
                <button onClick={() => setOpen(isOpen ? -1 : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${M.color} text-white`}><M.icon className="h-5 w-5" /></span>
                  <span className="min-w-0"><span className="block truncate font-bold">{i + 1}. {b.title || M.name}</span><span className="text-xs text-slate-500">{_t("{0} · {1} ball {2}", M.name, (() => { try { return blockMax(b); } catch { return 0; } })(), M.auto ? _t("· avtomatik") : _t("· o'qituvchi baholaydi"))}</span></span>
                </button>
                <div className="flex items-center">
                  <button disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"><ChevronUp className="h-4 w-4" /></button>
                  <button disabled={i === f.blocks.length - 1} onClick={() => move(i, 1)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-30"><ChevronDown className="h-4 w-4" /></button>
                  <button onClick={() => set({ blocks: f.blocks.filter((_, j) => j !== i) })} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {isOpen && <div className="border-t border-slate-100 p-4 sm:p-5"><BlockEditor block={b} onChange={(nb) => setBlock(i, nb)} /></div>}
            </div>
          );
        })}
        <button onClick={() => setAdding(true)} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 p-5 font-semibold text-slate-500 transition hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-600"><Plus className="h-5 w-5" />{_t(" Topshiriq qo'shish")}</button>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title={_t("Topshiriq shablonini tanlang")} wide>
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(BLOCKS).map(([type, M]) => (
            <button key={type} onClick={() => { set({ blocks: [...f.blocks, newBlock(type)] }); setOpen(f.blocks.length); setAdding(false); }} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-brand-300 hover:bg-brand-50/30">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${M.color} text-white`}><M.icon className="h-5 w-5" /></span>
              <span><span className="block font-bold">{M.name}</span><span className="text-xs text-slate-500">{M.desc}</span></span>
            </button>
          ))}
        </div>
      </Modal>

      <div className="fixed inset-x-0 bottom-16 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur lg:bottom-0 lg:left-64 xl:left-72">
        <div className="mx-auto flex max-w-4xl items-center gap-3">
          <span className="hidden text-sm text-slate-500 sm:block">{_t("{0} ta topshiriq · {1} ball", f.blocks.length, total)}</span>
          <button className="btn-primary ml-auto px-6" disabled={busy} onClick={save}>{id ? <><Save className="h-4 w-4" />{_t(" Saqlash")}</> : <><FilePlus2 className="h-4 w-4" />{_t(" E'lon qilish")}</>}</button>
        </div>
      </div>
    </div>
  );
}
