import { _t, _s, locale } from '../lib/i18n.js';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Send, Users, MessageCircle, LifeBuoy, Globe2, ArrowLeft, Trash2, Languages, Search } from 'lucide-react';
import { api } from '../lib/api.js';
import { getSocket } from '../lib/socket.js';
import { useAuth } from '../lib/auth.jsx';
import { timeAgo, toDate } from '../lib/hooks.js';
import { ROLE_NAMES } from '../lib/levels.js';
import { Avatar, Spinner, Empty } from '../components/ui.jsx';

const TYPE_ICON = { general: Globe2, group: Users, dm: MessageCircle, support: LifeBuoy };
const TYPE_COLOR = { general: 'bg-sky-500', group: 'bg-violet-500', support: 'bg-amber-500' };

export default function Chat() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [active, setActive] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [typing, setTyping] = useState('');
  const [online, setOnline] = useState(new Set());
  const [filter, setFilter] = useState('');
  const [translations, setTranslations] = useState({});
  const bottom = useRef();
  const typingTimer = useRef();

  const loadRooms = useCallback(() => api('/chat/rooms').then((l) => setRooms(l.map((r) => ({ ...r, title: r.type === 'dm' ? r.title : _s(r.title), subtitle: _s(r.subtitle) })))), []);
  useEffect(() => { loadRooms(); }, [loadRooms]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    s.emit('presence:list', (ids) => setOnline(new Set(ids)));
    const onNew = (m) => {
      setMsgs((prev) => (m.room === activeRef.current ? [...prev, m] : prev));
      if (m.room === activeRef.current) api(`/chat/rooms/${encodeURIComponent(m.room)}/read`, { method: 'POST' }).catch(() => {});
      loadRooms();
    };
    const onNotify = () => loadRooms();
    const onDel = ({ id }) => setMsgs((prev) => prev.filter((m) => m.id !== id));
    const onTyping = ({ room, name }) => {
      if (room !== activeRef.current) return;
      setTyping(name);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => setTyping(''), 2500);
    };
    const onPresence = ({ userId, online: on }) => setOnline((prev) => { const n = new Set(prev); on ? n.add(userId) : n.delete(userId); return n; });
    s.on('message:new', onNew);
    s.on('message:notify', onNotify);
    s.on('message:deleted', onDel);
    s.on('typing', onTyping);
    s.on('presence', onPresence);
    return () => {
      s.off('message:new', onNew); s.off('message:notify', onNotify); s.off('message:deleted', onDel); s.off('typing', onTyping); s.off('presence', onPresence);
    };
  }, [loadRooms]);

  const activeRef = useRef(null);
  const open = async (room) => {
    activeRef.current = room.room;
    setActive(room);
    setLoadingMsgs(true);
    setMsgs([]);
    getSocket()?.emit('room:join', room.room);
    try {
      setMsgs(await api(`/chat/rooms/${encodeURIComponent(room.room)}/messages`));
    } finally {
      setLoadingMsgs(false);
    }
    setRooms((rs) => rs.map((r) => (r.room === room.room ? { ...r, unread: 0 } : r)));
  };

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length]);

  const send = (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || !active) return;
    getSocket()?.emit('message:send', { room: active.room, body }, (r) => r?.error && alert(_s(r.error)));
    setText('');
  };

  const translate = async (m) => {
    if (translations[m.id]) return setTranslations((t) => ({ ...t, [m.id]: undefined }));
    const r = await api('/tools/translate', { method: 'POST', body: { q: m.body, from: 'auto', to: 'uz' } });
    setTranslations((t) => ({ ...t, [m.id]: r.text }));
  };

  const canDelete = (m) => m.sender_id === user.id || ['admin', 'superadmin'].includes(user.role) || (user.role === 'teacher' && active?.type === 'group');
  const shown = rooms.filter((r) => r.title.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="card flex h-[calc(100dvh-8.25rem)] overflow-hidden rounded-none sm:h-[calc(100dvh-10rem)] sm:rounded-2xl lg:h-[calc(100vh-7rem)]">
      <div className={`w-full shrink-0 flex-col border-r border-slate-100 sm:w-80 ${active ? 'hidden sm:flex' : 'flex'}`}>
        <div className="border-b border-slate-100 p-4">
          <div className="mb-3 text-lg font-extrabold">{_t("Suhbatlar")}</div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder={_t("Qidirish...")} value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
        </div>
        <div className="scrollbar-thin flex-1 overflow-y-auto p-2">
          {shown.map((r) => {
            const I = TYPE_ICON[r.type];
            return (
              <button key={r.room} onClick={() => open(r)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${active?.room === r.room ? 'bg-brand-50' : 'hover:bg-slate-50'}`}>
                <div className="relative">
                  {r.type === 'dm' ? <Avatar name={r.title} size={44} /> : <div className={`flex h-11 w-11 items-center justify-center rounded-full text-white ${TYPE_COLOR[r.type]}`}><I className="h-5 w-5" /></div>}
                  {r.peer && online.has(r.peer.id) && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold">{r.title}</span>
                    {r.last && <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(r.last.created_at)}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex-1 truncate text-xs text-slate-500">{r.last ? `${r.last.sender_name.split(' ')[0]}: ${r.last.body}` : r.subtitle}</span>
                    {r.unread > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">{r.unread}</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`min-w-0 flex-1 flex-col ${active ? 'flex' : 'hidden sm:flex'}`}>
        {!active ? (
          <div className="flex flex-1 items-center justify-center"><Empty icon={MessageCircle} title={_t("Suhbatni tanlang")} text={_t("O'qituvchingiz, guruhingiz yoki administratsiya bilan yozishing. Umumiy chatda boshqa o'quvchilar bilan ingliz tilida muloqot qiling!")} /></div>
        ) : (
          <>
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <button className="btn-ghost p-2 sm:hidden" onClick={() => { setActive(null); activeRef.current = null; }}><ArrowLeft className="h-5 w-5" /></button>
              {active.type === 'dm' ? <Avatar name={active.title} size={40} /> : <div className={`flex h-10 w-10 items-center justify-center rounded-full text-white ${TYPE_COLOR[active.type]}`}>{(() => { const I = TYPE_ICON[active.type]; return <I className="h-5 w-5" />; })()}</div>}
              <div className="min-w-0">
                <div className="truncate font-bold">{active.title}</div>
                <div className="truncate text-xs text-slate-500">{typing ? _t("{0} yozmoqda…", typing) : active.peer ? (online.has(active.peer.id) ? _t("🟢 Onlayn") : active.subtitle) : active.subtitle}</div>
              </div>
            </div>
            <div className="scrollbar-thin flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-4">
              {loadingMsgs && <div className="flex justify-center"><Spinner /></div>}
              {!loadingMsgs && msgs.length === 0 && <div className="py-10 text-center text-sm text-slate-400">{_t("Hali xabarlar yo'q. Birinchi bo'lib yozing! ✍️")}</div>}
              {msgs.map((m, i) => {
                const mine = m.sender_id === user.id;
                const showName = !mine && (i === 0 || msgs[i - 1].sender_id !== m.sender_id) && active.type !== 'dm';
                return (
                  <div key={m.id} className={`group flex gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                    {!mine && active.type !== 'dm' && <div className="w-8">{showName && <Avatar name={m.sender_name} size={32} />}</div>}
                    <div className={`max-w-[78%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                      {showName && <div className="mb-0.5 ml-1 text-xs font-semibold text-slate-500">{m.sender_name} {m.sender_role !== 'student' && <span className="text-brand-600">· {ROLE_NAMES[m.sender_role]}</span>}</div>}
                      <div className={`rounded-2xl px-3.5 py-2 text-[15px] shadow-sm ${mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-white text-slate-800'}`}>
                        <div className="whitespace-pre-wrap break-words">{m.body}</div>
                        {translations[m.id] && <div className={`mt-1 border-t pt-1 text-sm ${mine ? 'border-white/20 text-white/85' : 'border-slate-100 text-slate-500'}`}>🇺🇿 {translations[m.id]}</div>}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 px-1 text-[11px] text-slate-400">
                        {toDate(m.created_at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                        <button onClick={() => translate(m)} className="opacity-0 transition hover:text-brand-600 group-hover:opacity-100" title={_t("Tarjima")}><Languages className="h-3.5 w-3.5" /></button>
                        {canDelete(m) && <button onClick={() => api(`/chat/messages/${m.id}`, { method: 'DELETE' })} className="opacity-0 transition hover:text-rose-600 group-hover:opacity-100" title={_t("O'chirish")}><Trash2 className="h-3.5 w-3.5" /></button>}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottom} />
            </div>
            <form onSubmit={send} className="flex items-end gap-2 border-t border-slate-100 p-3">
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); getSocket()?.emit('typing', { room: active.room }); }}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }}
                rows={1}
                placeholder={active.type === 'general' ? 'Write in English… 🇬🇧' : _t("Xabar yozing…")}
                className="input max-h-32 resize-none"
              />
              <button className="btn-primary h-[42px] w-[42px] shrink-0 p-0" disabled={!text.trim()}><Send className="h-4 w-4" /></button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
