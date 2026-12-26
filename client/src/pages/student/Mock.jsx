import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Clock, Play, ChevronRight, Hourglass, ExternalLink } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Badge } from '../../components/ui.jsx';
import { SECTIONS, ORDER, fmtBand } from '../../components/mock.jsx';

const OFFICIAL = [
  ['IELTS.org', _t("Rasmiy sayt: namuna savollar"), 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test'],
  ['British Council', _t("Bepul Academic mock testlar"), 'https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic'],
  ['IDP IELTS', _t("Bepul mashq testlari va javoblari"), 'https://ielts.idp.com/prepare/article-free-practice-tests'],
];

export function BandRow({ a }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {a.sections.map((s) => { const S = SECTIONS[s]; return <span key={s} title={S.label} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${S.soft}`}><S.icon className="h-3.5 w-3.5" />{fmtBand(a.bands[s])}</span>; })}
    </div>
  );
}

export default function Mock() {
  const nav = useNavigate();
  const { data, loading, error } = useApi('/mock/tests');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (error) return <div className="card p-6 text-rose-600">{error}</div>;
  if (loading || !data) return <PageLoader />;
  const open = data.attempts.find((a) => a.status === 'in_progress');
  const past = data.attempts.filter((a) => a.status !== 'in_progress');
  const best = Math.max(...past.map((a) => a.overall ?? -1));
  const start = async (id, sections) => {
    setBusy(true); setErr('');
    try { nav(`/mock/${(await api(`/mock/tests/${id}/start`, { method: 'POST', body: { sections } })).id}`); } catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon={Award} title="IELTS Mock" subtitle={_t("Haqiqiy imtihon formatida sinab ko'ring")} actions={best >= 0 && <Badge color="brand" className="text-sm">{_t("Eng yaxshi: {0}", fmtBand(best))}</Badge>} />
      {err && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</div>}
      {open && (
        <Link to={`/mock/${open.id}`} className="mb-5 flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:shadow-md">
          <Hourglass className="h-7 w-7 shrink-0 text-amber-600" />
          <div className="min-w-0 flex-1"><div className="font-bold">{_t("Tugallanmagan test: {0}", open.title)}</div><div className="text-sm text-slate-600">{_t("Hozirgi bo'lim: {0}", SECTIONS[open.sections[open.cur]].label)}</div></div>
          <span className="btn-primary shrink-0">{_t("Davom etish")}</span>
        </Link>
      )}
      <p className="mb-3 text-sm text-slate-500">{_t("To'liq testni boshlang yoki bitta bo'limni tanlang.")}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {data.tests.map((t) => {
          const total = ORDER.reduce((x, s) => x + t.minutes[s], 0);
          const mine = past.filter((a) => a.test_id === t.id);
          const top = Math.max(...mine.map((a) => a.overall ?? -1));
          return (
            <div key={t.id} className="card flex flex-col gap-3 p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold">{t.title.replace('IELTS ', '')}</h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500"><span className="whitespace-nowrap"><Clock className="mr-1 inline h-3.5 w-3.5 align-[-2px]" />{_t(" {0}{1} daqiqa", Math.floor(total / 60) > 0 && _t("{0} soat ", Math.floor(total / 60)), total % 60)}</span>{mine.length > 0 && <Badge color="green">{top >= 0 ? fmtBand(top) : _t("ishlangan")}</Badge>}</div>
                </div>
                <button disabled={busy || !!open} onClick={() => start(t.id, ORDER)} className="btn-primary shrink-0 px-4 py-2 text-sm"><Play className="h-4 w-4" />{_t("Boshlash")}</button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {ORDER.map((s) => {
                  const S = SECTIONS[s];
                  return (
                    <button key={s} disabled={busy || !!open} title={_t("{0} daqiqa", t.minutes[s])} onClick={() => start(t.id, [s])} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 px-1 py-2 text-xs font-semibold transition hover:border-brand-200 hover:shadow-sm disabled:opacity-50">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${S.soft}`}><S.icon className="h-4 w-4" /></span>{S.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-7">
        <h2 className="text-lg font-extrabold">{_t("Rasmiy bepul testlar")}</h2>
        <p className="mb-3 text-sm text-slate-500">{_t("IELTS tashkilotchilarining o'z saytlarida ishlanadi, natijasi bu yerda saqlanmaydi.")}</p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {OFFICIAL.map(([n, d, u]) => <a key={u} href={u} target="_blank" rel="noreferrer" className="card flex items-start gap-2 p-4 transition hover:border-brand-200 hover:shadow-md"><span className="min-w-0 flex-1"><span className="block font-bold">{n}</span><span className="text-sm text-slate-500">{d}</span></span><ExternalLink className="h-4 w-4 shrink-0 text-slate-400" /></a>)}
        </div>
      </div>
      {past.length > 0 && (
        <div className="mt-7">
          <h2 className="mb-3 text-lg font-extrabold">{_t("Natijalarim")}</h2>
          <div className="space-y-2.5">
            {past.map((a) => (
              <Link key={a.id} to={`/mock/${a.id}`} className="card flex items-center gap-3 p-4 transition hover:border-brand-200 hover:shadow-md">
                <div className="min-w-0 flex-1"><div className="font-bold">{a.title}</div><div className="mb-2 text-xs text-slate-500">{timeAgo(a.finished_at)}</div><BandRow a={a} /></div>
                {a.status === 'pending' ? <Badge color="amber">{_t("tekshiruvda")}</Badge> : a.overall !== null && <div className="text-center"><div className="text-2xl font-extrabold text-brand-700">{fmtBand(a.overall)}</div><div className="text-[11px] font-semibold text-slate-500">Overall</div></div>}
                <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
              </Link>
            ))}
          </div>
        </div>
      )}
      <p className="mt-6 text-sm text-slate-500">{_t("Bu mashq uchun tuzilgan test, rasmiy IELTS emas. Band ballari taxminiy. Writing va Speaking javoblarini o'qituvchi baholaydi.")}</p>
    </div>
  );
}
