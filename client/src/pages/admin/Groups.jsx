import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Plus, Pencil, Trash2, UserPlus, Users, GraduationCap } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { LEVELS } from '../../lib/levels.js';
import { PageHeader, PageLoader, LevelBadge, Modal, Field, Empty, Avatar } from '../../components/ui.jsx';

function GroupForm({ initial, teachers, onClose, onSaved }) {
  const [f, setF] = useState({ name: '', level: 'beginner', teacher_id: '', schedule: '', ...initial });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal open onClose={onClose} title={initial?.id ? _t("Guruhni tahrirlash") : _t("Yangi guruh")}>
      <form className="space-y-4" onSubmit={async (e) => { e.preventDefault(); await api(initial?.id ? `/groups/${initial.id}` : '/groups', { method: initial?.id ? 'PUT' : 'POST', body: { ...f, teacher_id: f.teacher_id ? Number(f.teacher_id) : null } }); onSaved(); }}>
        <Field label={_t("Guruh nomi")}><input className="input" required value={f.name} onChange={set('name')} placeholder="Elementary A-1" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={_t("Daraja")}><select className="input" value={f.level} onChange={set('level')}>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
          <Field label={_t("O'qituvchi")}><select className="input" value={f.teacher_id || ''} onChange={set('teacher_id')}><option value="">—</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
        </div>
        <Field label={_t("Dars jadvali")}><input className="input" value={f.schedule || ''} onChange={set('schedule')} placeholder={_t("Du/Chor/Ju 16:30–18:00")} /><span className="mt-1 block text-xs text-slate-500">{_t("Kunlari yozilsa (Du/Chor/Ju, toq kunlar…), yangi darslar aynan shu kunlarda ochiladi.")}</span></Field>
        <button className="btn-primary w-full">{_t("Saqlash")}</button>
      </form>
    </Modal>
  );
}

function AddStudents({ group, onClose, onSaved }) {
  const { data, loading } = useApi('/users?role=student');
  const [sel, setSel] = useState(new Set());
  const [q, setQ] = useState('');
  const list = (data || []).filter((s) => s.group_id !== group.id && s.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal open onClose={onClose} title={_t("{0} — o'quvchi qo'shish", group.name)}>
      <input className="input mb-3" placeholder={_t("Qidirish...")} value={q} onChange={(e) => setQ(e.target.value)} />
      {loading ? <PageLoader /> : (
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {list.map((s) => (
            <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
              <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={sel.has(s.id)} onChange={() => { const n = new Set(sel); n.has(s.id) ? n.delete(s.id) : n.add(s.id); setSel(n); }} />
              <Avatar name={s.name} size={32} />
              <span className="flex-1 text-sm font-semibold">{s.name}<span className="ml-2 text-xs font-normal text-slate-400">{s.group_name || _t("guruhsiz")}</span></span>
              <LevelBadge level={s.level} />
            </label>
          ))}
          {list.length === 0 && <div className="p-4 text-center text-sm text-slate-500">{_t("O'quvchi topilmadi")}</div>}
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">{_t("Qo'shilgan o'quvchilarning darajasi guruh darajasiga ({0}) moslanadi.", group.level)}</p>
      <button className="btn-primary mt-3 w-full" disabled={!sel.size} onClick={async () => { await api(`/groups/${group.id}/students`, { method: 'POST', body: { student_ids: [...sel] } }); onSaved(); }}>{_t("{0} ta o'quvchini qo'shish", sel.size)}</button>
    </Modal>
  );
}

export default function Groups() {
  const { data, loading, reload } = useApi('/groups');
  const teachers = useApi('/users/teachers');
  const [form, setForm] = useState(null);
  const [adding, setAdding] = useState(null);
  const [view, setView] = useState(null);
  const detail = useApi(view ? `/groups/${view}` : null, [view]);

  return (
    <div>
      <PageHeader icon={GraduationCap} title={_t("Guruhlar")} subtitle={_t("O'qituvchiga guruh va o'quvchilarni biriktiring")} actions={<button className="btn-primary" onClick={() => setForm({})}><Plus className="h-4 w-4" />{_t(" Yangi guruh")}</button>} />
      {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty icon={Users} title={_t("Guruhlar yo'q")} text={_t("Birinchi guruhni yarating va o'qituvchini biriktiring.")} /></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((g) => (
            <div key={g.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-lg font-bold">{g.name}</div>
                  <div className="text-sm text-slate-500">{g.teacher_name || <span className="text-amber-600">{_t("O'qituvchi biriktirilmagan")}</span>}</div>
                </div>
                <LevelBadge level={g.level} />
              </div>
              <div className="mt-3 text-sm text-slate-600">{_t("📅 {0} · 👥 {1} o'quvchi", g.schedule || _t("Jadval yo'q"), g.student_count)}</div>
              <div className="mt-4 flex gap-2">
                <button className="btn-outline flex-1 py-2 text-xs" onClick={() => setView(g.id)}><Users className="h-3.5 w-3.5" />{_t(" O'quvchilar")}</button>
                <button className="btn-outline py-2 text-xs" onClick={() => setAdding(g)}><UserPlus className="h-3.5 w-3.5" /></button>
                <button className="btn-outline py-2 text-xs" onClick={() => setForm(g)}><Pencil className="h-3.5 w-3.5" /></button>
                <button className="btn-danger py-2 text-xs" onClick={async () => { if (confirm(_t("Guruh o'chirilsinmi? O'quvchilar guruhsiz qoladi."))) { await api(`/groups/${g.id}`, { method: 'DELETE' }); reload(); } }}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      {form && <GroupForm initial={form} teachers={teachers.data || []} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
      {adding && <AddStudents group={adding} onClose={() => setAdding(null)} onSaved={() => { setAdding(null); reload(); }} />}
      {view && (
        <Modal open onClose={() => setView(null)} title={detail.data?.name || _t("Guruh")}>
          {detail.loading ? <PageLoader /> : (
            <div className="space-y-1">
              {detail.data.students.length === 0 && <Empty title={_t("Guruhda o'quvchi yo'q")} />}
              {detail.data.students.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50">
                  <Avatar name={s.name} size={34} />
                  <span className="flex-1 text-sm font-semibold">{s.name}</span>
                  <span className="text-xs font-bold text-brand-700">{s.xp} XP</span>
                  <button className="btn-ghost p-1.5 text-xs text-rose-500" onClick={async () => { await api(`/users/${s.id}`, { method: 'PUT', body: { group_id: null } }); detail.reload(); reload(); }}>{_t("Chiqarish")}</button>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
