import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Plus, Search, Pencil, Trash2, Ban, CheckCircle2, UserCog } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { LEVELS, ROLE_NAMES } from '../../lib/levels.js';
import { PageHeader, PageLoader, Avatar, LevelBadge, Modal, Field, Tabs, Badge, Empty } from '../../components/ui.jsx';

function UserForm({ initial, onClose, onSaved, groups, allowedRoles }) {
  const editing = !!initial?.id;
  const [f, setF] = useState({ name: '', username: '', password: '', phone: '', role: allowedRoles[0], level: 'beginner', group_id: '', bio: '', ...initial, password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const body = { ...f, group_id: f.group_id ? Number(f.group_id) : null };
      if (editing && !body.password) delete body.password;
      await api(editing ? `/users/${initial.id}` : '/users', { method: editing ? 'PUT' : 'POST', body });
      onSaved();
    } catch (e2) { setErr(e2.message); }
  };
  return (
    <Modal open onClose={onClose} title={editing ? _t("Tahrirlash") : _t("Yangi foydalanuvchi")}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={_t("Ism familiya")}><input className="input" required value={f.name} onChange={set('name')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={_t("Login")}><input className="input" required disabled={editing} value={f.username} onChange={set('username')} /></Field>
          <Field label={_t("Telefon")}><input className="input" value={f.phone || ''} onChange={set('phone')} /></Field>
        </div>
        <Field label={editing ? _t("Yangi parol (ixtiyoriy)") : _t("Parol")}><input className="input" type="text" required={!editing} minLength={6} value={f.password} onChange={set('password')} autoComplete="new-password" /></Field>
        <Field label={_t("Rol")}>
          <select className="input" value={f.role} onChange={set('role')}>{allowedRoles.map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}</select>
        </Field>
        {f.role === 'student' && (
          <div className="grid grid-cols-2 gap-3">
            <Field label={_t("Daraja")}><select className="input" value={f.level || 'beginner'} onChange={set('level')}>{LEVELS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></Field>
            <Field label={_t("Guruh")}><select className="input" value={f.group_id || ''} onChange={set('group_id')}><option value="">—</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
          </div>
        )}
        {f.role === 'teacher' && <Field label={_t("Qisqacha ma'lumot")} hint={_t("Masalan: CELTA, IELTS 8.0, 5 yillik tajriba")}><input className="input" value={f.bio || ''} onChange={set('bio')} /></Field>}
        {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
        <button className="btn-primary w-full">{_t("Saqlash")}</button>
      </form>
    </Modal>
  );
}

export default function Users() {
  const { user } = useAuth();
  const roles = user.role === 'superadmin' ? ['student', 'teacher', 'admin'] : ['student', 'teacher'];
  const [role, setRole] = useState('student');
  const [q, setQ] = useState('');
  const { data, loading, reload } = useApi(`/users?role=${role}&search=${encodeURIComponent(q)}`);
  const groups = useApi('/groups');
  const [form, setForm] = useState(null);

  return (
    <div>
      <PageHeader icon={UserCog} title={_t("Foydalanuvchilar")} subtitle={user.role === 'superadmin' ? _t("Administratorlar, o'qituvchilar va o'quvchilarni boshqarish") : _t("O'qituvchilar va o'quvchilarni boshqarish")} actions={<button className="btn-primary" onClick={() => setForm({ role })}><Plus className="h-4 w-4" />{_t(" Qo'shish")}</button>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="sm:w-96"><Tabs value={role} onChange={setRole} tabs={roles.map((r) => ({ id: r, label: ROLE_NAMES[r] }))} /></div>
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder={_t("Qidirish...")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty title={_t("Hech kim topilmadi")} /></div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="p-4">{_t("Ism")}</th><th className="p-4">{_t("Telefon")}</th>{role === 'student' && <><th className="p-4">{_t("Daraja")}</th><th className="p-4">{_t("Guruh")}</th><th className="p-4">XP</th></>}<th className="p-4">{_t("Holat")}</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="p-4"><div className="flex items-center gap-3"><Avatar name={u.name} size={34} /><div><div className="font-semibold">{u.name}</div><div className="text-xs text-slate-400">@{u.username}</div></div></div></td>
                  <td className="p-4 text-slate-600">{u.phone || '—'}</td>
                  {role === 'student' && <><td className="p-4"><LevelBadge level={u.level} /></td><td className="p-4">{u.group_name || <Badge color="amber">{_t("Biriktirilmagan")}</Badge>}</td><td className="p-4 font-semibold">{u.xp}</td></>}
                  <td className="p-4">{u.is_active ? <Badge color="green">{_t("Faol")}</Badge> : <Badge color="red">{_t("Bloklangan")}</Badge>}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button className="btn-ghost p-2" title={_t("Tahrirlash")} onClick={() => setForm(u)}><Pencil className="h-4 w-4" /></button>
                      <button className="btn-ghost p-2" title={u.is_active ? _t("Bloklash") : _t("Faollashtirish")} onClick={async () => { await api(`/users/${u.id}`, { method: 'PUT', body: { is_active: !u.is_active } }); reload(); }}>{u.is_active ? <Ban className="h-4 w-4 text-amber-600" /> : <CheckCircle2 className="h-4 w-4 text-emerald-600" />}</button>
                      <button className="btn-ghost p-2 text-rose-500" title={_t("O'chirish")} onClick={async () => { if (confirm(_t("{0} butunlay o'chirilsinmi? Uning barcha natijalari ham o'chadi.", u.name))) { await api(`/users/${u.id}`, { method: 'DELETE' }); reload(); } }}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {form && <UserForm initial={form.id ? form : { role: form.role }} groups={groups.data || []} allowedRoles={roles} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
    </div>
  );
}
