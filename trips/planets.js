// رحلة المجموعة الشمسية
import { $, $$, R, T, view, fmt, big, clamp, calm, trip, aimAt, dragOn, missions, photo, save } from '../core.js';
import { X, setPlanet } from '../space.js';
import { explain, quiz, piece, onGuess } from '../common.js';

// البعد عن الشمس (مليون كم)، القطر (كم)، متوسط الحرارة (°م)، طول اليوم، الجاذبية مقارنة بالأرض
const P = [
  ['mercury', 'عطارد', 57.9, 4879, 167, '٥٩ يومًا من أيامنا', .38], ['venus', 'الزهرة', 108.2, 12104, 464, '٢٤٣ يومًا من أيامنا', .91],
  ['earth', 'الأرض', 149.6, 12757, 15, '٢٤ ساعة', 1], ['mars', 'المريخ', 228, 6792, -65, 'نحو ٢٥ ساعة', .38],
  ['jupiter', 'المشتري', 778.5, 142984, -110, 'نحو ١٠ ساعات', 2.36], ['saturn', 'زحل', 1432, 120536, -140, 'نحو ١١ ساعة', .92],
  ['uranus', 'أورانوس', 2867, 51118, -195, 'نحو ١٧ ساعة', .89], ['neptune', 'نبتون', 4515, 49528, -200, 'نحو ١٦ ساعة', 1.12]
];
const BAG = 5; // كتلة الحقيبة المدرسية بالكيلوجرام
const deg = t => `${t < 0 ? '−' : ''}${fmt(Math.abs(t))}°`;
const strip = (order, cur) => order.map(i => `<button data-p="${i}" aria-label="${P[i][1]}" ${i === cur ? 'aria-current="true"' : ''}><img src="media/t-${P[i][0]}.jpg" alt=""><span>${P[i][1]}</span></button>`).join('');

