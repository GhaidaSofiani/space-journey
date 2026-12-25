// رحلة خطوط الطول ودوائر العرض
import { $, $$, R, S, X, T, fmt, clamp, mod, calm, trip, pins, aimAt, dragOn, missions, view, RAD } from '../core.js';
import { project } from '../space.js';
import { explain, quiz, piece, predict } from '../common.js';

const wrap = x => mod(x + 180, 360) - 180;
const lonT = (x, d = 0) => `${fmt(Math.abs(x), d)}° ${Math.abs(x) < .5 ? '' : x > 0 ? 'شرقًا' : 'غربًا'}`, latT = (y, d = 0) => `${fmt(Math.abs(y), d)}° ${Math.abs(y) < .5 ? '' : y > 0 ? 'شمالًا' : 'جنوبًا'}`;
const zone = y => { const a = Math.abs(y); return a <= 23.5 ? 'المنطقة الحارة' : a <= 66.5 ? `المنطقة المعتدلة ${y > 0 ? 'الشمالية' : 'الجنوبية'}` : `المنطقة الباردة ${y > 0 ? 'الشمالية' : 'الجنوبية'}`; };
const hours = x => { const h = Math.round(x / 15); return h === 0 ? 'بتوقيت جرينتش نفسه' : `${h > 0 ? 'يسبق' : 'يتأخر عن'} جرينتش بنحو ${fmt(Math.abs(h))} ${Math.abs(h) > 2 && Math.abs(h) < 11 ? 'ساعات' : 'ساعة'}`; };

/* مؤشر ثابت الموضع، والأرض تدور تحته */
function pointer(lon, lat) {
  const G = { lon, lat, tl: lon, tb: lat }; aimAt();
  trip.innerHTML = `<div id="grab"></div><div class="say" id="said"></div><div class="dials"><label>شمال وجنوب<input id="la" type="range" dir="ltr" min="-90" max="90" step="1"></label><label>شرق وغرب<input id="lo" type="range" dir="ltr" min="-180" max="180" step="1"></label></div>`;
  pins.dataset.of = 'grid'; pins.innerHTML = '<span class="aim"></span>';
  const la = $('#la'), lo = $('#lo'), deg = () => 57 / (S.earth.r * view.h / 2 || 1);
  dragOn($('#grab'), (dx, dy) => { G.tl = wrap(G.tl - dx * deg()); G.tb = clamp(G.tb + dy * deg(), -90, 90); sync(); });
  const sync = () => { la.value = G.tb; lo.value = G.tl; }; sync();
  la.oninput = () => { G.tb = +la.value; }; lo.oninput = () => { G.tl = +lo.value; };
  G.step = () => {
    const k = calm ? 1 : .16; G.lon = wrap(G.lon + wrap(G.tl - G.lon) * k); G.lat += (G.tb - G.lat) * k; X.net = true; X.spin = -90 - G.lon; aimAt({ earth: view.wide ? { x: -.38, y: .06, r: .74 } : { x: 0, y: .37, r: .36 }, sunLon: 292, tilt: G.lat }); S.tilt = G.lat;
    const q = project(G.lon, G.lat), e = pins.firstChild; e.style.opacity = 1; e.style.transform = `translate(${q.x}px, ${q.y}px)`;
    const f = $('.fix'); if (f) f.innerHTML = `<b>${latT(G.lat)}</b><b>${lonT(G.lon)}</b><span>${zone(G.lat)}، ${hours(G.lon)}.</span>`;
  };
  G.off = (x, y) => [wrap(x - G.lon), y - G.lat];
  return G;
}

// المكان، الطول، العرض
const CALLS = [['مكة المكرمة', 40, 21, 'وصل الفريق إلى مكة المكرمة. رقمان فقط دلّاه على المكان.'], ['القاهرة', 31, 30, 'وصل الفريق إلى القاهرة. لاحظي أنها غرب مكة وشمالها.'], ['سيدني', 151, -34, 'وصل الفريق إلى سيدني. رقم العرض جنوبي، لأنها جنوب دائرة الاستواء.']];

