import LangSwitch from './LangSwitch.jsx';
import { _t, _s } from '../lib/i18n.js';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import {
  Home, BookOpen, MessageCircle, Languages, Trophy, Video, Library, LogOut, Users, ClipboardCheck, NotebookPen, GraduationCap,
  Megaphone, Coins, ClipboardList, CalendarDays, LayoutGrid, BookMarked, BarChart3, Menu, X, UserCircle, Bell, Award,
} from 'lucide-react';
import { useAuth } from '../lib/auth.jsx';
import { ROLE_NAMES } from '../lib/levels.js';
import { getSocket } from '../lib/socket.js';
import { api } from '../lib/api.js';
import { Avatar, LevelBadge, Toast } from './ui.jsx';
import TranslatorWidget from './TranslatorWidget.jsx';
import { syncBackButton } from '../lib/telegram.js';

const NAV = {
  student: [
    { to: '/', label: _t("Bosh sahifa"), icon: Home, end: true },
    { to: '/course', label: _t("Mening kursim"), icon: BookOpen },
    { to: '/tasks', label: _t("Vazifalar"), icon: ClipboardList },
    { to: '/mock', label: 'IELTS Mock', icon: Award },
    { to: '/words', label: _t("Lug'atim"), icon: BookMarked },
    { to: '/results', label: _t("Natijalarim"), icon: BarChart3 },
    { to: '/live', label: _t("Jonli darslar"), icon: Video, section: _t("Muloqot") },
    { to: '/chat', label: _t("Chat"), icon: MessageCircle, badge: true },
    { to: '/translator', label: _t("Tarjimon"), icon: Languages, section: _t("Vositalar") },
    { to: '/leaderboard', label: _t("Reyting"), icon: Trophy },
    { to: '/rewards', label: _t("Ballarim"), icon: Coins },
    { to: '/materials', label: _t("Materiallar"), icon: Library },
  ],
  teacher: [
    { to: '/', label: _t("Bosh sahifa"), icon: Home, end: true },
    { to: '/students', label: _t("O'quvchilarim"), icon: Users },
    { to: '/plan', label: _t("Guruh dasturi"), icon: CalendarDays },
    { to: '/assignments', label: _t("Vazifalar yaratish"), icon: ClipboardList },
    { to: '/homework', label: _t("Uy vazifalari"), icon: NotebookPen },
    { to: '/review', label: _t("Tekshirish"), icon: ClipboardCheck },
    { to: '/mock', label: 'IELTS Mock', icon: Award },
    { to: '/leaderboard', label: _t("Reyting"), icon: Trophy },
    { to: '/lessons', label: _t("Darslar dasturi"), icon: GraduationCap },
    { to: '/live', label: _t("Jonli darslar"), icon: Video, section: _t("Muloqot") },
    { to: '/chat', label: _t("Chat"), icon: MessageCircle, badge: true },
    { to: '/announcements', label: _t("E'lonlar"), icon: Megaphone },
    { to: '/materials', label: _t("Materiallar va manbalar"), icon: Library, section: _t("Vositalar") },
    { to: '/translator', label: _t("Tarjimon"), icon: Languages },
  ],
  admin: [
    { to: '/', label: _t("Boshqaruv paneli"), icon: LayoutGrid, end: true },
    { to: '/users', label: _t("Foydalanuvchilar"), icon: Users, section: _t("Boshqaruv") },
    { to: '/groups', label: _t("Guruhlar"), icon: GraduationCap },
    { to: '/exchanges', label: _t("Ball almashtirish"), icon: Coins },
    { to: '/plan', label: _t("Guruh dasturi"), icon: CalendarDays, section: _t("O'quv jarayoni") },
    { to: '/assignments', label: _t("Vazifalar"), icon: ClipboardList },
    { to: '/homework', label: _t("Uy vazifalari"), icon: NotebookPen },
    { to: '/review', label: _t("Tekshirish"), icon: ClipboardCheck },
    { to: '/mock', label: 'IELTS Mock', icon: Award },
    { to: '/leaderboard', label: _t("Reyting"), icon: Trophy },
    { to: '/lessons', label: _t("Darslar dasturi"), icon: BookOpen },
    { to: '/chat', label: _t("Murojaatlar va chat"), icon: MessageCircle, badge: true, section: _t("Muloqot") },
    { to: '/announcements', label: _t("E'lonlar"), icon: Megaphone },
    { to: '/live', label: _t("Jonli darslar"), icon: Video },
    { to: '/materials', label: _t("Materiallar"), icon: Library },
  ],
};
NAV.superadmin = NAV.admin;

