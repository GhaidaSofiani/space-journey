// ما بعد الأرض: تواصل الطالبة الابتعاد عن الشمس من المريخ إلى نبتون، ثم تعود إلى الأرض
import { $, $$, R, S, D, view, fmt, big, calm, trip, aimAt, dragOn, save, count } from './core.js';
import { X, setPlanet, warm } from './space.js';
import { TEST } from './quiz.js';

// البعد عن الشمس (مليون كم)، زمن وصول الضوء، متوسط الحرارة، طول السنة، القطر (كم)، ومعلومة
const P = {
  mars: ['المريخ', 228, 'نحو ١٣ دقيقة', '٦٥° تحت الصفر', '٦٨٧ يومًا', 6792, 'لونه الأحمر من الصدأ، لأن تربته غنية بأكسيد الحديد. وفيه أوليمبوس مونس، أعلى بركان معروف في المجموعة الشمسية.'],
  jupiter: ['المشتري', 778.5, 'نحو ٤٣ دقيقة', '١١٠° تحت الصفر', 'نحو ١٢ سنة', 142984, 'كوكب غازي بلا سطح صلب نقف عليه. بقعته الحمراء عاصفة أوسع من الأرض، يراقبها العلماء منذ أكثر من ١٥٠ سنة.'],
  saturn: ['زحل', 1432, 'نحو ساعة و٢٠ دقيقة', '١٤٠° تحت الصفر', 'نحو ٢٩ سنة', 120536, 'حلقاته ليست صلبة. إنها قطع لا تُحصى من الجليد والصخور، بعضها كحبة الرمل وبعضها كالبيت.'],
  uranus: ['أورانوس', 2867, 'نحو ساعتين و٤٠ دقيقة', '١٩٥° تحت الصفر', '٨٤ سنة', 51118, 'يدور وهو مائل على جنبه، فميل محوره نحو ٩٨ درجة. غاز الميثان في غلافه يعطيه لونه الأزرق المخضر.'],
  neptune: ['نبتون', 4515, 'نحو ٤ ساعات و١٠ دقائق', '٢٠٠° تحت الصفر', '١٦٥ سنة', 49528, 'أبعد الكواكب عن الشمس. تهب فيه أسرع رياح معروفة في المجموعة الشمسية، وقد تصل إلى نحو ٢٠٠٠ كيلومتر في الساعة.'],
  home: ['الأرض', 149.6]
};
const KEYS = Object.keys(P);
let from = 'home'; // آخر محطة كانت عندها، ليبدأ الطيران منها

function fly(k) {
  const w = view.wide, spot = n => ({ x: w ? -.38 : 0, y: w ? .02 : .44, r: (w ? .74 : .32) * (n === 'saturn' ? .52 : 1) });
  const old = from, a = P[old][1], b = P[k][1], out = b >= a, t0 = performance.now(), still = calm || old === k; from = k;
  const body = (n, o) => aimAt({ [n === 'home' ? 'earth' : 'planet']: o, sunLon: 325 }), put = (n, o) => { body(n, o); Object.assign(S[n === 'home' ? 'earth' : 'planet'], o); S[n === 'home' ? 'planet' : 'earth'].r = 0; };
  const near = (n, u) => { const s = spot(n); return { x: s.x - u * 3.4, y: s.y, r: s.r * (1 + u * 1.2) }; }; // تمر بجانبنا
  const far = (n, u) => { const s = spot(n); return { x: s.x + (.12 - s.x) * u, y: s.y * (1 - u), r: s.r * (1 - u) ** 2 }; }; // نقطة بعيدة
  if (k !== 'home') warm(k); if (old !== 'home') setPlanet(old);
  const box = $('#dist'); body(old, spot(old)); S.sunLon = 325;
  R.tick = () => {
    const u = still ? 1 : Math.min(1, (performance.now() - t0) / 2400), e = u * u * (3 - 2 * u);
    box.textContent = big(a + (b - a) * e); S.sky = Math.log(a + (b - a) * e) * .35;
    if (u < .45) { const v = (u / .45) ** 2; put(old, out ? near(old, v) : far(old, v)); }
    else { if (k !== 'home') setPlanet(k); const v = (1 - (u - .45) / .55) ** 2; put(k, out ? far(k, v) : near(k, v)); }
    if (!calm) X.bodySpin += .003; if (!calm && k === 'home') R.goal += .01;
  };
}

function stop(k) {
  const [name, , light, temp, year, size, fact] = P[k], i = KEYS.indexOf(k), nx = KEYS[i + 1], end = k === 'neptune', home = k === 'home';
  const lead = `<p class="dist"><b id="dist" aria-hidden="true"></b><span><span class="sr">${big(P[k][1])}</span> مليون كيلومتر من الشمس</span></p>`;
  // القطر يكشف جواب سؤال في فحص الجاهزية، فلا يظهر إلا بعد إكماله
  const row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, wide = count(D.pre) === TEST.length ? row('القطر', `${big(size || 0)} كم`) : '';
  trip.innerHTML = `<div class="fly"><div id="grab"></div><div class="say">${home
    ? `<h2>عدتِ إلى الأرض</h2>${lead}<p>من بين الكواكب التي مررتِ بها، هذا وحده نعرف أن عليه حياة. وسجله ما زال ينتظر من يكمله.</p><div class="row"><button class="go" id="on">${D.last ? 'أكملي دروس الأرض' : 'ابدئي دروس الأرض'}</button></div>`
    : `<h2>${name}</h2>${lead}<dl class="card">${row('يصله ضوء الشمس بعد', light)}${row('متوسط الحرارة', temp)}${row('سنته بزمن الأرض', year)}${wide}</dl><p>${fact}</p><div class="row">${end ? '' : `<button class="go" id="on">واصلي إلى ${P[nx][0]}</button>`}<button class="${end ? 'go' : 'line'}" id="earth">العودة إلى الأرض</button></div>`}</div></div>`;
  if ($('#on')) $('#on').onclick = () => home ? R.begin() : R.go(nx); if ($('#earth')) $('#earth').onclick = () => R.go('home');
  D.deep['to-' + k] = 1; save(); R.mark(); fly(k);
  // السحب لأعلى أو عجلة الفأرة يواصلان الابتعاد، والعكس يعيد إلى الكوكب السابق
  const born = performance.now(), step = d => { const n = KEYS[i + d]; if (n && n !== 'home' && !home) R.go(n); }; let dy = 0;
  dragOn($('#grab'), (x, y) => { X.bodySpin += x * .008; dy += y; }, () => { if (Math.abs(dy) > 70) step(dy < 0 ? 1 : -1); dy = 0; });
  $('.fly').onwheel = e => { if (performance.now() - born > 1500 && Math.abs(e.deltaY) > 8) step(e.deltaY > 0 ? 1 : -1); };
}

export const beyond = { id: 'beyond', name: 'ما بعد الأرض', free: true, steps: KEYS.map(k => [k, P[k][0]]) };
for (const k of KEYS) beyond[k] = () => stop(k);
