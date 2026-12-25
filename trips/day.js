// رحلة الليل والنهار
import { $, $$, R, S, T, view, RAD, fmt, clamp, mod, calm, trip, pins, aimAt, dragOn, missions, photo, place } from '../core.js';
import { project } from '../space.js';
import { explain, quiz, piece, onGuess } from '../common.js';

// الاسم، الطول، العرض، فرق الساعة عن جرينتش بالتوقيت الشتوي
const CITIES = { riyadh: ['الرياض', 46.7, 24.7, 3], tokyo: ['طوكيو', 139.7, 35.7, 9], jakarta: ['جاكرتا', 106.8, -6.2, 7], london: ['لندن', -.1, 51.5, 0], newyork: ['نيويورك', -74, 40.7, -5] };
const local = (id, u = R.utc) => mod(u + CITIES[id][3], 24);
const clock = h => { let m = Math.round(h * 6) * 10 % 1440; const H = Math.floor(m / 60); m %= 60; return `${fmt(H % 12 || 12)}:${m ? fmt(m) : '٠٠'} ${H < 12 ? 'صباحًا' : 'مساءً'}`; };
const lift = id => { const [, lon, lat] = CITIES[id]; return Math.cos(lat * RAD) * Math.cos(((R.utc - 12) * 15 + lon) * RAD); }; // جيب ارتفاع الشمس

function drawPins(show) {
  if (pins.dataset.of !== 'day') { pins.dataset.of = 'day'; pins.innerHTML = Object.keys(CITIES).map(k => `<span data-c="${k}" class="${k === 'riyadh' ? 'me' : ''}"></span>`).join(''); }
  for (const e of pins.children) {
    const id = e.dataset.c, q = project(CITIES[id][1], CITIES[id][2]), on = q.on && (show === true || show.includes(id));
    e.style.opacity = on ? 1 : 0; if (!on) continue;
    const flip = q.x < 110; e.classList.toggle('flip', flip);
    e.style.transform = flip ? `translate(${q.x - 6}px, ${q.y - 11}px)` : `translate(calc(${q.x + 6}px - 100%), ${q.y - 11}px)`;
    e.innerHTML = `${CITIES[id][0]}<br>${clock(local(id))}`;
  }
}

const SLIDER = '<div id="grab"></div><input class="time" id="time" type="range" dir="ltr" min="0" max="24" step="0.1" aria-label="أديري الأرض خلال اليوم">';
function turning() { // السحب على المشهد أو الشريط يدير الأرض
  dragOn($('#grab'), dx => { const d = dx * 7.5 / (S.earth.r * view.h / 2 || 1); R.vel = clamp(d * .4, -.25, .25) * .5; R.goal += d; });
  const t = $('#time'); t.oninput = () => { R.vel = 0; R.goal += +t.value - mod(R.goal + 3, 24); };
}
const syncSlider = () => { const t = $('#time'); if (document.activeElement !== t || R.dragging) t.value = mod(R.utc + 3, 24); };

// ارتفاع الشمس ثم لون أعلى السماء وأسفلها
const SKY = [[-1, 4, 7, 16, 4, 6, 12], [-.3, 9, 16, 38, 18, 24, 48], [-.08, 28, 44, 84, 190, 92, 62], [.05, 84, 134, 184, 250, 176, 112], [.3, 74, 146, 214, 186, 220, 238], [1, 46, 122, 204, 150, 204, 240]];
function windowSky() {
  const h = lift('riyadh'); let i = 1; while (i < SKY.length - 1 && h > SKY[i][0]) i++;
  const a = SKY[i - 1], b = SKY[i], t = clamp((h - a[0]) / (b[0] - a[0])), c = a.map((v, j) => Math.round(v + (b[j] - v) * t));
  const w = $('.win'); w.style.background = `linear-gradient(rgb(${c[1]},${c[2]},${c[3]}),rgb(${c[4]},${c[5]},${c[6]}))`;
  const H = mod((R.utc - 12) * 15 + CITIES.riyadh[1] + 180, 360) - 180, s = $('.sun', w); // زاوية الساعة: سالبة قبل الظهر
  s.style.left = 50 + H / 90 * 40 + '%'; s.style.top = 96 - h * 78 + '%'; $('.t', w).textContent = `الرياض، ${clock(local('riyadh'))}`;
}

