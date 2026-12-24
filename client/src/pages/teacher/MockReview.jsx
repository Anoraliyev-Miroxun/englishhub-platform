import { _t } from '../../lib/i18n.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, ChevronRight } from 'lucide-react';
import { useApi, timeAgo } from '../../lib/hooks.js';
import { PageHeader, PageLoader, Avatar, Tabs, Empty } from '../../components/ui.jsx';
import { fmtBand } from '../../components/mock.jsx';
import { BandRow } from '../student/Mock.jsx';

export default function MockReview() {
  const [tab, setTab] = useState('pending');
  const { data, loading, error } = useApi(`/mock/review?status=${tab}`, [tab]);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader icon={Award} title="IELTS Mock" subtitle={_t("O'quvchilarning mock natijalari: Writing va Speaking'ni siz baholaysiz")} />
      <div className="mb-5"><Tabs tabs={[{ id: 'pending', label: _t("Tekshirish kerak") }, { id: 'done', label: _t("Tayyor natijalar") }]} value={tab} onChange={setTab} /></div>
      {error ? <div className="card p-6 text-rose-600">{error}</div> : loading || !data ? <PageLoader /> : data.length === 0 ? <div className="card"><Empty title={tab === 'pending' ? _t("Tekshiriladigan test yo'q") : _t("Hali natija yo'q")} text={_t("O'quvchi mock test topshirganda shu yerda ko'rinadi.")} /></div> : (
        <div className="space-y-2.5">{data.map((a) => (
          <Link key={a.id} to={`/mock/${a.id}`} className="card flex items-center gap-3 p-4 transition hover:border-brand-200 hover:shadow-md">
            <Avatar name={a.student_name} size={42} />
            <div className="min-w-0 flex-1"><div className="font-bold">{a.student_name}</div><div className="mb-2 text-xs text-slate-500">{[a.group_name, a.title, timeAgo(a.finished_at)].filter(Boolean).join(' · ')}</div><BandRow a={a} /></div>
            {a.overall !== null && <div className="text-center"><div className="text-2xl font-extrabold text-brand-700">{fmtBand(a.overall)}</div><div className="text-[11px] font-semibold text-slate-500">Overall</div></div>}
            <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
          </Link>
        ))}</div>
      )}
    </div>
  );
}