// Mobil pastki navigatsiya (5 ta asosiy bo'lim)
const BOTTOM = {
  student: ['/', '/course', '/tasks', '/chat', '/leaderboard'],
  teacher: ['/', '/plan', '/assignments', '/homework', '/chat'],
  admin: ['/', '/users', '/groups', '/chat', '/review'],
};
BOTTOM.superadmin = BOTTOM.admin;
const SHORT = { '/': _t("Asosiy"), '/course': _t("Kurs"), '/chat': _t("Chat"), '/words': _t("Lug'at"), '/leaderboard': _t("Reyting"), '/students': _t("O'quvchilar"), '/review': _t("Tekshirish"), '/homework': _t("Natijalar"), '/tasks': _t("Vazifalar"), '/assignments': _t("Vazifalar"), '/plan': _t("Dastur"), '/lessons': _t("Darslar"), '/users': _t("Odamlar"), '/groups': _t("Guruhlar") };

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
  useEffect(() => syncBackButton(loc.pathname, () => nav(-1)), [loc.pathname, nav]);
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
    const onNotify = (n) => setToast(`🔔 ${_s(n.text)}`);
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
        <img src="/logo-mark.webp" className="h-10 w-auto shrink-0" alt="" />
        <div>
          <div className="text-lg font-extrabold tracking-tight text-[#050b4a]">English<span className="text-[#5b0be0]">Hub</span></div>
          <div className="text-xs font-medium text-slate-400">Learn • Practice • Speak</div>
        </div>
      </div>
      <nav className="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
        {items.map((it) => (
          <div key={it.to}>
          {it.section && <div className="px-3 pb-1.5 pt-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">{it.section}</div>}
          <NavLink
            to={it.to}
            end={it.end}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-md shadow-brand-600/25' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
            }
          >
            <it.icon className="h-5 w-5" />
            <span className="flex-1">{it.label}</span>
            {it.badge && unread > 0 && <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">{unread}</span>}
          </NavLink>
          </div>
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
          <LogOut className="h-4 w-4" />{_t(" Chiqish")}</button>
      </div>
    </div>
  );

  return (
    <div className="flex h-full">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 bg-white lg:block xl:w-72">{Sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>{Sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
          <button className="btn-ghost p-2 lg:hidden" onClick={() => setOpen(true)} aria-label={_t("Menyu")}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <img src="/logo-mark.webp" className="h-8 w-auto" alt="" />
            <span className="font-extrabold text-[#050b4a]">English<span className="text-[#5b0be0]">Hub</span></span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            {user.role === 'student' && (
              <div className="hidden items-center gap-3 sm:flex">
                <LevelBadge level={user.level} />
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">{_t("🔥 {0} kun", user.streak || 0)}</span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">⭐ {user.xp || 0} XP</span>
              </div>
            )}
            <LangSwitch />
            <button className="btn-ghost relative p-2" onClick={() => nav('/chat')} aria-label={_t("Xabarlar")}>
              <Bell className="h-5 w-5" />
              {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />}
            </button>
            <button className="btn-ghost p-1.5" onClick={() => nav('/profile')} aria-label={_t("Profil")}>
              <UserCircle className="h-6 w-6" />
            </button>
          </div>
        </header>
        <main className="app-bg flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className={`mx-auto w-full ${loc.pathname.startsWith('/chat') ? 'max-w-7xl p-0 sm:p-4 lg:p-6' : 'max-w-7xl px-4 py-6 lg:px-8 lg:py-8'}`}>
            <Outlet />
          </div>
        </main>
      </div>
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur lg:hidden">
        <div className="grid grid-cols-5">
          {(BOTTOM[user.role] || BOTTOM.student).map((to) => {
            const it = items.find((x) => x.to === to);
            if (!it) return null;
            return (
              <NavLink key={to} to={to} end={it.end} className={({ isActive }) => `relative flex flex-col items-center gap-0.5 py-2.5 text-[10.5px] font-semibold ${isActive ? 'text-brand-600' : 'text-slate-500'}`}>
                {({ isActive }) => (
                  <>
                    {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-600" />}
                    <it.icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.4 : 2} />
                    <span className="max-w-full truncate px-1">{SHORT[to] || it.label}</span>
                    {it.badge && unread > 0 && <span className="absolute right-[26%] top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
      {!loc.pathname.startsWith('/translator') && !loc.pathname.startsWith('/chat') && !loc.pathname.startsWith('/mock/') && !loc.pathname.startsWith('/level-exam/') && !/^\/assignments\/(new|\d+\/edit)/.test(loc.pathname) && <TranslatorWidget />}
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