const grid = {
  id: 'grid', name: 'الطول والعرض', img: 'map-grid', lab: 3, game: 3,
  steps: [['puzzle', 'النداء'], ['lab', 'التجربة'], ['explain', 'الشرح'], ['game', 'الإنقاذ'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    aimAt({ star: 0 });
    predict('grid', { cls: 'sos', h: 'وصل نداء استغاثة، وفيه رقمان فقط', opts: ['يكفي الرقمان لتحديد المكان', 'نحتاج إلى اسم الدولة أيضًا', 'نحتاج إلى صورة للمكان'], sub: 'هل يستطيع فريق الإنقاذ الوصول إلى المتصلة؟',
      extra: '<p class="digits" aria-label="٢٥ درجة شمالًا، ٤٧ درجة شرقًا"><span>٢٥°</span><small>شمالًا</small><span>٤٧°</span><small>شرقًا</small></p>' });
  },

  labScene() {
    const G = pointer(47, 25); let turned = 0;
    const M = missions('grid', 'lab', 'المهمة', [
      { ask: 'اذهبي إلى نقطة الصفر', tip: 'هي ملتقى خط جرينتش ودائرة الاستواء، وتجدينهما على الكرة باللون البرتقالي.', done: 'صفر وصفر، في المحيط الأطلسي. من هنا يبدأ العد في كل الاتجاهات.' },
      { ask: 'اصعدي إلى المنطقة الباردة الشمالية', tip: 'حرّكي الأرض شمالًا وراقبي اسم المنطقة الحرارية.', done: 'تبدأ المنطقة الباردة بعد دائرة العرض ٦٦٫٥. دوائر العرض تخبرنا عن الحرارة.' },
      { ask: 'تحركي ٩٠ درجة نحو الشرق', tip: 'راقبي السطر الذي يذكر الساعات: ماذا يحدث كلما تحركتِ شرقًا؟', done: 'كل ١٥ درجة ساعة، فتسعون درجة تساوي ٦ ساعات. خطوط الطول تخبرنا عن الزمن.' }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.top = () => '<div class="fix"></div>'; let from = G.lon; M.onpick = () => { turned = 0; }; M.show();
    R.tick = () => { from = G.lon; G.step(); turned += wrap(G.lon - from); const [x, y] = G.off(0, 0); M.hit(M.n === 0 ? Math.abs(x) < 4 && Math.abs(y) < 4 : M.n === 1 ? G.lat > 67 : turned > 86); };
  },

  explain() {
    let l = 47; aimAt({ earth: view.wide ? { x: -.42, y: 0, r: .74 } : { x: 0, y: .37, r: .36 }, sunLon: 292, tilt: 20 }); R.tick = () => { if (!calm) l += .08; X.net = true; X.spin = -90 - l; };
    explain('grid', { h: 'دليل فريق الإنقاذ', ask: 'اكتبي للفريق الجديد: ماذا يتغير عندما نتحرك شرقًا؟ وماذا يتغير عندما نتحرك شمالًا؟', ph: 'عندما نتحرك شرقًا…',
      react: ['توقعتِ أن الرقمين يكفيان، وقد جرّبتِ ذلك بنفسك.', 'توقعتِ أننا نحتاج إلى اسم الدولة. هل احتجتِ إليه في التجربة؟', 'توقعتِ أننا نحتاج إلى صورة. هل احتجتِ إليها في التجربة؟'],
      hints: ['غيّري خط الطول وحده في التجربة. هل تغيرت المنطقة الحرارية؟', 'والآن دائرة العرض وحدها. ما الذي تغير وما الذي بقي؟', 'أحد الرقمين يرتبط بالزمن، والآخر بالحرارة.'] });
  },

  gameScene() {
    const G = pointer(47, 25); let left = 150, last = performance.now();
    const btns = { extra: () => '<button class="go" id="send">أرسلي الفريق إلى هنا</button>', bind: M => { $('#send').onclick = () => {
      const [, x, y] = CALLS[M.n], [dx, dy] = G.off(x, y); if (Math.abs(dx) < 4.5 && Math.abs(dy) < 4.5) return M.win();
      const way = [Math.abs(dy) >= 4.5 ? dy > 0 ? 'شمالًا' : 'جنوبًا' : '', Math.abs(dx) >= 4.5 ? dx > 0 ? 'شرقًا' : 'غربًا' : ''].filter(Boolean).join(' و'); M.say(`لا أحد هنا. تحركي ${way}.`); }; } };
    const M = missions('grid', 'game', 'النداء', CALLS.map(([, x, y, d], i) => ({ ask: `النداء من ${latT(y)}، ${lonT(x)}`, tip: 'أوصلي المؤشر إلى الموقع ثم أرسلي الفريق.', done: d, ...btns })), ['إلى الأسئلة', 'quiz']);
    M.top = () => '<div class="fix"></div><p class="clock"></p>'; M.show();
    R.tick = () => { G.step(); const n = performance.now(); if (!M.done) left -= Math.min(.5, (n - last) / 1000); last = n; const c = $('.clock'); if (c) c.textContent = M.done ? '' : left > 0 ? `بقي ${fmt(Math.floor(left / 60))}:${left % 60 < 10 ? '٠' : ''}${fmt(Math.floor(left % 60))}` : 'انتهى الوقت، لكن المتصلة ما زالت تنتظرك.'; };
  },

  quiz() { let l = 10; aimAt({ earth: view.wide ? { x: -.75, y: -.1, r: 1.1 } : { x: 0, y: .5, r: .42 }, sunLon: 292, tilt: 50 }); R.tick = () => { if (!calm) l += .05; X.net = true; X.spin = -90 - l; }; quiz('grid'); },

  piece() {
    let l = 47; aimAt({ earth: view.wide ? { x: -.4, y: 0, r: .74 } : { x: 0, y: .38, r: .37 }, sunLon: 292, tilt: 25 }); R.tick = () => { if (!calm) l += .08; X.net = true; X.spin = -90 - l; };
    piece('grid', { steps: grid.steps,
      facts: ['خطوط الطول ٣٦٠ خطًا تلتقي في القطبين، وخطها الرئيس جرينتش. نعرف منها الزمن.', 'دوائر العرض ١٨٠ دائرة متوازية، وأكبرها دائرة الاستواء. نعرف منها المناطق الحرارية.', 'برقمين فقط نحدد أي مكان على الأرض.'],
      credit: 'خريطة الأرض: Solar System Scope، ‏CC BY 4.0.' });
  }
};
export default grid;
