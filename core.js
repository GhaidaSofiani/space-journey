// الأدوات والحالة المشتركة بين كل المشاهد
import { S, X, view, clearModes, RAD } from './space.js';

export const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
export const fmt = (x, d = 0) => x.toLocaleString('ar-EG', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
export const big = x => Math.round(x).toLocaleString('ar-EG');
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mod = (x, m) => ((x % m) + m) % m;
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const trip = $('#trip'), pins = $('#pins');

/* ما تحفظه الطالبة، في متصفحها فقط */
const KEY = 'journey-2';
export const D = { name: '', badge: '', trips: {}, pre: [], post: [], planet: { far: 1, tilt: 23, day: 24, water: 60, name: '' }, why: '', deep: {}, skip: {}, last: null, reports: [] };
try {
  const now = JSON.parse(localStorage.getItem(KEY)); if (now) Object.assign(D, now);
  else { const old = JSON.parse(localStorage.getItem('journey-day')); if (old) D.trips.day = { guess: old.guess ?? null, text: old.text || '', quiz: old.quiz || [], lab: old.lab || [], game: old.call || [], skip: {} }; }
} catch {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
export const T = id => D.trips[id] ??= { guess: null, text: '', quiz: [], lab: [], game: [], skip: {} };
export const count = a => a.filter(x => x !== undefined && x !== null).length;

/* الحركة: aim هو الوضع الذي يتجه إليه المشهد بهدوء */
export const R = { utc: 0, goal: 0, vel: 0, dragging: false, tick: () => {}, go: () => {}, mark: () => {} };
let aim = null;
export const aimAt = (o = {}) => { aim = { sunLon: 330, tilt: 16, star: 1, ...o }; for (const n of ['sun', 'moon', 'mercury', 'venus', 'planet', 'gen', 'earth']) aim[n] ??= { r: 0 }; };
aimAt();
export function flying() {
  const k = calm ? 1 : .07;
  for (const n of ['earth', 'sun', 'moon', 'mercury', 'venus', 'planet', 'gen']) for (const f in aim[n]) S[n][f] += (aim[n][f] - S[n][f]) * k;
  S.sunLon += (aim.sunLon - S.sunLon) * k; S.tilt += (aim.tilt - S.tilt) * k; S.star += (aim.star - S.star) * k;
  if (!R.dragging && Math.abs(R.vel) > .0005) { R.goal += R.vel; R.vel *= .94; }
  R.utc += (R.goal - R.utc) * (calm ? 1 : .2); S.utc = R.utc; R.tick();
}
export const place = (n, o) => Object.assign(S[n], o); // وضع فوري دون انتقال
export function resetScene() { R.tick = () => {}; R.vel = 0; R.dragging = false; clearModes(); for (const e of pins.children) e.style.opacity = 0; }

/* السحب على المشهد: يعيد المسافة أفقيًا وعموديًا بالبكسل */
export function dragOn(el, move, end = () => {}) {
  let x = 0, y = 0, on = false;
  el.onpointerdown = e => { on = R.dragging = true; x = e.clientX; y = e.clientY; R.vel = 0; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!on) return; move(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; };
  el.onpointerup = el.onpointercancel = () => { if (on) { on = R.dragging = false; end(); } };
}

/* أرقام المهام داخل المشهد: تنتقل الطالبة بينها بحرية */
export const nums = (label, cur, marks, n = 3) => `<div class="nums" role="group" aria-label="${label}"><span aria-hidden="true">${label}</span>${[...Array(n)].map((_, i) => `<button data-n="${i}" aria-label="${label} ${fmt(i + 1)}${marks[i] != null ? '، منجزة' : ''}" ${i === cur ? 'aria-current="step"' : ''} class="${marks[i] != null ? 'did' : ''}">${fmt(i + 1)}</button>`).join('')}</div>`;
export const onNums = (box, pick) => $$('[data-n]', box).forEach(b => b.onclick = () => { pick(+b.dataset.n); $('.nums [aria-current]', box)?.focus({ preventScroll: true }); });
const firstLeft = (a, n) => { for (let i = 0; i < n; i++) if (a[i] == null) return i; return 0; };

/* مهام متتابعة في صندوق النص. كل مهمة: ask وtip وdone، وextra(M) لأزرار إضافية وbind(M) لربطها */
export function missions(id, key, label, list, last) {
  const marks = T(id)[key], box = $('#said'), n = list.length;
  const M = {
    n: firstLeft(marks, n), note: '', hold: 0, redo: false, // redo: تعيد مهمة منجزة دون أن تفقد إنجازها
    get done() { return marks[M.n] != null && !M.redo; },
    show() {
      const m = list[M.n];
      box.innerHTML = `${nums(label, M.n, marks, n)}<h2>${m.ask}</h2>${M.top?.(M) || ''}<p aria-live="polite" class="${M.done ? 'ok' : ''}">${M.done ? m.done : M.note || m.tip}</p><div class="row">${M.done ? `<button class="go" id="nx">${M.n < n - 1 ? label + ' التالية' : last[0]}</button><button class="line" id="redo">أعيدي المحاولة</button>` : m.extra?.(M) || ''}</div>`;
      if (M.done) $('#redo').onclick = () => { M.pick(M.n, true); const h = $('h2', box); h.tabIndex = -1; h.focus({ preventScroll: true }); };
      if (M.done) $('#nx').onclick = () => { if (M.n === n - 1) return R.go(last[1]); M.pick(M.n + 1); const h = $('h2', box); h.tabIndex = -1; h.focus({ preventScroll: true }); };
      else m.bind?.(M, box);
      onNums(box, i => M.pick(i));
    },
    pick(i, redo = false) { M.n = i; M.note = ''; M.hold = 0; M.redo = M.wait = redo; M.onpick?.(i, redo); M.show(); },
    say(t) { M.note = t; if (!M.done) $('p', box).textContent = t; },
    win() { if (M.done) return; marks[M.n] = 1; M.hold = 0; M.redo = false; save(); R.mark(); M.show(); $('#nx').focus({ preventScroll: true }); },
    hit(yes) { if (!yes) M.wait = false; M.hold = yes && !M.wait ? M.hold + 1 : 0; if (!M.done && M.hold > 25) M.win(); } // تكتمل إذا ثبتت على الوضع الصحيح
  };
  return M;
}

export const photo = (f, cap, cls = '') => `<figure class="photo ${cls}"><img src="media/${f}.jpg" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
export { S, X, view, RAD };
