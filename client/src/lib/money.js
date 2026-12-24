import { _t } from './i18n.js';
export const som = (n) => _t("{0} so'm", Math.round(n || 0).toLocaleString('ru-RU').replace(/,/g, ' '));
export const num = (n) => Math.round(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
export const EXCHANGE_STATUS = {
  pending: ['amber', _t("Ko'rib chiqilmoqda")],
  approved: ['green', _t("To'lovga o'tkazildi")],
  rejected: ['red', _t("Rad etildi")],
  cancelled: ['slate', _t("Bekor qilindi")],
};
