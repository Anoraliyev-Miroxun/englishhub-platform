import { _t, locale } from '../../lib/i18n.js';
import { useState } from 'react';
import { Coins, Check, X, Settings2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, toDate } from '../../lib/hooks.js';
import { som, num, EXCHANGE_STATUS } from '../../lib/money.js';
import { PageHeader, PageLoader, Avatar, Badge, Tabs, Empty, Modal, Toast } from '../../components/ui.jsx';

const fmt = (s) => (s ? toDate(s).toLocaleString(locale, { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');

function SettingsCard({ s, onSaved }) {
  const [f, setF] = useState({ rate: s.rate, minPoints: s.minPoints, enabled: s.enabled });
  const [err, setErr] = useState('');
  const save = async () => {
    setErr('');
    try { await api('/rewards/settings', { method: 'PUT', body: f }); onSaved(); } catch (e) { setErr(e.message); }
  };
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2 font-bold"><Settings2 className="h-5 w-5 text-slate-400" />{_t(" Almashtirish sozlamalari")}</div>
      <div className="grid gap-3 sm:grid-cols-4 sm:items-end">
        <label><span className="label">{_t("1 ball narxi (so'm)")}</span><input className="input" type="number" min="1" value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} /></label>
        <label><span className="label">{_t("Minimal ball")}</span><input className="input" type="number" min="1" value={f.minPoints} onChange={(e) => setF({ ...f, minPoints: e.target.value })} /></label>
        <label className="flex h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={f.enabled} onChange={(e) => setF({ ...f, enabled: e.target.checked })} />{_t(" Almashtirish yoqilgan")}</label>
        <button className="btn-primary" onClick={save}>{_t("Saqlash")}</button>
      </div>
      <div className="mt-3 text-sm text-slate-500">{_t("Masalan: {0} ball = ", num(f.minPoints))}<b>{som(f.minPoints * f.rate)}</b>{_t(" chegirma")}</div>
      {err && <div className="mt-2 text-sm text-rose-600">{err}</div>}
    </div>
  );
}

export default function Exchanges() {
  const [status, setStatus] = useState('pending');
  const { data, loading, reload } = useApi(`/rewards/requests?status=${status}`, [status]);
  const [dec, setDec] = useState(null);
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');
  const total = (st) => data?.totals.find((t) => t.status === st) || { n: 0, amount: 0 };

  const decide = async (action) => {
    await api(`/rewards/requests/${dec.id}`, { method: 'POST', body: { action, note } });
    setToast(action === 'approve' ? _t("Tasdiqlandi — summani o'quvchi to'lovidan chegiring") : _t("Rad etildi, ballar o'quvchiga qaytarildi"));
    setDec(null); setNote(''); reload();
  };

  return (
    <div className="space-y-6">
      <PageHeader icon={Coins} title={_t("Ball almashtirish")} subtitle={_t("O'quvchilarning ballni o'qish to'loviga almashtirish so'rovlari")} />
      {!data ? <PageLoader /> : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            <div className="card p-5"><div className="text-sm text-slate-500">{_t("Kutilayotgan so'rovlar")}</div><div className="mt-1 text-2xl font-extrabold text-amber-600">{total('pending').n}</div><div className="text-xs text-slate-400">{som(total('pending').amount)}</div></div>
            <div className="card p-5"><div className="text-sm text-slate-500">{_t("Jami chegirma berilgan")}</div><div className="mt-1 text-2xl font-extrabold text-emerald-600">{som(total('approved').amount)}</div><div className="text-xs text-slate-400">{_t("{0} ta so'rov", total('approved').n)}</div></div>
            <div className="card col-span-2 p-5 lg:col-span-1"><div className="text-sm text-slate-500">{_t("Joriy kurs")}</div><div className="mt-1 text-2xl font-extrabold">{_t("1 ball = {0}", som(data.settings.rate))}</div><div className="text-xs text-slate-400">{_t("kamida {0} ball {1}", num(data.settings.minPoints), data.settings.enabled ? '' : _t("· o'chirilgan"))}</div></div>
          </div>
          <SettingsCard key={JSON.stringify(data.settings)} s={data.settings} onSaved={() => { reload(); setToast(_t("Sozlamalar saqlandi")); }} />
          <Tabs value={status} onChange={setStatus} tabs={[{ id: 'pending', label: _t("Kutilmoqda") }, { id: 'approved', label: _t("Tasdiqlangan") }, { id: 'rejected', label: _t("Rad etilgan") }, { id: 'cancelled', label: _t("Bekor qilingan") }]} />
          {loading ? <PageLoader /> : data.items.length === 0 ? <div className="card"><Empty title={_t("So'rovlar yo'q")} text={_t("O'quvchilar ball almashtirish so'rovini yuborganda shu yerda ko'rinadi.")} /></div> : (
            <div className="card divide-y divide-slate-100">
              {data.items.map((x) => (
                <div key={x.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-5">
                  <Avatar name={x.student_name} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{x.student_name} <span className="text-sm font-normal text-slate-400">@{x.username}</span></div>
                    <div className="text-xs text-slate-500">{x.group_name || _t("guruhsiz")} · {x.phone || _t("tel yo'q")} · {fmt(x.created_at)}</div>
                    {x.admin_note && <div className="mt-1 text-xs text-slate-600">{_t("Izoh: {0}{1}", x.admin_note, x.decided_by_name && ` — ${x.decided_by_name}`)}</div>}
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">{_t("{0} ball", num(x.points))}</div>
                    <div className="text-sm font-bold text-orange-600">{som(x.amount)}</div>
                  </div>
                  {x.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button className="btn bg-emerald-600 py-2 text-white hover:bg-emerald-700" onClick={() => setDec({ ...x, mode: 'approve' })}><Check className="h-4 w-4" />{_t(" Tasdiqlash")}</button>
                      <button className="btn-outline py-2 text-rose-600" onClick={() => setDec({ ...x, mode: 'reject' })}><X className="h-4 w-4" /></button>
                    </div>
                  ) : <Badge color={EXCHANGE_STATUS[x.status][0]}>{EXCHANGE_STATUS[x.status][1]}</Badge>}
                </div>
              ))}
            </div>
          )}
        </>
      )}
      <Modal open={!!dec} onClose={() => setDec(null)} title={dec?.mode === 'approve' ? _t("So'rovni tasdiqlash") : _t("So'rovni rad etish")}>
        {dec && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <b>{dec.student_name}</b>{_t(": {0} ball → ", num(dec.points))}<b className="text-orange-600">{som(dec.amount)}</b>
            </div>
            {dec.mode === 'approve'
              ? <p className="text-sm text-slate-600">{_t("Tasdiqlagach, ushbu summani o'quvchining keyingi o'qish to'lovidan chegirishni unutmang. Ballar qaytarilmaydi.")}</p>
              : <p className="text-sm text-slate-600">{_t("Rad etilsa, {0} ball o'quvchining balansiga qaytariladi.", num(dec.points))}</p>}
            <label className="block"><span className="label">{_t("Izoh (o'quvchiga ko'rinadi)")}</span><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={dec.mode === 'approve' ? _t("masalan: yanvar oyi to'lovidan chegirildi") : 'sababi...'} /></label>
            <div className="flex justify-end gap-2">
              <button className="btn-ghost" onClick={() => setDec(null)}>{_t("Bekor")}</button>
              {dec.mode === 'approve'
                ? <button className="btn bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => decide('approve')}><Check className="h-4 w-4" />{_t(" Tasdiqlash")}</button>
                : <button className="btn-danger" onClick={() => decide('reject')}>{_t("Rad etish")}</button>}
            </div>
          </div>
        )}
      </Modal>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
