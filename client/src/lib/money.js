export const som = (n) => `${Math.round(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ')} so'm`;
export const num = (n) => Math.round(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
export const EXCHANGE_STATUS = {
  pending: ['amber', "Ko'rib chiqilmoqda"],
  approved: ['green', "To'lovga o'tkazildi"],
  rejected: ['red', 'Rad etildi'],
  cancelled: ['slate', 'Bekor qilindi'],
};
