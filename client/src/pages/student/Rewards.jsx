import { _t, locale } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Coins, ArrowRightLeft, Trophy, Info, X } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, toDate } from '../../lib/hooks.js';
import { useAuth } from '../../lib/auth.jsx';
import { som, num, EXCHANGE_STATUS } from '../../lib/money.js';
import { PageHeader, PageLoader, Badge, Toast, Empty } from '../../components/ui.jsx';

const fmt = (s) => (s ? toDate(s).toLocaleString(locale, { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');

export default function Rewards() {
  const { refresh } = useAuth();
  const { data: d, loading, reload } = useApi('/rewards/me');
  const [points, setPoints] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [toast, setToast] = useState('');
  if (loading || !d) return <PageLoader />;

  const p = Math.floor(Number(points) || 0);
  const pending = d.requests.find((x) => x.status === 'pending');
  const canSend = d.enabled && !pending && p >= d.minPoints && p <= d.balance;
  const toMin = Math.max(0, d.minPoints - d.balance);

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await api('/rewards/exchange', { method: 'POST', body: { points: p } });
      setPoints(''); setToast(_t("So'rov yuborildi! Administrator tasdiqlagach to'lovingizga o'tkaziladi."));
      reload(); refresh();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const cancel = async (id) => { await api(`/rewards/exchange/${id}`, { method: 'DELETE' }); reload(); };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader icon={Coins} title={_t("Ballarim")} subtitle={_t("Darslarda yig'gan ballaringizni o'qish to'loviga almashtiring")} />

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 p-6 text-white shadow-xl shadow-orange-500/20 sm:p-8">
        <div className="absolute -right-14 -top-14 h-52 w-52 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-36 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative grid gap-6 sm:grid-cols-2 sm:items-end">
          <div>
            <div className="text-sm font-semibold opacity-90">{_t("Almashtirish mumkin bo'lgan ball")}</div>
            <div className="mt-1 flex items-baseline gap-2"><span className="text-5xl font-extrabold tracking-tight">{num(d.balance)}</span><span className="text-lg font-bold opacity-90">{_t("ball")}</span></div>
            <div className="mt-1 text-sm opacity-90">{_t("≈ {0} chegirma", som(d.balance * d.rate))}</div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur"><div className="opacity-80">{_t("Jami yig'ilgan")}</div><div className="text-lg font-extrabold">{num(d.xp)} XP</div></div>
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur"><div className="opacity-80">{_t("Sarflangan")}</div><div className="text-lg font-extrabold">{num(d.spent)}</div></div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={submit} className="card space-y-4 p-6 lg:col-span-3">
          <div className="flex items-center gap-2 text-lg font-bold"><ArrowRightLeft className="h-5 w-5 text-orange-500" />{_t(" To'lovga almashtirish")}</div>
          {!d.enabled ? (
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{_t("Ballarni almashtirish hozircha o'chirilgan. Administratorga murojaat qiling.")}</div>
          ) : pending ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <b>{_t("{0} ball", num(pending.points))}</b>{_t(" ({0}) bo'yicha so'rovingiz ko'rib chiqilmoqda. Administrator tasdiqlagach yangi so'rov yuborishingiz mumkin.", som(pending.amount))}</div>
          ) : (
            <>
              <div>
                <span className="label">{_t("Necha ball almashtirasiz?")}</span>
                <input className="input text-lg font-bold" type="number" min={d.minPoints} max={d.balance} value={points} onChange={(e) => setPoints(e.target.value)} placeholder={_t("kamida {0}", d.minPoints)} />
              </div>
              <div className="flex flex-wrap gap-2">
                {[d.minPoints, Math.floor(d.balance / 2), d.balance].filter((v, i, a) => v >= d.minPoints && v <= d.balance && a.indexOf(v) === i).map((v) => (
                  <button type="button" key={v} className="btn-outline py-1.5 text-sm" onClick={() => setPoints(String(v))}>{v === d.balance ? _t("Hammasi") : num(v)}</button>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 p-4">
                <span className="text-sm font-semibold text-slate-600">{_t("To'lovingizdan chegiriladi:")}</span>
                <span className="text-2xl font-extrabold text-orange-600">{som(p * d.rate)}</span>
              </div>
              {toMin > 0 && <div className="flex gap-2 text-sm text-slate-500"><Info className="mt-0.5 h-4 w-4 shrink-0" />{_t(" Almashtirish uchun yana {0} ball yig'ing. Darslarni bajaring va streakni saqlang!", num(toMin))}</div>}
              {err && <div className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
              <button className="btn-primary w-full py-3" disabled={!canSend || busy}>{_t("So'rov yuborish")}</button>
            </>
          )}
        </form>

        <div className="card space-y-3 p-6 text-sm lg:col-span-2">
          <div className="text-lg font-bold">{_t("Qanday ishlaydi?")}</div>
          <div className="rounded-xl bg-slate-50 p-3"><b>{_t("1 ball = {0}", som(d.rate))}</b><br /><span className="text-slate-500">{_t("Kamida {0} ball almashtiriladi", num(d.minPoints))}</span></div>
          <ol className="list-inside list-decimal space-y-1.5 text-slate-600">
            <li>{_t("Darslarni bajarib ball (XP) yig'ing")}</li>
            <li>{_t("Ballni tanlab so'rov yuboring")}</li>
            <li>{_t("Administrator tasdiqlaydi va summa keyingi oylik to'lovingizdan chegiriladi")}</li>
          </ol>
          <p className="text-xs text-slate-400">{_t("Almashtirilgan ballar reytingdagi o'rningizga ta'sir qilmaydi — reyting jami yig'ilgan XP bo'yicha.")}</p>
          <Link to="/leaderboard" className="btn-ghost -ml-2 text-brand-600"><Trophy className="h-4 w-4" />{_t(" Reytingni ko'rish")}</Link>
        </div>
      </div>

      <div className="card p-6">
        <div className="mb-3 text-lg font-bold">{_t("So'rovlar tarixi")}</div>
        {d.requests.length === 0 ? <Empty title={_t("Hali so'rov yo'q")} text={_t("Birinchi almashtirishingiz shu yerda ko'rinadi.")} /> : (
          <div className="divide-y divide-slate-100">
            {d.requests.map((x) => {
              const [c, label] = EXCHANGE_STATUS[x.status];
              return (
                <div key={x.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500"><Coins className="h-5 w-5" /></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold">{_t("{0} ball → {1}", num(x.points), som(x.amount))}</div>
                    <div className="text-xs text-slate-400">{fmt(x.created_at)}{x.admin_note && <> · <span className="text-slate-600">{x.admin_note}</span></>}</div>
                  </div>
                  <Badge color={c}>{label}</Badge>
                  {x.status === 'pending' && <button className="btn-ghost px-2 py-1 text-sm text-rose-600" onClick={() => cancel(x.id)}><X className="h-4 w-4" />{_t(" Bekor qilish")}</button>}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
