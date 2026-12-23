import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import {
  Home, BookOpen, MessageCircle, Languages, Trophy, Video, Library, LogOut, Users, ClipboardCheck, GraduationCap,
  Megaphone, LayoutGrid, BookMarked, BarChart3, Menu, X, UserCircle, Bell,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { ROLE_NAMES } from '../lib/levels.js';
import { getSocket } from '../lib/socket.js';
import { api } from '../lib/api.js';
import { Avatar, LevelBadge, Toast } from './ui.jsx';
import TranslatorWidget from './TranslatorWidget.jsx';

const NAV = {
  student: [
    { to: '/', label: 'Bosh sahifa', icon: Home, end: true },
    { to: '/course', label: 'Mening kursim', icon: BookOpen },
    { to: '/words', label: "Lug'atim", icon: BookMarked },
    { to: '/results', label: 'Natijalarim', icon: BarChart3 },
    { to: '/live', label: 'Jonli darslar', icon: Video },
    { to: '/chat', label: 'Chat', icon: MessageCircle, badge: true },
    { to: '/translator', label: 'Tarjimon', icon: Languages },
    { to: '/leaderboard', label: 'Reyting', icon: Trophy },
    { to: '/materials', label: 'Materiallar', icon: Library },
  ],
  teacher: [
    { to: '/', label: 'Bosh sahifa', icon: Home, end: true },
    { to: '/students', label: "O'quvchilarim", icon: Users },
    { to: '/review', label: 'Tekshirish', icon: ClipboardCheck },
    { to: '/lessons', label: 'Darslar dasturi', icon: GraduationCap },
    { to: '/live', label: 'Jonli darslar', icon: Video },
    { to: '/chat', label: 'Chat', icon: MessageCircle, badge: true },
    { to: '/announcements', label: "E'lonlar", icon: Megaphone },
    { to: '/materials', label: 'Materiallar va manbalar', icon: Library },
    { to: '/translator', label: 'Tarjimon', icon: Languages },
  ],
  admin: [
    { to: '/', label: 'Boshqaruv paneli', icon: LayoutGrid, end: true },
    { to: '/users', label: 'Foydalanuvchilar', icon: Users },
    { to: '/groups', label: 'Guruhlar', icon: GraduationCap },
    { to: '/review', label: 'Tekshirish', icon: ClipboardCheck },
    { to: '/lessons', label: 'Darslar dasturi', icon: BookOpen },
    { to: '/chat', label: 'Murojaatlar va chat', icon: MessageCircle, badge: true },
    { to: '/announcements', label: "E'lonlar", icon: Megaphone },
    { to: '/live', label: 'Jonli darslar', icon: Video },
    { to: '/materials', label: 'Materiallar', icon: Library },
    { to: '/leaderboard', label: 'Reyting', icon: Trophy },
  ],
};
NAV.superadmin = NAV.admin;

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [toast, setToast] = useState('');
  const loc = useLocation();
  const nav = useNavigate();
  const items = NAV[user.role] || NAV.student;

  const loadUnread = useCallback(() => api('/chat/unread').then((d) => setUnread(d.total)).catch(() => {}), []);

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    loadUnread();
    const s = getSocket();
    if (!s) return;
    const onMsg = (m) => {
      if (!loc.pathname.startsWith('/chat')) {
        setUnread((n) => n + 1);
        setToast(`💬 ${m.sender_name}: ${m.body.slice(0, 60)}`);
      }
    };
    const onNotify = (n) => setToast(`🔔 ${n.text}`);
    const onAnn = (a) => setToast(`📢 ${a.title}`);
    s.on('message:notify', onMsg);
    s.on('notify', onNotify);
    s.on('announcement', onAnn);
    return () => {
      s.off('message:notify', onMsg);
      s.off('notify', onNotify);
      s.off('announcement', onAnn);
    };
  }, [loc.pathname, loadUnread]);

  useEffect(() => { if (loc.pathname.startsWith('/chat')) setUnread(0); }, [loc.pathname]);

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <img src="/favicon.svg" className="h-10 w-10" alt="" />
        <div>
          <div className="text-lg font-extrabold tracking-tight text-slate-900">EnglishHub</div>
          <div className="text-xs font-medium text-slate-400">Online English Academy</div>
        </div>
      </div>
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25' : 'text-slate-600 hover:bg-slate-100'}`
            }
          >
            <it.icon className="h-5 w-5" />
            <span className="flex-1">{it.label}</span>
            {it.badge && unread > 0 && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">{unread}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 rounded-2xl bg-slate-50 p-3">
        <button onClick={() => nav('/profile')} className="flex w-full items-center gap-3 text-left">
          <Avatar name={user.name} size={38} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold">{user.name}</div>
            <div className="text-xs text-slate-500">{ROLE_NAMES[user.role]}</div>
          </div>
        </button>
        <button onClick={logout} className="btn-ghost mt-2 w-full justify-start px-2 py-2 text-rose-600 hover:bg-rose-50">
          <LogOut className="h-4 w-4" /> Chiqish
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full">
      <aside className="hidden w-72 shrink-0 border-r border-slate-200/70 bg-white lg:block">{Sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>{Sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
          <button className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Menyu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <img src="/favicon.svg" className="h-7 w-7" alt="" />
            <span className="font-extrabold">EnglishHub</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {user.role === 'student' && (
              <div className="hidden items-center gap-3 sm:flex">
                <LevelBadge level={user.level} />
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">🔥 {user.streak || 0} kun</span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">⭐ {user.xp || 0} XP</span>
              </div>
            )}
            <button className="btn-ghost relative p-2" onClick={() => nav('/chat')} aria-label="Xabarlar">
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />}
            </button>
            <button className="btn-ghost p-1.5" onClick={() => nav('/profile')} aria-label="Profil">
              <UserCircle className="h-6 w-6" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className={`mx-auto w-full ${loc.pathname.startsWith('/chat') ? 'max-w-7xl p-0 sm:p-4 lg:p-6' : 'max-w-7xl px-4 py-6 lg:px-8 lg:py-8'}`}>
            <Outlet />
          </div>
        </main>
      </div>
      {!loc.pathname.startsWith('/translator') && <TranslatorWidget />}
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
