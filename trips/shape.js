// رحلة شكل الأرض
import { $, $$, R, T, fmt, big, clamp, calm, trip, aimAt, dragOn, missions, photo, save, view, nums } from '../core.js';
import { X } from '../space.js';
import { explain, quiz, piece, onGuess } from '../common.js';

const RE = 6371;
// زاوية النظر: نتابع الأفق وهو ينخفض، ثم ننظر إلى مركز الأرض عندما نبتعد
function climb(km, x, y) {
  const dip = Math.acos(1 / (1 + km / RE)), s = clamp(Math.log(km / 1500) / Math.log(16)), k = s * s * (3 - 2 * s);
  X.rise = { km, look: dip + (Math.PI / 2 - dip) * k, x: x * k, y: y, t: calm ? 0 : performance.now() / 1000 };
}
const SHIP = '<svg viewBox="0 0 240 120" aria-hidden="true"><path d="M8 78h224l-22 40H34z" fill="#7d1f1b"/><path d="M4 66h232l-6 14H10z" fill="#17222d"/><path d="M34 40h30v26H34zM68 30h30v36H68zM102 40h30v26h-30z" fill="#c9762b"/><path d="M34 40h30v13H34zM102 40h30v13h-30z" fill="#2c6a86"/><path d="M160 22h44v44h-44z" fill="#f2f0ea"/><path d="M166 29h32v7h-32z" fill="#17222d"/><path d="M176 4h14v18h-14z" fill="#d8432e"/></svg>';

// العبارة، هل هي دليل، السبب
const CLUES = [
  ['تختفي أسفل السفينة قبل أعلاها وهي تبتعد.', true, 'سطح البحر ينحني، فيحجب الجزء السفلي أولًا.'],
  ['البحر أمامنا يبدو مستويًا.', false, 'نرى جزءًا صغيرًا جدًا من الأرض، فلا يظهر انحناؤه.'],
  ['ظل الأرض على القمر في كل خسوف حافته مستديرة.', true, 'الجسم الذي ظله مستدير من كل الجهات كروي.'],
  ['على الأرض جبال عالية جدًا.', false, 'أعلى جبل أقل من ٩ كيلومترات، وقطر الأرض أكثر من ١٢ ألف كيلومتر. لا علاقة له بشكلها.'],
  ['من يسافر بعيدًا نحو الجنوب يرى نجومًا لم يكن يراها.', true, 'لأن انحناء الأرض كان يحجبها عنه.'],
  ['صور الفضاء تُظهر الأرض مستديرة من كل جهة.', true, 'هذا أوضح دليل، ورآه رواد الفضاء بأعينهم.']
];

