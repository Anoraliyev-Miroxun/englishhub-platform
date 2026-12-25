import { _t, dayMonth } from './i18n.js';
import { useEffect, useState, useCallback } from 'react';
import { api } from './api.js';

export function useApi(path, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    try {
      setData(await api(path));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load, setData };
}

/** Brauzer TTS — listening mashqlari uchun */
export function speak(text, { lang = 'en-GB', rate = 0.95, onend } = {}) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang?.startsWith('en'));
  if (v) u.voice = v;
  if (onend) u.onend = onend;
  window.speechSynthesis.speak(u);
  return true;
}
/** Insho so'zlari soni — server bilan bir xil hisob (faqat tinish belgisi so'z emas) */
export const countWords = (text) => String(text || '').split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length;
export const stopSpeaking = () => window.speechSynthesis?.cancel();

export function timeAgo(iso) {
  if (!iso) return '';
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z');
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return _t("hozirgina");
  if (s < 3600) return _t("{0} daq oldin", Math.floor(s / 60));
  if (s < 86400) return _t("{0} soat oldin", Math.floor(s / 3600));
  return dayMonth(d);
}
export const toDate = (iso) => new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z');
