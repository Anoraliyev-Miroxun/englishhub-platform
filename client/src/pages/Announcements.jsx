import { _t } from '../lib/i18n.js';
import { useState } from 'react';
import { Megaphone, Trash2, Send } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, timeAgo } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { LEVELS } from '../lib/levels.js';
import { PageHeader, PageLoader, Field, Empty, Badge } from '../components/ui.jsx';

export default function Announcements() {
  const { user } = useAuth();
  const { data, loading, reload } = useApi('/announcements');
  const groups = useApi('/groups');
  const isTeacher = user.role === 'teacher';
  const [f, setF] = useState({ title: '', body: '', target: isTeacher ? '' : 'all' });
  const [err, setErr] = useState('');
  const targetName = (t) => (t === 'all' ? _t("Hammaga") : t.startsWith('level:') ? LEVELS.find((l) => `level:${l.id}` === t)?.name : (groups.data || []).find((g) => `group:${g.id}` === t)?.name || t);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon={Megaphone} title={_t("E'lonlar")} subtitle={_t("O'quvchilarga xabar va yangiliklar yuboring")} />
      <form className="card mb-6 space-y-4 p-6" onSubmit={async (e) => { e.preventDefault(); setErr(''); try { await api('/announcements', { method: 'POST', body: f }); setF({ ...f, title: '', body: '' }); reload(); } catch (e) { setErr(e.message); } }}>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2"><Field label={_t("Sarlavha")}><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field></div>
          <Field label={_t("Kimga")}>
            <select className="input" required value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })}>
              {isTeacher && <option value="">{_t("Guruhni tanlang")}</option>}
              {!isTeacher && <option value="all">{_t("Hammaga")}</option>}
              {(groups.data || []).map((g) => <option key={g.id} value={`group:${g.id}`}>{_t("Guruh: {0}", g.name)}</option>)}
              {!isTeacher && LEVELS.map((l) => <option key={l.id} value={`level:${l.id}`}>{_t("Daraja: {0}", l.name)}</option>)}
            </select>
          </Field>
        </div>
        <Field label={_t("Matn")}><textarea className="input" rows={4} required value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></Field>
        {err && <div className="text-sm text-rose-600">{err}</div>}
        <button className="btn-primary"><Send className="h-4 w-4" />{_t(" Yuborish")}</button>
      </form>
      {loading ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty icon={Megaphone} title={_t("E'lonlar yo'q")} /></div> : (
        <div className="space-y-3">
          {data.map((a) => (
            <div key={a.id} className="card flex gap-4 p-5">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600"><Megaphone className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><span className="font-bold">{a.title}</span><Badge>{targetName(a.target)}</Badge></div>
                <p className="mt-1 whitespace-pre-wrap text-slate-600">{a.body}</p>
                <div className="mt-2 text-xs text-slate-400">{a.author_name} · {timeAgo(a.created_at)}</div>
              </div>
              {(user.role !== 'teacher' || a.author_id === user.id) && <button className="btn-ghost h-fit p-2 text-rose-500" onClick={async () => { await api(`/announcements/${a.id}`, { method: 'DELETE' }); reload(); }}><Trash2 className="h-4 w-4" /></button>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