const shape = {
  id: 'shape', name: 'شكل الأرض', img: 'map-shape', lab: 3, game: 1,
  steps: [['puzzle', 'اللغز'], ['lab', 'الصعود'], ['explain', 'الشرح'], ['game', 'الأدلة'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    aimAt({ star: 0 }); const y = view.wide ? .1 : .24;
    trip.innerHTML = `<div class="ship">${SHIP}</div><div class="top"><h2>سفينة تبتعد حتى تختفي</h2><p>ما الذي يختفي منها أولًا؟</p></div><div class="trio"><button data-g="0">أعلاها</button><button data-g="1">أسفلها</button><button data-g="2">كلها معًا</button></div>`;
    onGuess('shape'); const ship = $('.ship'); let t = 0;
    R.tick = () => { climb(.004, 0, y); t += calm ? 0 : .0011; const k = .5 - .5 * Math.cos(Math.min(1, t % 1.25) * Math.PI), s = 1 - k * .72; ship.style.transform = `translate(calc(-50% + ${k * 60}px), -${(100 - 8 * s)}%) scale(${s})`; ship.style.top = (1 - y) * 50 + '%'; ship.style.transformOrigin = '50% 92%'; };
  },

  labScene() {
    aimAt({ star: 0 });
    trip.innerHTML = `<div id="grab"></div><div class="say" id="said"></div><div class="gauge"><b id="alt"></b><span id="far"></span></div><input class="time up" id="time" type="range" dir="ltr" min="0" max="1" step="0.001" value="0" aria-label="الارتفاع عن سطح البحر">`;
    const s = $('#time'), H = v => .002 * Math.pow(2e7, v); let v = 0, to = 0;
    s.oninput = () => { to = +s.value; }; dragOn($('#grab'), (dx, dy) => { to = clamp(to + dy / view.h * .7); });
    const M = missions('shape', 'lab', 'المهمة', [
      { ask: 'اصعدي إلى ارتفاع طائرة الركاب', tip: 'اسحبي المشهد لأسفل أو حرّكي الشريط حتى تصلي إلى نحو ١٠ كيلومترات.', done: 'ما زال الأفق يبدو مستقيمًا. حتى من الطائرة نرى جزءًا صغيرًا من الأرض.' },
      { ask: 'واصلي حتى محطة الفضاء الدولية', tip: 'تدور المحطة على ارتفاع نحو ٤٠٠ كيلومتر. راقبي خط الأفق وأنتِ تصعدين.', done: 'انحنى الأفق، واسودّت السماء. هذا ما يراه رواد الفضاء كل يوم.' },
      { ask: 'من أي ارتفاع ترين الأرض كاملة؟', tip: 'استمري في الصعود حتى تظهر الكرة كلها.', done: 'من عشرات آلاف الكيلومترات تظهر الأرض كرة كاملة. الشكل لم يتغير، بل تغير ما ترينه منه.' }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.show();
    R.tick = () => {
      v += (to - v) * (calm ? 1 : .06); if (document.activeElement !== s || R.dragging) s.value = to; const km = H(v); climb(km, view.wide ? -.32 : 0, view.wide ? 0 : .3);
      $('#alt').textContent = km < 1 ? `${big(km * 1000)} م` : `${big(km < 100 ? Math.round(km * 10) / 10 : km)} كم`; $('#far').textContent = `ترين الأفق على بعد ${big(Math.sqrt(2 * RE * km + km * km))} كم`;
      M.hit(M.n === 0 ? km > 8 && km < 14 : M.n === 1 ? km > 330 && km < 520 : km > 25000);
    };
  },

  explain() {
    aimAt();
    explain('shape', { h: 'رسالة من الفضاء', ask: 'تخيلي أنك مع الأمير سلطان بن سلمان في المكوك ديسكفري. صديقتك على الشاطئ تقول إن الأرض منبسطة. ماذا تكتبين لها؟', ph: 'من هنا أرى…',
      react: ['توقعتِ أن أعلى السفينة يختفي أولًا. فكّري في البحر المنحني بينك وبينها.', 'توقعتِ أن أسفل السفينة يختفي أولًا، وهذا ما يحدث فعلًا.', 'توقعتِ أن السفينة تختفي كلها معًا. فكّري في البحر المنحني بينك وبينها.'],
      hints: ['متى بدأ الأفق ينحني وأنتِ تصعدين؟', 'تخيلي نملة تمشي على كرة كبيرة. ماذا ترى حولها؟', 'استخدمي هذه الكلمات: الأفق، انحناء، جزء صغير.'],
      media: photo('prince-sultan', 'الأمير سلطان بن سلمان على متن ديسكفري، ١٩٨٥م', 'left') });
  },

  gameScene() {
    aimAt(); const t = T('shape'); let i = t.game[0] ? CLUES.length : 0, said = null; // said: إجابتها عن العبارة الحالية، ولا يظهر التصحيح قبلها
    const draw = () => {
      const end = i === CLUES.length, c = CLUES[i], ok = !end && said === c[1], last = i === CLUES.length - 1;
      trip.innerHTML = `${photo('cupola', 'الأرض من نافذة القبة في محطة الفضاء الدولية', 'dim')}<div class="case"><h2 class="${end ? '' : 'sr'}">${end ? 'أُغلق ملف القضية' : 'محققة الأدلة'}</h2>${end ? `<p>فرزتِ كل العبارات. أربعة أدلة تثبت أن الأرض كروية، وعبارتان لا تثبتان شيئًا.</p>` : `<p>هل يثبت هذا أن الأرض كروية؟ العبارة ${fmt(i + 1)} من ${fmt(CLUES.length)}</p><blockquote>${c[0]}</blockquote>`}<p role="status">${end || said === null ? '' : `<b>${ok ? 'أحسنتِ، ' : ''}${c[1] ? `${ok ? '' : 'بل '}هو دليل.` : `${ok ? '' : 'بل '}ليس دليلًا.`}</b> ${c[2]}`}</p><div class="row">${end ? '<button class="go" id="nx">إلى الأسئلة</button><button class="line" id="re">افرزيها من جديد</button>' : said === null ? '<button class="go alt" data-v="1">دليل</button><button class="go alt" data-v="0">ليس دليلًا</button>' : `<button class="go" id="on">${last ? 'أغلقي الملف' : 'العبارة التالية'}</button><button class="line" id="redo">أعيدي المحاولة</button>`}</div></div>`;
      $$('[data-v]').forEach(b => b.onclick = () => { said = !!+b.dataset.v; if (last) { t.game[0] = 1; save(); R.mark(); } draw(); $('#on').focus({ preventScroll: true }); });
      if ($('#redo')) $('#redo').onclick = () => { said = null; draw(); $('[data-v]').focus({ preventScroll: true }); };
      if ($('#on')) $('#on').onclick = () => { i++; said = null; draw(); const h = $('blockquote') || $('.case h2'); h.tabIndex = -1; h.style.outline = 0; h.focus({ preventScroll: true }); };
      if (end) { $('#nx').onclick = () => R.go('quiz'); $('#re').onclick = () => { i = 0; said = null; draw(); }; }
    };
    draw();
  },

  quiz() { aimAt({ star: 0 }); R.tick = () => climb(420, 0, view.wide ? -.55 : .5); quiz('shape'); },

  piece() {
    const ok = piece('shape', { steps: shape.steps, media: photo('apollo17', 'الأرض كما صورها رواد أبولو ١٧، والجزيرة العربية في أعلاها', 'globe'),
      facts: ['الأرض كروية، لكنها منبعجة قليلًا عند خط الاستواء ومفلطحة عند القطبين.', 'قطرها الاستوائي ١٢٧٥٧ كم، والقطبي ١٢٧١٤ كم. الفرق ٤٣ كم فقط.', 'تبدو لنا منبسطة لأننا نرى جزءًا صغيرًا منها.'],
      credit: 'الأرض: NASA/Apollo 17 crew. القبة: NASA/Scott Kelly. الأمير سلطان بن سلمان: NASA. مشهد الصعود محسوب من خريطة الأرض: Solar System Scope، ‏CC BY 4.0.' });
    aimAt(ok ? {} : { earth: view.wide ? { x: -.4, y: 0, r: .74 } : { x: 0, y: .38, r: .37 } });
  }
};
export default shape;
