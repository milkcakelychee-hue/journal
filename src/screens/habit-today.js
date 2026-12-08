// Habit วันนี้ บนหน้าวันนี้ (บลูขอ 8 ธ.ค. 2569) · รายการนิสัยที่วันนี้ต้องทำ แตะติ๊กได้เลย · ลูกศร = หน้า Habit เต็ม
import { getData, update } from '../store.js';
import { todayKey, fromKey, toKey, addDays } from '../lib/date-th.js';
import { isDue } from './side-habit.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 L10 17 L19 7.5"/></svg>';
const CHEVRON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 6 L15.5 12 L9.5 18"/></svg>';
const MAX = 5;

// วันนี้ต้องทำไหม = ตามความถี่ที่ตั้งไว้ (isDue): เลือกวันเอง → เฉพาะวันนั้น · วันเว้นวัน → ตามรอบ · สัปดาห์ละกี่วัน (ไม่กำหนดวัน) → แสดงทุกวัน (บลูขอ 8 ธ.ค. 2569)
const dueToday = (d, h, k) => isDue(h, k);
// กล่องเล็ก 7 วันย้อนหลัง (รวมวันนี้): ทำแล้ว = สีนิสัย · ต้องทำแต่ไม่ได้ทำ = ขีดเฉียง · ไม่ต้องทำ = ว่าง
function last7(d, h, k) {
  const t = fromKey(k);
  return `<span class="ht-7" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => {
    const kk = toKey(addDays(t, i - 6)), dn = !!d.habitLog[h.id]?.[kk], due = isDue(h, kk);
    const st = dn ? `background:${h.color}` : due && kk < k && h.freq?.kind !== 'weekly' ? `background:repeating-linear-gradient(135deg, ${h.color} 0 1px, transparent 1px 3px);opacity:.55` : '';
    return `<i${kk === k ? ' class="t"' : ''}${st ? ` style="${st}"` : ''}></i>`;
  }).join('')}</span>`;
}

export function renderHabitToday() {
  const d = getData(), k = todayKey(), list = d.habits.filter(h => dueToday(d, h, k));
  if (!list.length) return '';
  const done = list.filter(h => d.habitLog[h.id]?.[k]).length;
  const rows = list.slice(0, MAX).map(h => {
    const on = !!d.habitLog[h.id]?.[k], quit = h.type === 'quit';
    return `<div class="ht-row${on ? ' done' : ''}"><span class="ht-dot" style="background:${h.color}"></span><span class="ht-name">${esc(h.name)}${quit ? '<span class="ht-q">อยากเลิก</span>' : ''}</span>
      ${last7(d, h, k)}<button type="button" class="hb-chk" role="checkbox" aria-checked="${on}" aria-label="${esc(h.name)} ${quit ? 'วันนี้ไม่ได้ทำ' : 'ทำวันนี้แล้ว'}" data-ht-toggle="${h.id}">${on ? `<span class="on" style="background:${h.color}">${CHECK}</span>` : '<span></span>'}</button></div>`;
  }).join('');
  return `<section class="ht">
    <div class="sec-head"><h2 class="h-sec">Habit วันนี้ <span class="ht-cnt">${done}/${list.length}</span></h2>
      <a href="#sides/habit/today" class="sec-more" aria-label="ดู Habit ทั้งหมด" data-go="habit">${CHEVRON}</a></div>
    <div class="card ht-card">${rows}${list.length > MAX ? `<a href="#sides/habit/today" class="ht-more" data-go="habit">ดูทั้งหมด (${list.length})</a>` : ''}</div>
  </section>`;
}

export function bindHabitToday(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-ht-toggle]'); if (!b) return;
    const id = b.dataset.htToggle, k = todayKey();
    update(dd => { const log = dd.habitLog[id] ||= {}; if (log[k]) delete log[k]; else log[k] = true; });
    const sec = root.querySelector('.ht'); if (sec) sec.outerHTML = renderHabitToday();
  });
}
