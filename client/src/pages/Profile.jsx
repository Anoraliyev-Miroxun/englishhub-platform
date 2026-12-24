import LangSwitch from '../components/LangSwitch.jsx';
import { _t } from '../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, KeyRound, ClipboardCheck } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { ROLE_NAMES } from '../lib/levels.js';
import { PageHeader, Field, Avatar, LevelBadge } from '../components/ui.jsx';

export default function Profile() {
  const { user, group, teacher, refresh } = useAuth();
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', bio: user.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const save = async (body) => {
    setMsg('');
    try { await api('/auth/me', { method: 'PUT', body }); setMsg(_t("✅ Saqlandi")); refresh(); setPw({ currentPassword: '', newPassword: '' }); } catch (e) { setMsg('❌ ' + e.message); }
  };
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={_t("Profil")} />
      <div className="card mb-6 flex items-center gap-5 p-6">
        <Avatar name={user.name} size={72} />
        <div>
          <div className="text-2xl font-extrabold">{user.name}</div>
          <div className="text-slate-500">@{user.username} · {ROLE_NAMES[user.role]}</div>
          {user.role === 'student' && <div className="mt-2 flex flex-wrap gap-2"><LevelBadge level={user.level} />{group && <span className="text-sm text-slate-500">{group.name}{teacher && ` · ${teacher.name}`}</span>}</div>}
        </div>
      </div>
      <div className="card mb-6 flex items-center justify-between gap-4 p-5"><div><div className="font-bold">{_t("Sayt tili")}</div><div className="text-sm text-slate-500">{_t("Darslar va testlar ingliz tilida qoladi")}</div></div><LangSwitch full /></div>
      {msg && <div className="mb-4 rounded-xl bg-slate-100 px-4 py-2 text-sm">{msg}</div>}
      <div className="grid gap-6 md:grid-cols-2">
        <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save(f); }}>
          <div className="font-bold">{_t("Shaxsiy ma'lumotlar")}</div>
          <Field label={_t("Ism familiya")}><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label={_t("Telefon")}><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label={_t("O'zingiz haqingizda")}><textarea className="input" rows={3} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></Field>
          <button className="btn-primary"><Save className="h-4 w-4" />{_t(" Saqlash")}</button>
        </form>
        <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); save(pw); }}>
          <div className="font-bold">{_t("Parolni o'zgartirish")}</div>
          <Field label={_t("Joriy parol")}><input type="password" className="input" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label={_t("Yangi parol")}><input type="password" className="input" required minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <button className="btn-primary"><KeyRound className="h-4 w-4" />{_t(" Yangilash")}</button>
          {user.role === 'student' && !user.group_id && <Link to="/placement" className="btn-outline w-full"><ClipboardCheck className="h-4 w-4" />{_t(" Darajani qayta aniqlash")}</Link>}
        </form>
      </div>
    </div>
  );
}