const day = {
  id: 'day', name: 'الليل والنهار', img: 'map-day', lab: 3, game: 3,
  steps: [['puzzle', 'اللغز'], ['lab', 'التجربة'], ['explain', 'الشرح'], ['game', 'المكالمة'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    aimAt({ earth: { x: 0, y: view.wide ? -.02 : .02, r: view.wide ? .5 : .27 }, sunLon: 360, tilt: 0, star: 0 });
    trip.innerHTML = `<h2 class="sr">من الذي يتحرك فعلًا؟ اختاري توقعك</h2><div class="halves"><button data-g="1"><span>الأرض تدور بنا</span></button><button data-g="0"><span>الشمس تدور حولنا</span></button></div><p class="ask" aria-hidden="true"><span>فمن الذي يتحرك؟</span><span>تشرق الشمس وتغرب.</span></p>`;
    onGuess('day'); R.tick = () => { if (!calm) R.goal += .004; };
  },

  labScene() {
    aimAt({ earth: view.wide ? { x: -.36, y: .2, r: .62 } : { x: 0, y: .36, r: .37 } });
    trip.innerHTML = `${SLIDER}<div class="say" id="said"></div><div class="win"><img class="sun" src="media/sun.jpg" alt=""><p class="e">الشرق</p><p class="t"></p><p class="w">الغرب</p><div class="earth"></div></div>`;
    turning(); R.utc = mod(R.utc, 24); R.goal = R.utc + mod(23.5 - 3 - R.utc, 24);
    const M = missions('day', 'lab', 'المهمة', [
      { ask: 'أوصلي الرياض إلى الشروق', tip: 'اسحبي الأرض، وراقبي السماء من نافذتك في الأسفل.', done: 'الشمس لم تتحرك. الأرض هي التي حملت الرياض إلى الضوء.' },
      { ask: 'اجعلي الرياض في وسط النهار', tip: 'متى تكون الشمس في أعلى نقطة من نافذتك؟', done: 'الظهر في الرياض. انظري إلى نيويورك: ما زالت في آخر الليل.' },
      { ask: 'قبل فجر الرياض، أي مدينة سبقتها إلى الشمس؟', tip: 'أعيدي الرياض إلى آخر الليل، ثم اختاري مدينة وصلها الضوء.', done: 'المدن الواقعة شرقًا تصل إلى الضوء أولًا، لأن الأرض تدور من الغرب إلى الشرق.',
        extra: () => ['tokyo', 'jakarta', 'london', 'newyork'].map(c => `<button class="line" data-c="${c}">${CITIES[c][0]}</button>`).join(''),
        bind: (M, box) => $$('[data-c]', box).forEach(b => b.onclick = () => {
          const n = CITIES[b.dataset.c][0];
          if (lift('riyadh') > -.02) M.say('الرياض في الضوء الآن. أديري الأرض حتى تدخل الظلام أولًا.');
          else if (lift(b.dataset.c) <= .02) M.say(`${n} ما زالت في الظلام أيضًا.`);
          else if (local('riyadh') > 12 || local('riyadh') < 1) M.say(`${n} في الضوء، لكنه مساء الرياض وليس فجرها. حرّكي الأرض إلى ما قبل الشروق.`);
          else M.win();
        }) }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.show();
    R.tick = () => { drawPins(true); windowSky(); syncSlider(); const h = lift('riyadh'); M.hit(M.n === 0 ? local('riyadh') < 12 && Math.abs(h) < .07 : M.n === 1 && h > .885); };
  },

  explain() {
    aimAt();
    explain('day', { h: 'اشرحيها لأختك الصغيرة', ask: 'لماذا نرى الشمس تشرق وتغرب؟', ph: 'لأن الأرض…',
      react: ['توقعتِ أن الشمس تدور حولنا. ماذا تقولين الآن؟', 'توقعتِ أن الأرض تدور بنا. ما الدليل الذي رأيتِه؟'],
      hints: ['تذكري النافذة: هل تحركت الشمس، أم تحركت الرياض؟', 'فكري في راكبة سيارة ترى الأشجار تمر بجانبها. من الذي يتحرك؟', 'استخدمي هذه الكلمات: محور، الغرب، الشرق، ضوء.'],
      media: '<figure class="real"><canvas id="spin" width="469" height="469" role="img" aria-label="الأرض تدور في صور حقيقية التُقطت خلال يوم واحد"></canvas><figcaption>صور حقيقية للأرض خلال يوم واحد. اسحبيها لتدور.</figcaption></figure>' });
    const cv = $('#spin'), cx = cv.getContext('2d'), film = new Image(); let at = 8; film.src = 'media/earth-spin.jpg';
    const paint = () => { const f = Math.floor(mod(at, 21)); if (film.complete) cx.drawImage(film, f % 7 * 469, Math.floor(f / 7) * 469, 469, 469, 0, 0, 469, 469); };
    film.onload = paint; dragOn(cv, dx => { at += dx / cv.clientWidth * 9; paint(); });
    R.tick = () => { if (!calm && !R.dragging) { at += .05; paint(); } };
  },

  gameScene() {
    aimAt({ earth: view.wide ? { x: -.38, y: .03, r: .78 } : { x: 0, y: .4, r: .35 } });
    trip.innerHTML = `${SLIDER}<div class="say low3" id="said"></div>`; turning(); $('#time').style.bottom = '3vh';
    R.goal = R.utc + mod(1 - R.utc, 24);
    const WHO = [['tokyo'], ['newyork'], ['tokyo', 'newyork']], tip = 'أديري الأرض إلى وقت تكون فيه كل واحدة مستيقظة، بين ٨ صباحًا و٩ مساءً.';
    const awake = id => { const h = local(id); return h >= 8 && h <= 21; };
    const btns = { extra: () => '<button class="go" id="dial">اتصلي الآن</button><button class="line" id="none">لا يوجد وقت مناسب</button>', bind: M => {
      $('#dial').onclick = () => { const bad = ['riyadh', ...WHO[M.n]].find(id => !awake(id)); bad ? M.say(`${bad === 'riyadh' ? 'الوقت غير مناسب لك أنتِ' : CITIES[bad][0] + ' نائمة'}: الساعة ${clock(local(bad))}.`) : M.win(); };
      $('#none').onclick = () => M.n === 2 ? M.win() : M.say('بل يوجد وقت. جرّبي أن تديري الأرض أكثر.');
    } };
    const M = missions('day', 'game', 'المكالمة', [
      { ask: 'اتصلي بصديقتك في طوكيو', tip, done: 'ردّت عليك! الوقت مناسب لكما.', ...btns },
      { ask: 'والآن صديقتك في نيويورك', tip, done: 'ردّت عليك! الوقت مناسب لكما.', ...btns },
      { ask: 'مكالمة واحدة تجمعكن أنتن الثلاث', tip, done: 'صحيح. بين طوكيو ونيويورك ١٤ ساعة، فلا يجتمع نهار الثلاث.', ...btns }
    ], ['إلى الأسئلة', 'quiz']);
    M.top = M => `<div class="clocks">${['riyadh', ...WHO[M.n]].map(id => `<div><b data-k="${id}"></b><span>${id === 'riyadh' ? 'عندك في الرياض' : 'في ' + CITIES[id][0]}</span></div>`).join('')}</div>`;
    M.show();
    R.tick = () => { drawPins(['riyadh', ...WHO[M.n]]); syncSlider(); $$('[data-k]').forEach(b => { const t = clock(local(b.dataset.k)); if (b.textContent !== t) b.textContent = t; }); };
  },

  quiz() { aimAt(); quiz('day', photo('star-trails', 'مسارات النجوم فوق الجزيرة العربية، من محطة الفضاء الدولية')); },

  piece() {
    const ok = piece('day', { steps: day.steps, media: photo('riyadh', 'الرياض ليلًا من محطة الفضاء الدولية، ٢٨ ديسمبر ٢٠٢٤'),
      facts: ['تدور الأرض حول محورها من الغرب إلى الشرق مرة كل ٢٤ ساعة.', 'نصفها المواجه للشمس نهار، والنصف الآخر ليل.', 'كل ١٥ درجة من الدوران تساوي ساعة، فيختلف الوقت بين المدن.'],
      credit: 'الرياض ومسارات النجوم: NASA Johnson Space Center. دوران الأرض: NASA/DSCOVR. خرائط الأرض: Solar System Scope، ‏CC BY 4.0.' });
    aimAt(ok ? {} : { earth: view.wide ? { x: -.4, y: 0, r: .74 } : { x: 0, y: .38, r: .37 } }); R.tick = () => { if (!calm) R.goal += .012; };
  }
};
export default day;
