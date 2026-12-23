import { openExternal } from '../lib/telegram.js';
import { useState } from 'react';
import { Video, Plus, Trash2, Calendar, Clock } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, toDate } from '../lib/hooks.js';
import { useAuth } from '../lib/auth.jsx';
import { PageHeader, PageLoader, Empty, Modal, Field, Badge } from '../components/ui.jsx';

export default function Live() {
  const { user } = useAuth();
  const { data, loading, reload } = useApi('/live');
  const groups = useApi(user.role !== 'student' ? '/groups' : null);
  const [show, setShow] = useState(false);
    const [f, setF] = useState({ group_id: '', title: '', starts_at: '', duration: 60 });
  const staff = user.role !== 'student';

  if (loading) return <PageLoader />;

  const join = (l) => {
    const url = `https://meet.jit.si/${l.room_code}#userInfo.displayName=${encodeURIComponent(JSON.stringify(user.name))}`;
    openExternal(url);
  };

  const now = Date.now();
  return (
    <div>
      <PageHeader
        title="Jonli darslar"
        subtitle="O'qituvchi bilan onlayn video darslar"
        actions={staff && <button className="btn-primary" onClick={() => setShow(true)}><Plus className="h-4 w-4" /> Dars rejalashtirish</button>}
      />
      {data.length === 0 ? (
        <div className="card"><Empty icon={Video} title="Rejalashtirilgan darslar yo'q" text={staff ? "Guruhingiz uchun jonli dars belgilang — o'quvchilar shu yerdan qo'shiladi." : "O'qituvchingiz jonli dars belgilaganda shu yerda ko'rinadi."} /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((l) => {
            const start = toDate(l.starts_at).getTime();
            const end = start + l.duration * 60000;
            const live = now >= start - 10 * 60000 && now <= end;
            const past = now > end;
            return (
              <div key={l.id} className={`card p-5 ${live ? 'border-emerald-300 ring-4 ring-emerald-100' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {live ? <Badge color="green">● Hozir efirda</Badge> : past ? <Badge>Tugagan</Badge> : <Badge color="brand">Rejalashtirilgan</Badge>}
                    <div className="mt-2 text-lg font-bold">{l.title}</div>
                    <div className="text-sm text-slate-500">{l.group_name} · {l.teacher_name}</div>
                  </div>
                  {staff && <button className="btn-ghost p-2 text-rose-500" onClick={async () => { await api(`/live/${l.id}`, { method: 'DELETE' }); reload(); }}><Trash2 className="h-4 w-4" /></button>}
                </div>
                <div className="mt-3 flex gap-4 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{toDate(l.starts_at).toLocaleDateString('uz-UZ', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />{toDate(l.starts_at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })} · {l.duration} daq</span>
                </div>
                <button className={`mt-4 w-full ${live || staff ? 'btn-primary' : 'btn-outline'}`} disabled={past && !staff} onClick={() => join(l)}>
                  <Video className="h-4 w-4" /> {staff ? 'Darsni boshlash' : live ? "Qo'shilish" : 'Xonaga kirish'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">Video aloqa Jitsi Meet (bepul, ochiq manbali) orqali yangi oynada ochiladi. O'qituvchi xonani ochganda Jitsi moderator sifatida kirishni so'rashi mumkin (Google/GitHub hisobi bilan). Kamera va mikrofonga ruxsat bering.</p>

      <Modal open={show} onClose={() => setShow(false)} title="Jonli dars rejalashtirish">
        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            await api('/live', { method: 'POST', body: { ...f, starts_at: new Date(f.starts_at).toISOString() } });
            setShow(false);
            reload();
          }}
        >
          <Field label="Guruh">
            <select className="input" required value={f.group_id} onChange={(e) => setF({ ...f, group_id: e.target.value })}>
              <option value="">Tanlang…</option>
              {(groups.data || []).map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </Field>
          <Field label="Mavzu"><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Speaking club: Travel" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Boshlanish vaqti"><input type="datetime-local" className="input" required value={f.starts_at} onChange={(e) => setF({ ...f, starts_at: e.target.value })} /></Field>
            <Field label="Davomiyligi (daq)"><input type="number" min={15} max={240} className="input" value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} /></Field>
          </div>
          <button className="btn-primary w-full">Saqlash</button>
        </form>
      </Modal>
    </div>
  );
}
