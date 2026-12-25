// رحلة الفصول الأربعة
import { $, $$, R, S, X, T, fmt, clamp, mod, calm, trip, aimAt, dragOn, missions, view, RAD } from '../core.js';
import { explain, quiz, piece, predict } from '../common.js';

const LAT = 24.7, MONTHS = [['يناير', 31], ['فبراير', 28], ['مارس', 31], ['أبريل', 30], ['مايو', 31], ['يونيو', 30], ['يوليو', 31], ['أغسطس', 31], ['سبتمبر', 30], ['أكتوبر', 31], ['نوفمبر', 30], ['ديسمبر', 31]];
const date = n => { let d = Math.floor(clamp(n, 1, 365)); for (const [m, k] of MONTHS) { if (d <= k) return `${fmt(d)} ${m}`; d -= k; } };
const lean = (n, tilt) => tilt * Math.sin((n - 80) / 365 * 2 * Math.PI); // خط العرض الذي تتعامد عليه الشمس
const noon = (n, tilt) => 90 - Math.abs(LAT - lean(n, tilt)), light = (n, tilt) => 2 / 15 * Math.acos(-Math.tan(LAT * RAD) * Math.tan(lean(n, tilt) * RAD)) / RAD;
const away = n => 149.6 * (1 - .0167 * Math.cos((n - 3) / 365 * 2 * Math.PI));
const season = (n, t) => !t ? 'لا فصول' : n >= 80 && n < 172 ? 'الربيع' : n >= 172 && n < 266 ? 'الصيف' : n >= 266 && n < 355 ? 'الخريف' : 'الشتاء';
const pair = '<figure class="pair"><div><img src="media/june.jpg" alt="الأرض في يونيو: القطب الشمالي مضاء"><figcaption>٢٢ يونيو ٢٠٢٣</figcaption></div><div><img src="media/december.jpg" alt="الأرض في ديسمبر: القطب الجنوبي مضاء"><figcaption>٢١ ديسمبر ٢٠٢٢</figcaption></div></figure>';

// المدينة، الشهر، الاختيار الصحيح، السبب
const BAGS = [['الرياض', 'يوليو', 1, 'يوليو صيف في نصف الأرض الشمالي، والشمس شبه عمودية على الرياض ظهرًا.'], ['سيدني', 'يوليو', 0, 'يوليو شتاء في نصف الأرض الجنوبي، لأنه يميل بعيدًا عن الشمس.'], ['كيب تاون', 'يناير', 1, 'يناير صيف في جنوب إفريقيا، بينما هو شتاء عندنا.']];

