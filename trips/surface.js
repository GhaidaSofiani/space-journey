// رحلة سطح الأرض
import { $, $$, R, X, T, fmt, calm, trip, aimAt, missions, photo, view } from '../core.js';
import { explain, quiz, piece, predict } from '../common.js';
import LAND from '../land.js';

const bits = Uint8Array.from(atob(LAND), c => c.charCodeAt(0));
const isLand = (lon, lat) => { const i = Math.min(179, Math.floor(90 - lat)) * 360 + Math.min(359, Math.floor(lon + 180)); return bits[i >> 3] >> (i & 7) & 1; };
const spotAt = (lon, lat) => `left:${(lon + 180) / 3.6}%;top:${(90 - lat) / 1.8}%`;
const PLACES = [['آسيا', 95, 48], ['إفريقيا', 20, 6], ['أمريكا الشمالية', -100, 47], ['أمريكا الجنوبية', -60, -14], ['القارة المتجمدة الجنوبية', 75, -78], ['أوروبا', 17, 51], ['أستراليا', 134, -25], ['المحيط الهادئ', -140, 5], ['المحيط الأطلسي', -38, 24], ['المحيط الهندي', 78, -20], ['المحيط المتجمد الجنوبي', -25, -62], ['المحيط المتجمد الشمالي', -5, 81]];
// الصورة، الخيارات، الصحيح، السبب
const SHOTS = [['everest', ['جبال الهمالايا في آسيا', 'صحراء الربع الخالي', 'جزر في المحيط الهندي'], 0, 'الثلوج على القمم والأودية العميقة بينها تدل على سلسلة جبال عالية.'], ['dead-sea', ['نهر النيل', 'البحر الميت', 'الخليج العربي'], 1, 'بحيرة مغلقة طويلة وسط أرض جافة، وفي جنوبها أحواض الملح.'], ['riyadh', ['حقل قمح في أستراليا', 'مدينة الرياض ليلًا', 'جليد القطب الشمالي'], 1, 'الخطوط المضيئة شوارع مدينة كبيرة، والظلام حولها صحراء.']];

