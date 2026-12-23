// Telegram Mini App integratsiyasi. Oddiy brauzerda hech narsa qilmaydi.
export const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
export const isTelegram = !!tg?.initData;

export function initTelegram() {
  if (!isTelegram) return;
  document.documentElement.classList.add('tg-app');
  try {
    tg.ready();
    tg.expand();
    tg.setHeaderColor?.('#ffffff');
    tg.setBackgroundColor?.('#f6f7fb');
    tg.disableVerticalSwipes?.();
  } catch {}
  // target=_blank havolalarni Telegram brauzerida ochish
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[target="_blank"]');
    if (!a?.href) return;
    e.preventDefault();
    tg.openLink(a.href);
  });
}

// Tashqi havolalar (Jitsi, manbalar) Telegram ichida to'g'ri ochilishi uchun
export function openExternal(url) {
  if (isTelegram) tg.openLink(url);
  else window.open(url, '_blank', 'noopener');
}

// Telegram'ning "Orqaga" tugmasi: bosh sahifadan boshqa joyda ko'rinadi
export function syncBackButton(pathname, goBack) {
  if (!isTelegram || !tg.BackButton) return () => {};
  if (pathname === '/') { tg.BackButton.hide(); return () => {}; }
  tg.BackButton.show();
  tg.BackButton.onClick(goBack);
  return () => tg.BackButton.offClick(goBack);
}