const seasons = {
  id: 'seasons', name: 'الفصول الأربعة', img: 'map-seasons', lab: 3, game: 3,
  steps: [['puzzle', 'اللغز'], ['lab', 'التجربة'], ['explain', 'الشرح'], ['game', 'الحقيبة'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    aimAt({ sun: view.wide ? { x: -.72, y: 0, r: 1.15, a: 1 } : { x: -.5, y: .62, r: .42, a: 1 }, earth: view.wide ? { x: .02, y: -.62, r: .12 } : { x: .62, y: .2, r: .07 }, sunLon: 160, tilt: 10 });
    predict('seasons', { h: 'الأرض أقرب إلى الشمس في يناير، فلماذا هو شتاء عندنا؟', opts: ['لأن محور الأرض مائل', 'لأن الشمس تضعف في الشتاء', 'لأن الأرض تدور أبطأ في الشتاء'] });
  },

  labScene() {
    let n = 300, to = 300, tilt = 23.5, on = true, a = 300, b = 300; aimAt(); const w = view.wide;
    trip.innerHTML = `<div id="grab"></div><div class="say" id="said"></div><div class="win arc"><svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/></svg><img class="sun" src="media/sun.jpg" alt=""><p class="e">الشرق</p><p class="t"></p><p class="w">الغرب</p><div class="earth"></div></div><input class="time" id="time" type="range" dir="ltr" min="1" max="365" step="1" value="300" aria-label="اليوم من السنة">`;
    const s = $('#time'); s.oninput = () => { to = +s.value; }; dragOn($('#grab'), dx => { to = clamp(to + dx * .35, 1, 365); s.value = to; });
    const toggle = { extra: () => `<button class="${on ? 'go' : 'line'}" id="ax">${on ? 'ألغي ميل المحور' : 'أعيدي ميل المحور'}</button>`, bind: M => { $('#ax').onclick = () => { on = !on; a = b = n; M.show(); $('#ax').focus({ preventScroll: true }); }; } };
    const M = missions('seasons', 'lab', 'المهمة', [
      { ask: 'ابحثي عن أطول نهار في الرياض', tip: 'حرّكي الأرض في مدارها، وراقبي طول النهار.', done: 'حول ٢١ يونيو يميل النصف الشمالي نحو الشمس، فيطول النهار وترتفع الشمس. هذا هو الصيف.' },
      { ask: 'أوصلي الأرض إلى أقرب نقطة من الشمس', tip: 'راقبي البعد عن الشمس. في أي فصل نكون عندها؟', done: 'أقرب نقطة في أول يناير، وهو شتاء عندنا. إذن القرب ليس سبب الفصول.' },
      { ask: 'ماذا لو لم يكن المحور مائلًا؟', tip: 'ألغي الميل، ثم حرّكي الأرض نصف سنة على الأقل وراقبي طول النهار.', done: 'النهار ١٢ ساعة طوال السنة، والشمس لا يتغير ارتفاعها. اختفت الفصول، فالميل هو السبب.', ...toggle }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.top = () => '<dl class="card sun4"></dl>'; M.onpick = () => { on = true; a = b = n; }; M.show();
    R.tick = () => {
      n += (to - n) * (calm ? 1 : .12); tilt += ((on ? 23.5 : 0) - tilt) * (calm ? 1 : .08); if (!on) { a = Math.min(a, n); b = Math.max(b, n); }
      X.orbit = { x: w ? -.36 : 0, y: w ? .26 : .47, a: w ? .5 : .74, turn: (n - 355) / 365 * 360, tilt }; S.sun = { x: X.orbit.x, y: X.orbit.y, r: w ? .16 : .09, a: 1 }; S.earth.r = w ? .13 : .075; X.spin = n * 12; aimAt({ sun: { ...S.sun }, earth: { r: S.earth.r } });
      const t = on ? 23.5 : 0, h = noon(n, tilt), L = light(n, tilt), hh = Math.floor(L), mm = Math.round((L - hh) * 6) * 10;
      $('.card').innerHTML = `<div class="lead"><dt>${date(n)}</dt><dd>${season(n, t)}</dd></div><div><dt>طول النهار</dt><dd>${fmt(mm === 60 ? hh + 1 : hh)} ساعة${mm % 60 ? ` و${fmt(mm)} دقيقة` : ''}</dd></div><div><dt>البعد عن الشمس</dt><dd>${fmt(away(n), 1)} مليون كم</dd></div>`;
      const e = 50 - (L - 8) * 6.2, top = 92 - h * .82; $('.arc path').setAttribute('d', `M${e} 92 Q${50} ${2 * top - 92} ${100 - e} 92`);
      const sun = $('.arc .sun'); sun.style.left = '50%'; sun.style.top = top + '%'; $('.arc .t').innerHTML = `<em style="font-style:normal">ارتفاع </em>الشمس ظهرًا<em style="font-style:normal"> في الرياض</em> ${fmt(Math.round(h))}°`;
      M.hit(M.n === 0 ? on && Math.abs(n - 172) < 9 : M.n === 1 ? n < 10 || n > 361 : !on && b - a > 170);
    };
  },

  explain() {
    aimAt();
    explain('seasons', { h: 'صورتان لكوكب واحد', ask: 'قارني القطبين في الصورتين. كيف يسبب ميل المحور اختلاف الفصول في الرياض؟', ph: 'في يونيو يميل…',
      react: ['توقعتِ أن السبب هو ميل المحور. ما الدليل؟', 'توقعتِ أن الشمس تضعف في الشتاء. ماذا رأيتِ عندما ألغيتِ الميل؟', 'توقعتِ أن سرعة الأرض هي السبب. ماذا رأيتِ عندما ألغيتِ الميل؟'],
      hints: ['أي القطبين أبيض ومضيء في صورة ديسمبر؟', 'اتجاه المحور لا يتغير طوال السنة. إلى أين يشير النصف الشمالي في يونيو؟', 'كلما اقتربت أشعة الشمس من العمودية زادت الحرارة وطال النهار.'], media: pair });
  },

  gameScene() {
    aimAt({ star: 0 }); const OPT = ['معطف وقفازات', 'ملابس خفيفة وقبعة شمس', 'مظلة ومعطف مطر فقط'];
    trip.innerHTML = '<div class="board"><p>المدينة</p><b id="to"></b><p>الشهر</p><b id="mo"></b></div><div class="say full" id="said"></div>';
    const M = missions('seasons', 'game', 'الحقيبة', BAGS.map(([c, m, ok, why]) => ({ ask: 'ماذا تضعين في الحقيبة؟', tip: 'انظري إلى المدينة: في أي نصف من الأرض تقع؟', done: why,
      extra: () => `<div class="ans">${OPT.map((o, i) => `<button data-o="${i}">${o}</button>`).join('')}</div>`,
      bind: M => $$('[data-o]').forEach(b => b.onclick = () => +b.dataset.o === ok ? M.win() : M.say(`فكّري في الفصل في ${c} خلال شهر ${m}، لا في الفصل عندنا.`)) })), ['إلى الأسئلة', 'quiz']);
    const show = M.show; M.show = () => { $('#to').textContent = BAGS[M.n][0]; $('#mo').textContent = BAGS[M.n][1]; show(); }; M.show();
  },

  quiz() { aimAt({ sun: view.wide ? { x: -.85, y: 0, r: 1.15, a: 1 } : { x: 0, y: .85, r: .5, a: 1 } }); quiz('seasons'); },

  piece() {
    const ok = piece('seasons', { steps: seasons.steps, media: pair,
      facts: ['تدور الأرض حول الشمس في ٣٦٥ يومًا وربع يوم.', 'محورها مائل ٢٣٫٥ درجة، واتجاه الميل ثابت طوال السنة. لذلك تتعاقب الفصول.', 'عندما يكون الصيف في نصف الأرض الشمالي يكون الشتاء في نصفها الجنوبي.'],
      credit: 'صورتا الأرض: NASA/DSCOVR. الشمس: NASA/SDO. خريطة الأرض: Solar System Scope، ‏CC BY 4.0.' });
    aimAt(ok ? {} : { earth: view.wide ? { x: -.4, y: 0, r: .74 } : { x: 0, y: .38, r: .37 }, tilt: 23 }); R.tick = () => { if (!calm) R.goal += .01; };
  }
};
export default seasons;