const surface = {
  id: 'surface', name: 'سطح الأرض', img: 'map-surface', lab: 3, game: 2,
  steps: [['puzzle', 'اللغز'], ['lab', 'التجربة'], ['explain', 'الشرح'], ['game', 'الخريطة'], ['quiz', 'الأسئلة'], ['piece', 'الصفحة']],

  puzzle() {
    let l = -170; aimAt({ earth: view.wide ? { x: -.5, y: 0, r: 1.12 } : { x: 0, y: .55, r: .5 }, sunLon: 285, tilt: -8 }); R.tick = () => { if (!calm) l += .03; X.spin = -90 - l; };
    predict('surface', { h: 'لماذا تبدو الأرض زرقاء من الفضاء؟', opts: ['لأن الماء يغطي معظم سطحها', 'لأن سماءها زرقاء', 'لأن الجليد يغطي معظم سطحها'] });
  },

  labScene() {
    aimAt({ star: .5 }); const dots = [], seen = {};
    trip.innerHTML = `<div class="world"><img src="media/earth-day.jpg" alt="خريطة العالم من صور الأقمار الصناعية"><canvas width="1440" height="720" aria-hidden="true"></canvas><div class="hot"></div></div><div class="say" id="said"></div>`;
    const cx = $('.world canvas').getContext('2d'), pct = f => { const a = dots.filter(f); return a.length ? Math.round(a.filter(d => !d[2]).length / a.length * 100) : 0; };
    const add = k => { for (let i = 0; i < k; i++) { const lon = Math.random() * 360 - 180, lat = Math.asin(Math.random() * 2 - 1) * 57.29578, z = isLand(lon, lat); dots.push([lon, lat, z]); cx.beginPath(); cx.arc((lon + 180) * 4, (90 - lat) * 4, 7, 0, 7); cx.fillStyle = z ? '#ff7d3b' : '#a9dcff'; cx.fill(); cx.strokeStyle = '#04060b'; cx.stroke(); } };
    const throwBtn = '<button class="go" id="th">ارمي ٢٥ نيزكًا</button>', count = () => dots.length ? `<dl class="card"><div class="lead"><dt>في الماء</dt><dd>${fmt(pct(() => true))}٪</dd></div><div><dt>عدد النيازك</dt><dd>${fmt(dots.length)}</dd></div><div><dt>ماء النصف الشمالي</dt><dd>${fmt(pct(d => d[1] > 0))}٪</dd></div><div><dt>ماء النصف الجنوبي</dt><dd>${fmt(pct(d => d[1] <= 0))}٪</dd></div></dl>` : '';
    const thr = M => { $('#th').onclick = () => { add(25); if (M.n === 0 && dots.length >= 200) M.win(); else { M.note = M.n === 0 ? `بقي ${fmt(200 - dots.length)} نيزكًا حتى تستقر النسبة.` : ''; M.show(); } $('#th')?.focus({ preventScroll: true }); }; };
    const M = missions('surface', 'lab', 'المهمة', [
      { ask: 'أين تسقط النيازك أكثر؟', tip: 'ارمي ٢٠٠ نيزك عشوائيًا على الخريطة، وراقبي نسبة ما يسقط في الماء.', done: 'تغطي المياه نحو ٧١٪ من سطح الأرض. قارنيها بنسبتك، فكلما زاد عدد النيازك اقتربتِ منها أكثر.', extra: () => throwBtn, bind: thr },
      { ask: 'أي نصفي الأرض ماؤه أكثر؟', tip: 'ارمي مزيدًا من النيازك إذا احتجتِ، ثم اختاري.', done: 'النصف الجنوبي. معظم اليابسة، مثل آسيا وأوروبا وأمريكا الشمالية، تقع في الشمال.', extra: () => `<button class="line" data-h="0">الشمالي</button><button class="line" data-h="1">الجنوبي</button>${throwBtn}`, bind: M => { thr(M); $$('[data-h]').forEach(b => b.onclick = () => dots.length < 50 ? M.say('ارمي بعض النيازك أولًا حتى يكون عندك دليل.') : +b.dataset.h ? M.win() : M.say('قارني النسبتين مرة أخرى.')); } },
      { ask: 'زوري أعلى مكان وأخفض مكان', tip: 'اضغطي العلامتين البرتقاليتين على الخريطة لتشاهدي صورتيهما من الفضاء.', done: 'قمة إيفرست أعلى من سطح البحر بنحو ٨٨٥٠ مترًا، ومنطقة البحر الميت أخفض منه بنحو ٤١١ مترًا بحسب كتابك.' }
    ], ['فهمتُ، دعيني أشرح', 'explain']);
    M.onpick = (i, redo) => { if (!redo) return; if (i === 0) { dots.length = 0; cx.clearRect(0, 0, 1440, 720); } if (i === 2) delete seen.everest, delete seen['dead-sea']; };
    const show = M.show; M.top = count; M.show = () => { $('.hot').innerHTML = M.n === 2 ? `<button class="hotspot" style="${spotAt(86.9, 28)}" data-v="everest">إيفرست</button><button class="hotspot" style="${spotAt(35.5, 31.5)}" data-v="dead-sea">البحر الميت</button>` : ''; $$('.hotspot').forEach(b => b.onclick = () => look(b.dataset.v)); show(); };
    const look = v => {
      const w = document.createElement('div'); w.className = 'view'; w.innerHTML = `<img src="media/${v}.jpg" alt=""><p>${v === 'everest' ? 'إيفرست والهمالايا من محطة الفضاء الدولية. أعلى قمة على اليابسة.' : 'البحر الميت من القمر الصناعي لاندسات ٨. أخفض منطقة على اليابسة.'}</p><button class="go">العودة إلى الخريطة</button>`;
      trip.append(w); const b = $('button', w); b.focus(); b.onclick = () => { w.remove(); seen[v] = 1; if (seen.everest && seen['dead-sea']) M.win(); else $('.hotspot:not([data-v="' + v + '"])')?.focus(); };
    };
    M.show();
  },

  explain() {
    let l = 60; aimAt({ earth: view.wide ? { x: -.42, y: 0, r: .74 } : { x: 0, y: .37, r: .36 }, sunLon: 292, tilt: -30 }); R.tick = () => { if (!calm) l += .08; X.spin = -90 - l; };
    explain('surface', { h: 'كوكب الماء', ask: 'ماذا استنتجتِ عن توزيع الماء واليابسة بين نصفي الأرض الشمالي والجنوبي؟', ph: 'في النصف الجنوبي…',
      react: ['توقعتِ أن الماء هو السبب، والنيازك أكدت ذلك.', 'توقعتِ أن السماء هي السبب. ماذا أخبرتك النيازك؟', 'توقعتِ أن الجليد هو السبب. ماذا أخبرتك النيازك؟'],
      hints: ['قارني نسبة الماء في النصفين.', 'أين تقع معظم مساحة آسيا وأوروبا وأمريكا الشمالية؟', 'استخدمي هذه الكلمات: ٧١٪، القارات، المحيطات.'] });
  },

  gameScene() {
    aimAt({ star: .5 }); let k = 0, s = 0, right = false, order = PLACES.map((_, i) => i).sort(() => Math.random() - .5);
    trip.innerHTML = '<div class="world" id="stage"></div><div class="say" id="said"></div>';
    const M = missions('surface', 'game', 'الجزء', [
      { ask: '', tip: 'اضغطي الدائرة التي يقع فيها هذا الاسم.', done: 'وضعتِ القارات السبع والمحيطات الخمسة في أماكنها.' },
      { ask: 'أين التُقطت هذه الصورة؟', tip: 'ابحثي في الصورة عن دليل قبل أن تختاري.', done: 'قرأتِ الصور كما يقرؤها الجغرافيون: لاحظتِ ثم استنتجتِ.', extra: () => right ? '<button class="go" id="on">الصورة التالية</button>' : `<div class="ans">${SHOTS[s][1].map((o, i) => `<button data-o="${i}">${o}</button>`).join('')}</div>`,
        bind: M => { if (right) return $('#on').onclick = () => { s++; right = false; M.note = ''; M.show(); }; $$('[data-o]').forEach(b => b.onclick = () => { if (+b.dataset.o !== SHOTS[s][2]) return M.say('ليست هي. انظري إلى الألوان والأشكال مرة أخرى.'); if (s === SHOTS.length - 1) { s = 0; return M.win(); } right = true; M.note = `صحيح. ${SHOTS[s][3]}`; M.show(); $('#on').focus({ preventScroll: true }); }); } }
    ], ['إلى الأسئلة', 'quiz']);
    const show = M.show; M.onpick = () => { k = 0; s = 0; right = false; };
    M.show = () => {
      const g = $('#stage'); g.className = M.n ? 'world shot' : 'world';
      if (M.n) g.innerHTML = `<img src="media/${SHOTS[M.done ? 0 : s][0]}.jpg" alt="صورة من الفضاء">`;
      else {
        const got = i => M.done || order.indexOf(i) < k;
        g.innerHTML = `<img src="media/earth-day.jpg" alt="خريطة العالم">${PLACES.map(([n, x, y], i) => `<button class="slot ${got(i) ? 'set' : ''}" style="${spotAt(x, y)}" data-i="${i}" ${got(i) ? 'disabled' : ''} aria-label="${got(i) ? n : 'موقع مجهول'}">${got(i) ? n.replace('المحيط ', '').replace('القارة ', '') : ''}</button>`).join('')}`;
        $$('.slot', g).forEach(b => b.onclick = () => { if (+b.dataset.i !== order[k]) return M.say(`هذا موقع ${PLACES[b.dataset.i][0]}. ابحثي عن ${PLACES[order[k]][0]}.`); if (++k === PLACES.length) return M.win(); M.note = `صحيح. بقي ${fmt(PLACES.length - k)}.`; M.show(); });
      }
      show(); if (!M.n) $('h2', $('#said')).textContent = M.done ? 'اكتملت الخريطة' : `أين ${PLACES[order[k]][0]}؟`;
    };
    M.show();
  },

  quiz() { aimAt(); quiz('surface', photo('dead-sea', 'البحر الميت من القمر الصناعي لاندسات ٨')); },

  piece() {
    const ok = piece('surface', { steps: surface.steps, media: photo('everest', 'إيفرست والهمالايا من محطة الفضاء الدولية'),
      facts: ['يغطي الماء ٧١٪ من سطح الأرض، واليابسة ٢٩٪.', 'القارات سبع، أكبرها آسيا وأصغرها أستراليا. والمحيطات خمسة، أكبرها الهادئ وأصغرها المتجمد الشمالي.', 'الماء في النصف الجنوبي أكثر منه في النصف الشمالي.'],
      credit: 'إيفرست والرياض: NASA. البحر الميت: Landsat 8 (USGS/NASA). خريطة الأرض: Solar System Scope، ‏CC BY 4.0. حدود اليابسة: Natural Earth.' });
    aimAt(ok ? {} : { earth: view.wide ? { x: -.4, y: 0, r: .74 } : { x: 0, y: .38, r: .37 } });
  }
};
export default surface;
