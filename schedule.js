'use strict';
(() => {
  const year = 2026;
  const hour = day => Number(day) === 31 ? '23:00' : '00:00';
  const opensAt = day => Date.parse(`${year}-12-${String(day).padStart(2, '0')}T${hour(day)}:00+03:00`);
  const available = (day, now = Date.now()) => Number.isInteger(Number(day)) && Number(day) >= 1 && Number(day) <= 31 && now >= opensAt(Number(day));
  const count = (now = Date.now()) => Array.from({length: 31}, (_, i) => i + 1).filter(day => available(day, now)).length;
  const label = day => `${day} декабря ${year} года в ${hour(day)} по Москве`;
  window.GameSchedule = Object.freeze({year, timeZone: 'Europe/Moscow', opensAt, available, count, label});
})();
