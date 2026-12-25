// المشاهد التي تتكرر في كل رحلة: التوقع بالاختيار، والشرح، والأسئلة، والصفحة المستعادة
import { $, $$, D, T, R, S, save, esc, fmt, trip, aimAt, nums, onNums, photo, view } from './core.js';
import { QUIZ, HINT } from './quiz.js';

/* توقع بقائمة خيارات فوق المشهد */
export function predict(id, { h, sub = '', opts, cls = '', extra = '' }) {
  trip.innerHTML = `${extra}<div class="say full ${cls}"><h2>${h}</h2>${sub ? `<p>${sub}</p>` : ''}<div class="ans">${opts.map((o, i) => `<button data-g="${i}" ${T(id).guess === i ? 'aria-pressed="true"' : ''}>${o}</button>`).join('')}</div></div>`;
  onGuess(id);
}
export const onGuess = id => { const g = T(id).guess; if (g !== null) { const p = document.createElement('p'); p.className = 'recall'; p.innerHTML = `توقعك السابق: <b>${$(`[data-g="${g}"]`, trip).textContent}</b>. ${R.finished(id, 'lab') ? 'اختبرتِه في التجربة، ويمكنك أن تختاري من جديد.' : 'يمكنك تغييره، ثم اختبريه في التجربة.'}`; ($('.say', trip) || trip).append(p); } $$('[data-g]', trip).forEach(b => b.onclick = () => { T(id).guess = +b.dataset.g; save(); R.go('lab'); }); };

export function explain(id, { h, ask, react, ph, hints, media = '' }) {
  const t = T(id); let k = 0;
  trip.innerHTML = `${media}<div class="say full"><h2>${h}</h2><p>${t.guess === null ? '' : react[t.guess]}</p><label for="why">${ask}</label><textarea id="why" placeholder="${ph}">${esc(t.text)}</textarea><div class="row"><button class="go" id="nx">احفظي شرحي</button><button class="line" id="hint">أحتاج تلميحًا</button></div><p id="tip" aria-live="polite"></p></div>`;
  const a = $('#why'), nx = $('#nx'), chk = () => nx.disabled = !a.value.trim(); chk();
  a.oninput = () => { t.text = a.value.slice(0, 1200); chk(); save(); R.mark(); };
  $('#hint').onclick = e => { $('#tip').textContent = hints[k++]; $('#tip').scrollIntoView({ block: 'nearest' }); if (k === hints.length) e.target.remove(); };
  nx.onclick = () => R.go('game');
}

// الإجابة الخاطئة يتبعها تلميح ومحاولة جديدة، ولا يُكشف الصحيح إلا إذا طلبته
export function quiz(id, media = '') {
  const t = T(id), Q = QUIZ[id], shown = {}; let i = Math.max(0, Q.findIndex((_, j) => t.quiz[j] == null)), redo = false;
  const show = () => {
    const z = Q[i], got = redo ? null : t.quiz[i] ?? null, ok = got === z.ok, open = got !== null && (ok || shown[i]), next = i < Q.length - 1 ? 'السؤال التالي' : 'افتحي الصفحة';
    trip.innerHTML = `${media}<div class="say full">${nums('السؤال', i, t.quiz)}<h2 class="q">${z.q}</h2><div class="ans">${z.a.map((a, j) => `<button data-a="${j}" ${got === null ? '' : 'disabled'} class="${got === null ? '' : open && j === z.ok ? 'right' : j === got ? 'wrong' : ''}">${a}</button>`).join('')}</div>${got === null ? '' : `<p role="status">${ok ? `أحسنتِ. ${z.why} في كتابك ص ${z.page}.` : open ? `${z.why} في كتابك ص ${z.page}.` : `ليست هذه. ${HINT[z.id]}`}</p><div class="row">${ok ? `<button class="go" id="nx">${next}</button><button class="line" id="redo">أعيدي المحاولة</button>` : `<button class="go" id="redo">حاولي مرة أخرى</button>${open ? '' : '<button class="line" id="tell">اعرضي الإجابة</button>'}<button class="line" id="nx">${next}</button>`}</div>`}</div>`;
    $$('[data-a]', trip).forEach(b => b.onclick = () => { t.quiz[i] = +b.dataset.a; redo = false; delete shown[i]; save(); R.mark(); show(); $('.row .go', trip).focus({ preventScroll: true }); });
    if (got !== null) {
      $('#nx').onclick = () => { if (i === Q.length - 1) return R.go('piece'); i++; show(); };
      $('#redo').onclick = () => { redo = true; show(); $('[data-a]', trip).focus({ preventScroll: true }); };
      if ($('#tell')) $('#tell').onclick = () => { shown[i] = true; show(); $('#nx').focus({ preventScroll: true }); };
    }
    onNums(trip, j => { i = j; redo = false; show(); });
  };
  show();
}

const ORDINAL = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'];
export function piece(id, { facts, media = '', credit, steps }) {
  const left = steps.slice(0, 5).filter(([k]) => !R.finished(id, k));
  if (left.length) {
    trip.innerHTML = `<div class="say full"><h2>الصفحة ما زالت ناقصة</h2><p>بقي لك ما يلي حتى تعود إلى سجل الأرض. ابدئي بأيها شئتِ.</p><div class="ans">${left.map(([k, n]) => `<button data-s="${k}" class="${T(id).skip[k] ? 'late' : ''}">${n}${T(id).skip[k] ? '<small>تجاوزتِه</small>' : ''}</button>`).join('')}</div></div>`;
    $$('[data-s]', trip).forEach(b => b.onclick = () => R.go(b.dataset.s)); return false;
  }
  const n = R.pages();
  trip.innerHTML = `${media}<div class="say full"><h2>عادت الصفحة ${ORDINAL[n - 1]} إلى سجل الأرض</h2><ul class="facts">${facts.map(f => `<li>${f}</li>`).join('')}</ul>${T(id).text ? `<p>وبخطّك أنتِ: «${esc(T(id).text)}»</p>` : ''}<div class="row"><button class="go" id="more">${n === 6 ? 'المهمة الختامية' : 'الرحلة التالية'}</button><button class="line" data-more="videos">مقاطع الرحلة</button><button class="line" data-more="arena">ألعابها</button><button class="line" id="again">أعيدي الرحلة</button></div><p class="credit">${credit}</p></div>`;
  $('#more').onclick = () => n === 6 ? R.go('design', 'final') : R.nextTrip();
  $$('[data-more]', trip).forEach(b => b.onclick = () => { R.focus = id; R.go('all', b.dataset.more); });
  $('#again').onclick = () => { Object.assign(T(id), { quiz: [], lab: [], game: [], guess: null }); save(); R.go('puzzle'); };
  return true;
}