const planets = {
  id: 'planets', name: 'المجموعة الشمسية', img: 't-saturn', lab: 3, game: 1,
  steps: [['puzzle', 'اللغز'], ['lab', 'التجربة'], ['explain', 'الشرح'], ['game', 'الترتيب'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    const w = view.wide;
    aimAt({ sun: w ? { x: 1.25, y: -.3, r: .8, a: 1 } : { x: 1, y: .3, r: .2, a: 1 }, mercury: w ? { x: .2, y: -.05, r: .3 } : { x: .42, y: -.02, r: .15 }, venus: w ? { x: -.5, y: -.02, r: .48 } : { x: -.4, y: -.02, r: .24 }, sunLon: 312 });
    trip.innerHTML = `<div class="top"><h2>أيهما أشد حرارة؟</h2><p>عطارد أقرب إلى الشمس. اختاري الكوكب الذي تتوقعينه.</p></div><div class="duo"><button data-g="0">عطارد</button><button data-g="1">الزهرة</button></div>`;
    onGuess('planets');
  },

  labScene() {
    let i = 0, spin = 0; const w = view.wide;
    trip.innerHTML = `<div id="grab"></div><div class="say" id="said"></div><div class="planets" role="group" aria-label="اختاري كوكبًا"></div>`;
    dragOn($('#grab'), dx => { spin += dx * .008; });
    const show = k => {
      i = k; const [id] = P[i], big1 = w ? .74 : .33, r = id === 'saturn' ? big1 * .52 : big1, at = { x: w ? -.38 : 0, y: w ? .1 : .4, r };
      aimAt(id === 'earth' ? { earth: at, sunLon: 325 } : { planet: at, sunLon: 325 }); if (id !== 'earth') setPlanet(id);
      $('.planets').innerHTML = strip(P.map((_, j) => j), i); $$('.planets button').forEach(b => b.onclick = () => { show(+b.dataset.p); $('.planets [aria-current]').focus({ preventScroll: true }); });
      M.show();
    };
    const pick = ok => ({ extra: () => `<button class="go" id="this">هذا هو: ${P[i][1]}</button>`, bind: M => { $('#this').onclick = () => { const e = ok(P[i], i); e === true ? M.win() : M.say(e); }; } });
    const M = missions('planets', 'lab', 'المهمة', [
      { ask: 'أي كوكب هو الأشد حرارة؟', tip: 'تنقّلي بين الكواكب من الأسفل، وقارني الحرارة.', done: 'الزهرة، بنحو ٤٦٤ درجة. غلافها الجوي السميك يحبس الحرارة، فسبقت عطارد مع أنه أقرب إلى الشمس.', ...pick(p => p[0] === 'venus' || `${p[1]}: ${deg(p[4])} مئوية. يوجد كوكب أشد حرارة.`) },
      { ask: 'أين يتضاعف وزن حقيبتك المدرسية؟', tip: `تزن حقيبتك ${fmt(BAG)} كيلوجرامات على ميزان الأرض. راقبي الميزان في كل كوكب.`, done: 'المشتري، أكبر الكواكب. جاذبيته أقوى من ضعف جاذبية الأرض.', ...pick(p => p[0] === 'jupiter' || `في ${p[1]} يقرأ الميزان ${fmt(p[6] * BAG, 1)}، وهذا أقل من الضعف.`) },
      { ask: 'أي كوكب حرارته أقرب إلى حرارة الأرض؟', tip: 'متوسط حرارة الأرض ١٥ درجة. ابحثي عن أقل فرق.', done: 'المريخ، بنحو ٦٥ درجة تحت الصفر. هو الأقرب، ومع ذلك أبرد من أن نعيش عليه دون حماية.', ...pick(p => p[0] === 'mars' || (p[0] === 'earth' ? 'هذه الأرض نفسها. ابحثي عن كوكب آخر.' : `الفرق بين ${p[1]} والأرض ${fmt(Math.abs(p[4] - 15))} درجة. يوجد فرق أقل.`)) }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.top = () => { const p = P[i]; return `<dl class="card"><div class="lead"><dt>${p[1]}</dt><dd>${deg(p[4])}</dd></div><div><dt>البعد عن الشمس</dt><dd>${fmt(p[2], p[2] % 1 ? 1 : 0)} مليون كم</dd></div><div><dt>القطر</dt><dd>${big(p[3])} كم</dd></div><div><dt>طول اليوم</dt><dd>${p[5]}</dd></div><div><dt>حقيبتك على الميزان</dt><dd>${fmt(p[6] * BAG, 1)} كجم</dd></div></dl>`; };
    show(0); R.tick = () => { if (!calm && !R.dragging) spin += .0025; X.bodySpin = spin; X.spin = P[i][0] === 'earth' ? spin * 57 : null; };
  },

  explain() {
    setPlanet('venus'); aimAt({ planet: view.wide ? { x: -.42, y: 0, r: .72 } : { x: 0, y: .4, r: .3 }, sunLon: 325 }); R.tick = () => { if (!calm) X.bodySpin += .002; };
    explain('planets', { h: 'اكتبي تقرير الزهرة', ask: 'ما علاقة حرارة الكوكب ببعده عن الشمس؟ ولماذا خالفت الزهرة هذه العلاقة؟', ph: 'كلما ابتعد الكوكب…',
      react: ['توقعتِ أن عطارد هو الأشد حرارة. ماذا وجدتِ؟', 'توقعتِ أن الزهرة هي الأشد حرارة، وكان توقعك في مكانه.'],
      hints: ['قارني أول كوكب من جهة الشمس بآخر كوكب. ماذا حدث للحرارة؟', 'الآن قارني عطارد بالزهرة وحدهما. ما الذي يغلّف الزهرة؟', 'استخدمي هذه الكلمات: البعد، الغلاف الجوي، يحبس.'] });
  },

  gameScene() {
    const t = T('planets'), w = view.wide; aimAt({ sun: w ? { x: 1.02, y: -.06, r: .4, a: 1 } : { x: 1.05, y: .36, r: .1, a: 1 } });
    let next, fuel, mix, on;
    const start = () => { next = t.game[0] ? 8 : 0; fuel = 100; on = !t.game[0]; mix = P.map((_, i) => i).sort(() => Math.random() - .5); draw(t.game[0] ? 'رتّبتِ الكواكب الثمانية كلها.' : 'ابدئي بالأقرب إلى الشمس. كل خطأ يستهلك وقودًا.'); };
    const draw = msg => {
      trip.innerHTML = `<div class="top"><h2>رتّبي الكواكب قبل نفاد الوقود</h2><p aria-live="polite">${msg}</p><div class="fuel" role="progressbar" aria-label="الوقود"><i></i></div></div>
        <ol class="lane">${P.map((p, i) => `<li class="${i < next ? 'in' : ''}">${i < next ? `<img src="media/t-${p[0]}.jpg" alt=""><span>${p[1]}</span>` : fmt(i + 1)}</li>`).join('')}</ol>
        <div class="deck">${next === 8 ? '<button class="go" id="nx">إلى الأسئلة</button><button class="line" id="re">رتّبي مرة أخرى</button>' : on ? strip(mix.filter(i => i >= next)) : '<button class="go" id="re">املئي الوقود وحاولي من جديد</button>'}</div>`;
      $$('[data-p]', trip).forEach(b => b.onclick = () => {
        if (+b.dataset.p === next) { next++; if (next === 8) { on = false; t.game[0] = 1; save(); R.mark(); draw(`وصلتِ إلى نبتون، وبقي من الوقود ${fmt(Math.round(fuel))}٪.`); $('#nx').focus(); } else draw(`${P[next - 1][1]} في مكانه. ما الكوكب التالي؟`); }
        else { fuel -= 8; $('p', trip).textContent = `${P[b.dataset.p][1]} أبعد من ذلك.`; }
      });
      if ($('#nx')) $('#nx').onclick = () => R.go('quiz');
      if ($('#re')) $('#re').onclick = () => { t.game[0] = null; start(); };
    };
    start(); let last = performance.now();
    R.tick = () => { const n = performance.now(), dt = Math.min(.5, (n - last) / 1000); last = n; if (on) { fuel -= dt * 1.1; if (fuel <= 0) { fuel = 0; on = false; draw('نفد الوقود. تذكري: الصخرية القريبة أولًا، ثم العملاقة البعيدة.'); } } const f = $('.fuel i'); if (f) f.style.width = clamp(fuel, 0, 100) + '%'; };
  },

  quiz() { setPlanet('jupiter'); aimAt({ planet: view.wide ? { x: -.75, y: -.1, r: 1.15 } : { x: 0, y: .52, r: .42 }, sunLon: 315 }); R.tick = () => { if (!calm) X.bodySpin += .003; }; quiz('planets'); },

  piece() {
    const ok = piece('planets', { steps: planets.steps, media: photo('saturn', 'زحل كما صورته المركبة كاسيني', 'wideshot'),
      facts: ['الشمس نجم يشع الضوء والحرارة، وتدور حوله ثمانية كواكب معتمة.', 'تنخفض حرارة الكواكب عمومًا كلما ابتعدت عن الشمس، والزهرة تخالف ذلك بسبب غلافها الجوي السميك.', 'الأرض ثالثة الكواكب قربًا من الشمس، وخامستها حجمًا.'],
      credit: 'زحل: NASA/JPL/Space Science Institute. الشمس: NASA/SDO. عطارد: NASA/JHUAPL/Carnegie. المشتري: NASA, ESA, A. Simon. المريخ: ESA & MPS for OSIRIS Team، ‏CC BY-SA 3.0 IGO. بقية صور الكواكب: NASA/JPL. خرائط الكواكب: Solar System Scope، ‏CC BY 4.0.' });
    if (ok) aimAt(); else { setPlanet('saturn'); aimAt({ planet: view.wide ? { x: -.4, y: 0, r: .36 } : { x: 0, y: .4, r: .18 } }); R.tick = () => { if (!calm) X.bodySpin += .003; }; }
  }
};
export default planets;
