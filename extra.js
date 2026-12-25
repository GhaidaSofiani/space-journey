// ما قبل الرحلات وما بعدها: الاستعداد، الفضاء العميق، المهمة الختامية، الدفتر، غرفة المعلمة
import { $, $$, R, S, X, D, T, save, esc, fmt, clamp, calm, trip, aimAt, dragOn, photo, view, count } from './core.js';
import { setPlanet } from './space.js';
import { TEST } from './quiz.js';

const right = a => a.reduce((n, x, i) => n + (x === TEST[i]?.ok), 0);

/* الاختبار القبلي والبعدي: الأسئلة نفسها، دون إظهار الإجابات أثناء الحل */
function exam(key, title, intro, end) {
  const a = D[key]; let i = Math.max(0, TEST.findIndex((_, j) => a[j] == null)), shut = count(a) === TEST.length;
  const show = () => {
    if (shut) { trip.innerHTML = `<div class="say full"><h2>${end.h}</h2><p>${end.p()}</p><div class="row"><button class="go" id="nx">${end.b}</button>${key === 'pre' ? '' : '<button class="line" id="see">راجعي إجاباتك</button>'}</div><div id="rev"></div></div>`; $('#nx').onclick = end.go;
      if ($('#see')) $('#see').onclick = e => { e.target.remove(); $('#rev').innerHTML = `<ol class="review">${TEST.map((z, j) => `<li class="${a[j] === z.ok ? 'ok' : ''}"><b>${z.q}</b><span>${a[j] === z.ok ? 'إجابتك صحيحة: ' : `اخترتِ «${z.a[a[j]]}»، والصحيح: `}${z.a[z.ok]}</span></li>`).join('')}</ol>`; }; return; }
    const z = TEST[i];
    trip.innerHTML = `<div class="say full"><p>${title}، السؤال ${fmt(i + 1)} من ${fmt(TEST.length)}</p><div class="dots" role="group" aria-label="أسئلة الاختبار">${TEST.map((_, j) => `<button data-j="${j}" aria-label="السؤال ${fmt(j + 1)}${a[j] != null ? '، أُجيب' : ''}" class="${a[j] != null ? 'did' : ''}" ${j === i ? 'aria-current="step"' : ''}></button>`).join('')}</div><h2 class="q">${z.q}</h2><div class="ans">${z.a.map((t, j) => `<button data-a="${j}" aria-pressed="${a[i] === j}">${t}</button>`).join('')}</div>${i === 0 && !count(a) ? `<p>${intro}</p>` : ''}${count(a) === TEST.length ? '<button class="go" id="fin">أنهي الاختبار</button>' : ''}</div>`;
    $$('[data-j]', trip).forEach(b => b.onclick = () => { i = +b.dataset.j; show(); });
    $$('[data-a]', trip).forEach(b => b.onclick = () => { a[i] = +b.dataset.a; save(); R.mark(); const n = TEST.findIndex((_, j) => a[j] == null); if (n >= 0) i = n; show(); (n >= 0 ? $('[data-a]', trip) : $('#fin')).focus({ preventScroll: true }); });
    if ($('#fin')) $('#fin').onclick = () => { shut = true; show(); };
  };
  show();
}

const BADGES = [['saturn', 'زحل'], ['jupiter', 'المشتري'], ['mars', 'المريخ'], ['neptune', 'نبتون'], ['earth', 'الأرض'], ['venus', 'الزهرة']];
export const ready = {
  id: 'ready', name: 'الاستعداد', steps: [['name', 'الاسم'], ['pre', 'فحص الجاهزية'], ['launch', 'الإقلاع']],
  nameScene() {
    aimAt({ earth: view.wide ? { x: -.4, y: -.05, r: .7 } : { x: 0, y: .45, r: .34 } }); R.tick = () => { if (!calm) R.goal += .008; };
    trip.innerHTML = `<div class="say full"><h2>بأي اسم تسافرين؟</h2><p>اختاري اسمًا مستعارًا، وليس اسمك الحقيقي. يبقى في متصفحك فقط.</p><label for="nick">الاسم المستعار</label><input id="nick" maxlength="20" autocomplete="off" value="${esc(D.name)}"><p id="bl">شارتك</p><div class="badges" role="group" aria-labelledby="bl">${BADGES.map(([k, n]) => `<button data-b="${k}" aria-label="${n}" aria-pressed="${D.badge === k}"><img src="media/t-${k}.jpg" alt=""></button>`).join('')}</div><button class="go" id="nx">إلى فحص الجاهزية</button></div>`;
    const i = $('#nick'), nx = $('#nx'), chk = () => { nx.disabled = !i.value.trim(); }; chk();
    i.oninput = () => { D.name = i.value.trim(); D.badge ||= 'saturn'; chk(); save(); R.mark(); };
    $$('[data-b]').forEach(b => b.onclick = () => { D.badge = b.dataset.b; save(); $$('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    nx.onclick = () => R.go('pre');
  },
  pre() {
    setPlanet('mars'); aimAt({ planet: view.wide ? { x: -.62, y: -.1, r: 1 } : { x: 0, y: .6, r: .4 }, sunLon: 320 }); R.tick = () => { if (!calm) X.bodySpin += .002; };
    exam('pre', 'فحص الجاهزية', 'أجيبي بما تعرفينه الآن. لن تظهر الإجابات الصحيحة، وستعودين إلى الأسئلة نفسها بعد الرحلات لتري الفرق.', { h: 'اكتمل فحص الجاهزية', p: () => 'حُفظت إجاباتك. ستعودين إليها بعد الرحلات.', b: 'إلى الإقلاع', go: () => R.go('launch') });
  },
  launch() {
    aimAt({ earth: { x: 0, y: -1.5, r: 1.1 } });
    trip.innerHTML = `<div class="launch"><h2>${D.name ? `مستعدة يا ${esc(D.name)}؟` : 'مستعدة؟'}</h2><p>سجل الأرض ناقص، وأنتِ من سيعيد صفحاته الست.</p><output id="cd" aria-live="assertive"></output><button class="go" id="nx">ابدئي العد التنازلي</button></div>`;
    $('#nx').onclick = e => {
      D.launched = 1; save(); R.mark(); if (calm) return R.map(); e.target.remove(); let n = 5, f = 0;
      R.tick = () => { if (f++ % 60 === 0) { if (n === 0) { R.tick = () => {}; return R.map(); } $('#cd').textContent = fmt(n--); } if (n < 1) S.earth.y -= .012; };
    };
  }
};

/* الفضاء العميق: إثراء خارج الكتاب، ولا يدخل في الاختبار */
const PHASES = [[1.5, 'المحاق'], [6, 'هلال أول الشهر'], [9, 'التربيع الأول'], [13.3, 'أحدب متزايد'], [16.3, 'البدر'], [20.6, 'أحدب متناقص'], [23.7, 'التربيع الثاني'], [28, 'هلال آخر الشهر'], [30, 'المحاق']];
const did = k => { if (!D.deep[k]) { D.deep[k] = 1; save(); R.mark(); } };
export const deep = {
  id: 'deep', name: 'الفضاء العميق', note: 'إثراء', steps: [['moon', 'أطوار القمر'], ['eclipse', 'الكسوف'], ['rocks', 'الأجرام'], ['galaxy', 'المجرة'], ['saudi', 'روادنا']],
  moon() {
    let d = 4, to = 4; const sl = () => 90 - to / 29.53 * 360, m = view.wide ? { x: -.38, y: .04, r: .74 } : { x: 0, y: .38, r: .36 }; aimAt({ moon: m, sunLon: sl() }); S.sunLon = sl();
    trip.innerHTML = `<div id="grab"></div><div class="say"><h2 id="ph"></h2><p>القمر لا يضيء بذاته. نرى منه الجزء الذي تضيئه الشمس ويواجهنا، فيتغير شكله خلال الشهر.</p><p>اسحبي القمر، أو حرّكي الشريط من أول الشهر إلى آخره.</p></div><input class="time" style="bottom:3vh" id="time" type="range" dir="ltr" min="0" max="29.5" step="0.1" value="4" aria-label="اليوم من الشهر القمري">`;
    const t = $('#time'); t.oninput = () => { to = +t.value; }; dragOn($('#grab'), dx => { to = clamp(to + dx * .04, 0, 29.5); t.value = to; }); let far = 0;
    R.tick = () => { d += (to - d) * (calm ? 1 : .15); S.sunLon = 90 - d / 29.53 * 360; aimAt({ moon: m, sunLon: S.sunLon }); const p = `${PHASES.find(x => d <= x[0])[1]}، اليوم ${fmt(Math.floor(d) + 1)}`; if ($('#ph').textContent !== p) $('#ph').textContent = p; far = Math.max(far, d); if (far > 25) did('moon'); };
  },
  eclipse() {
    let kind = 0, v = 0, to = 0; const seen = [0, 0], w = view.wide, c = w ? { x: -.36, y: .04 } : { x: 0, y: .38 }, r = w ? .56 : .3;
    trip.innerHTML = `<div id="grab"></div><div class="say"><div class="row"><button class="line" data-k="0">كسوف الشمس</button><button class="line" data-k="1">خسوف القمر</button></div><h2></h2><p id="ex"></p></div><input class="time" style="bottom:3vh" id="time" type="range" dir="ltr" min="0" max="1" step="0.005" value="0" aria-label="حركة القمر">`;
    const t = $('#time'); t.oninput = () => { to = +t.value; }; dragOn($('#grab'), dx => { to = clamp(to + dx / 600); t.value = to; });
    const set = k => { kind = k; v = to = 0; t.value = 0; $('h2', trip).textContent = k ? 'الأرض بين الشمس والقمر' : 'القمر بين الشمس والأرض'; $('#ex').textContent = k ? 'يدخل القمر في ظل الأرض فيحمرّ لونه. حافة الظل مستديرة، وهذا من أدلة كروية الأرض. مشاهدته بالعين آمنة.' : 'يحجب القمر ضوء الشمس عن جزء من الأرض. لا تنظري إلى الشمس مباشرة أبدًا، حتى وقت الكسوف.'; $$('[data-k]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.k === k); b.onclick = () => set(+b.dataset.k); }); };
    set(0);
    R.tick = () => {
      v += (to - v) * (calm ? 1 : .12); const off = (1 - 2 * v), k = view.h / view.w;
      if (kind) { S.sunLon = 270; X.shade = [off * 4.2, .5, 2.6]; aimAt({ moon: { ...c, r }, sunLon: 270 }); }
      else { S.sunLon = 90; X.shade = null; aimAt({ sun: { ...c, r: r * .97, a: 1 }, moon: { x: c.x + off * r * 2.3 * k, y: c.y, r }, sunLon: 90 }); S.moon.x = c.x + off * r * 2.3 * k; }
      if (Math.abs(off) < .06) { seen[kind] = 1; if (seen[0] && seen[1]) did('eclipse'); }
    };
  },
  rocks() {
    aimAt({ moon: view.wide ? { x: -.6, y: -.2, r: .7 } : { x: .3, y: .62, r: .3 }, sunLon: 330 });
    const Q = [['يلمع في السماء ثم يحترق كله في الغلاف الجوي.', 0], ['يصل جزء منه إلى سطح الأرض.', 1], ['كتلة صخرية، ومعظم أمثالها بين المريخ والمشتري.', 2], ['نواة صلبة يتبعها ذيل غازي مضيء، ومداره بيضوي.', 3]], N = ['شهاب', 'نيزك', 'كويكب', 'مذنب']; let i = 0, right = false, msg = '';
    const show = () => { const end = i === 4; trip.innerHTML = `<div class="say full"><h2>${end ? 'عرفتِها كلها' : Q[i][0]}</h2><p aria-live="polite">${end ? 'الشهاب يحترق، والنيزك يصل، والكويكب صخرة تدور حول الشمس، والمذنب له ذيل.' : msg || 'اختاري الاسم الذي يناسب الوصف.'}</p><div class="ans">${end || right ? '' : N.map((n, j) => `<button data-a="${j}">${n}</button>`).join('')}</div>${end ? '<div class="row"><button class="go" id="nx">إلى المجرة</button><button class="line" id="redo">أعيدي المحاولة</button></div>' : right ? '<button class="go" id="on">الوصف التالي</button>' : ''}</div>`;
      if ($('#on')) $('#on').onclick = () => { i++; right = false; msg = ''; show(); };
      $$('[data-a]', trip).forEach(b => b.onclick = () => { const ok = +b.dataset.a === Q[i][1]; msg = ok ? `صحيح، هذا ${N[Q[i][1]]}.` : `${N[b.dataset.a]}؟ اقرئي الوصف مرة أخرى.`; if (ok && i === 3) { i = 4; did('rocks'); } else right = ok; show(); $('#on')?.focus({ preventScroll: true }); }); if (end) { $('#nx').onclick = () => R.go('galaxy'); $('#redo').onclick = () => { i = 0; msg = ''; right = false; show(); }; } }; show();
  },
  galaxy() {
    aimAt({ star: 0 }); let x = 0; trip.innerHTML = `<div class="sky"></div><div id="grab"></div><div class="say low3"><h2>نحن هنا، داخل درب التبانة</h2><p>كل نجم ترينه بعينك ينتمي إلى مجرتنا، وشمسنا واحدة من مئات المليارات. هذا الشريط هو قرص المجرة كما يبدو من داخلها.</p><p>اسحبي السماء لتلتفّي حولك.</p></div>`;
    dragOn($('#grab'), dx => { x += dx; }, () => did('galaxy')); R.tick = () => { if (!calm && !R.dragging) x -= .25; $('.sky').style.backgroundPositionX = x + 'px'; };
  },
  saudi() {
    aimAt(); did('saudi'); trip.innerHTML = `${photo('prince-sultan', 'الأمير سلطان بن سلمان على متن ديسكفري، ١٩٨٥م', 'left')}<div class="say full"><h2>من هنا إلى المدار</h2><ul class="facts"><li>١٩٨٥م: الأمير سلطان بن سلمان، أول رائد فضاء عربي مسلم، على متن المكوك ديسكفري.</li><li>مايو ٢٠٢٣م: ريانة برناوي، أول رائدة فضاء سعودية، في رحلة إلى محطة الفضاء الدولية.</li><li>وفي الرحلة نفسها: علي القرني، رائد فضاء سعودي.</li></ul><h2 class="q">من التالية؟</h2><p class="credit">الصورة: NASA. خريطة درب التبانة: Solar System Scope، ‏CC BY 4.0.</p></div>`;
  }
};

/* المهمة الختامية */
const FAR = [['قريب من نجمه', .97], ['في الوسط', .5], ['بعيد عن نجمه', .06]];
const effects = p => [
  p.far === 0 ? 'حار جدًا، ويتبخر معظم مائه.' : p.far === 2 ? 'متجمد، ويغطي الجليد معظم سطحه.' : p.water < 10 ? 'معتدل الحرارة، لكنه صحراء جافة.' : 'معتدل الحرارة، والماء سائل على سطحه.',
  p.tilt < 5 ? 'لا تتعاقب عليه الفصول.' : p.tilt < 35 ? 'فصوله معتدلة تشبه فصول الأرض.' : 'فصوله شديدة الاختلاف بين الصيف والشتاء.',
  `ليله ونهاره معًا ${fmt(p.day)} ساعة، أي نحو ${fmt(Math.round(p.day / 2))} ساعة لكل منهما.`
];
const planetScene = () => { const p = D.planet; aimAt({ gen: view.wide ? { x: -.4, y: 0, r: .72 } : { x: 0, y: .42, r: .33 }, sunLon: 325 }); X.water = p.water / 100; X.heat = FAR[p.far][1]; X.lean = p.tilt; R.tick = () => { if (!calm) X.bodySpin += .12 / p.day; }; };
export const final = {
  id: 'final', name: 'المهمة الختامية', steps: [['design', 'صمّمي كوكبك'], ['why', 'التفسير'], ['post', 'اختبار العودة'], ['cert', 'الشهادة']],
  design() {
    const p = D.planet; planetScene();
    trip.innerHTML = `<div class="say full"><h2>صمّمي كوكبك</h2><label for="pn">اسم الكوكب</label><input id="pn" maxlength="24" autocomplete="off" value="${esc(p.name)}"><div class="knobs"><label>البعد عن النجم <b></b><input data-k="far" type="range" dir="ltr" min="0" max="2" step="1"></label><label>ميل المحور <b></b><input data-k="tilt" type="range" dir="ltr" min="0" max="90" step="1"></label><label>طول اليوم <b></b><input data-k="day" type="range" dir="ltr" min="6" max="96" step="2"></label><label>نسبة الماء <b></b><input data-k="water" type="range" dir="ltr" min="0" max="100" step="5"></label></div><button class="go" id="nx">هذا كوكبي</button></div>`;
    const sync = () => $$('[data-k]').forEach(i => { const k = i.dataset.k; i.value = p[k]; $('b', i.parentNode).textContent = k === 'far' ? FAR[p.far][0] : k === 'tilt' ? fmt(p.tilt) + '°' : k === 'day' ? fmt(p.day) + ' ساعة' : fmt(p.water) + '٪'; }); sync();
    $$('[data-k]').forEach(i => i.oninput = () => { p[i.dataset.k] = +i.value; save(); sync(); X.water = p.water / 100; X.heat = FAR[p.far][1]; X.lean = p.tilt; });
    const n = $('#pn'), nx = $('#nx'), chk = () => { nx.disabled = !n.value.trim(); }; chk(); n.oninput = () => { p.name = n.value.trim(); chk(); save(); }; nx.onclick = () => { p.done = 1; save(); R.go('why'); };
  },
  why() {
    planetScene(); const p = D.planet;
    trip.innerHTML = `<div class="say full"><h2>${p.name ? `ماذا يحدث على ${esc(p.name)}؟` : 'ماذا يحدث على كوكبك؟'}</h2><ul class="facts">${effects(p).map(e => `<li>${e}</li>`).join('')}</ul><label for="why">فسّري السبب: كيف أثّر البعد والميل والدوران على الحياة فيه؟</label><textarea id="why">${esc(D.why)}</textarea><div class="row"><button class="go" id="nx">احفظي تفسيري</button><button class="line" id="re">عدّلي الكوكب</button></div></div>`;
    const a = $('#why'), nx = $('#nx'), chk = () => { nx.disabled = !a.value.trim(); }; chk(); a.oninput = () => { D.why = a.value.slice(0, 1500); chk(); save(); R.mark(); }; nx.onclick = () => R.go('post'); $('#re').onclick = () => R.go('design');
  },
  post() {
    aimAt({ earth: view.wide ? { x: -.62, y: -.1, r: 1 } : { x: 0, y: .6, r: .4 } }); R.tick = () => { if (!calm) R.goal += .004; };
    exam('post', 'اختبار العودة', 'هذه أسئلة فحص الجاهزية نفسها. أجيبي بما تعرفينه الآن.', { h: 'عدتِ إلى الأرض', p: () => `أجبتِ إجابة صحيحة عن ${fmt(right(D.post))} من ${fmt(TEST.length)}.${count(D.pre) === TEST.length ? ` وقبل الرحلة كانت ${fmt(right(D.pre))}.` : ''}`, b: 'إلى الشهادة', go: () => R.go('cert') });
  },
  async cert() {
    aimAt(); const n = R.pages();
    trip.innerHTML = `<div class="diploma"><img id="cimg" alt="شهادة مستكشفة باسم ${esc(D.name || 'مستكشفة')}، واستعادة ${fmt(n)} من ٦ صفحات"><div class="row"><button class="go" id="sv" hidden>احفظي الشهادة</button>${n < 6 ? '<button class="line" id="lf">أكملي الصفحات الناقصة</button>' : ''}<p id="st" role="status">للحفظ على الجوال: اضغطي على الشهادة مطوّلًا.</p></div></div>`;
    if ($('#lf')) $('#lf').onclick = R.gaps;
    const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
    const [bg, bd] = await Promise.all([load('media/apollo17.jpg'), load(`media/t-${D.badge || 'saturn'}.jpg`), document.fonts?.load('800 60px Alexandria', 'أ').catch(() => {}), document.fonts?.load('300 40px Alexandria', 'أ').catch(() => {})]);
    if (!$('#cimg')) return; const c = document.createElement('canvas'); c.width = 1600; c.height = 1130; const x = c.getContext('2d'); x.fillStyle = '#04060b'; x.fillRect(0, 0, 1600, 1130); x.globalCompositeOperation = 'lighten'; x.drawImage(bg, -330, 90, 1010, 1010); x.globalCompositeOperation = 'source-over';
    x.direction = 'rtl'; x.textAlign = 'right'; const put = (t, y, f, col = '#f6f3ee') => { x.font = `${f} Alexandria, Tahoma, sans-serif`; x.fillStyle = col; x.fillText(t, 1500, y, 800); };
    put('شهادة مستكشفة', 250, '800 104px'); put('نشهد أن', 370, '300 40px'); put(D.name || 'المستكشفة', 480, '800 88px', '#a9dcff'); put(n === 6 ? 'استعادت صفحات سجل الأرض الست كلها' : n ? `استعادت ${fmt(n)} من ٦ صفحات من سجل الأرض` : 'بدأت البحث عن صفحات سجل الأرض', 590, '500 42px'); if (D.planet.name) put(`وصمّمت كوكب «${D.planet.name}»`, 665, '300 40px');
    put(new Date().toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }), 960, '300 34px'); put('رحلة المستكشفة', 1020, '500 34px'); x.save(); x.beginPath(); x.arc(1410, 800, 72, 0, 7); x.clip(); x.drawImage(bd, 1338, 728, 144, 144); x.restore();
    $('#cimg').src = c.toDataURL('image/jpeg', .9);
    if (!window.claude) { const b = $('#sv'); if (b) { b.hidden = false; $('#st').textContent = ''; b.onclick = () => c.toBlob(f => { const l = document.createElement('a'), u = URL.createObjectURL(f); l.href = u; l.download = 'certificate.jpg'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); }, 'image/jpeg', .9); } }
    try { const dl = await window.claude?.use?.('downloads'), b = $('#sv'); if (dl && b) { b.hidden = false; $('#st').textContent = ''; b.onclick = () => c.toBlob(async f => { try { await dl.save({ filename: 'certificate.jpg', data: f }); } catch { $('#st').textContent = 'لم تُحفظ. اضغطي على الشهادة مطوّلًا لحفظها.'; } }, 'image/jpeg', .9); } } catch {}
  }
};

/* دفتر المستكشفة */
export const notes = {
  id: 'notes', name: 'دفتر المستكشفة', steps: [['all', 'الدفتر']], sheet: true,
  all() {
    aimAt({ star: 0 }); const rows = R.trips.filter(t => T(t.id).guess !== null || T(t.id).text);
    trip.innerHTML = `<article class="sheet"><h2>${D.name ? `دفتر ${esc(D.name)}` : 'دفتر المستكشفة'}</h2>${rows.length ? '' : '<p>الدفتر فارغ الآن. ما تكتبينه في مشاهد «الشرح» يظهر هنا.</p><button class="go" id="mp">خريطة الرحلات</button>'}${rows.map(t => { const s = T(t.id); return `<section><h3>${t.name}</h3>${s.text ? `<p class="mine">${esc(s.text)}</p>` : '<p>لم تكتبي شرحك بعد.</p>'}<button class="line" data-t="${t.id}">${s.text ? 'عدّلي الشرح' : 'اكتبي الشرح'}</button></section>`; }).join('')}${D.planet.done ? `<section><h3>كوكب ${esc(D.planet.name)}</h3><p>${effects(D.planet).join(' ')}</p>${D.why ? `<p class="mine">${esc(D.why)}</p>` : ''}<button class="line" data-t="final">عودي إلى الكوكب</button></section>` : ''}</article>`;
    $$('[data-t]').forEach(b => b.onclick = () => b.dataset.t === 'final' ? R.go('design', 'final') : R.go('explain', b.dataset.t)); if ($('#mp')) $('#mp').onclick = R.map;
  }
};

/* غرفة المعلمة: تقارير تُنقل بالنسخ واللصق، دون خادم ودون أسماء حقيقية */
const pack = o => 'JR1.' + btoa(Array.from(new TextEncoder().encode(JSON.stringify(o)), c => String.fromCharCode(c)).join(''));
const unpack = s => { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.trim().replace(/^JR1\./, '')), c => c.charCodeAt(0)))); const str = (v, n) => String(v ?? '').slice(0, n), num = v => Number.isInteger(v) && v >= 0 && v <= TEST.length ? v : null; return { n: str(o.n, 20) || 'بلا اسم', p: Array.from({ length: 6 }, (_, i) => str(o.p?.[i], 5).replace(/[^dso]/g, 'o').padEnd(5, 'o')), pre: num(o.pre), post: num(o.post), x: Array.from({ length: 6 }, (_, i) => str(o.x?.[i], 400)), w: str(o.w, 600) }; };
const report = () => ({ n: D.name, p: R.trips.map(t => t.steps.slice(0, 5).map(([k]) => ({ did: 'd', late: 's' })[R.state(t.id, k)] || 'o').join('')), pre: count(D.pre) === TEST.length ? right(D.pre) : null, post: count(D.post) === TEST.length ? right(D.post) : null, x: R.trips.map(t => T(t.id).text.slice(0, 400)), w: D.why.slice(0, 600) });
export const teacher = {
  id: 'teacher', name: 'غرفة المعلمة', steps: [['all', 'الغرفة']], sheet: true,
  all() {
    aimAt({ star: 0 }); const L = { d: 'مكتمل', s: 'تم تجاوزه', o: 'لم يبدأ' };
    const draw = (msg = '') => {
      const rows = D.reports, avg = k => { const a = rows.map(r => r[k]).filter(v => v !== null); return a.length ? fmt(a.reduce((x, y) => x + y, 0) / a.length, 1) : '—'; };
      trip.innerHTML = `<article class="sheet"><h2>غرفة المعلمة</h2>
        <section><h3>تقرير هذا الجهاز</h3><p>تنسخ الطالبة رمز تقريرها وترسله إليك. الرمز يحوي اسمها المستعار وتقدمها ودرجتيها وشروحها.</p><button class="go" id="cp">انسخي رمز التقرير</button><textarea id="code" readonly rows="2" aria-label="رمز التقرير" dir="ltr">${pack(report())}</textarea></section>
        <section><h3>تقارير الطالبات</h3><p>الصقي الرموز هنا، رمزًا في كل سطر. تُحفظ في متصفحك فقط.</p><textarea id="in" rows="3" dir="ltr" aria-label="رموز التقارير"></textarea><div class="row"><button class="go" id="ad">أضيفي التقارير</button><p role="status">${msg}</p></div></section>
        ${rows.length ? `<section><p class="sum"><b>${fmt(rows.length)}</b> تقارير<b>${avg('pre')}</b> متوسط القبلي من ${fmt(TEST.length)}<b>${avg('post')}</b> متوسط البعدي من ${fmt(TEST.length)}</p><div class="scroll"><table><thead><tr><th>الطالبة</th>${R.trips.map(t => `<th>${t.name}</th>`).join('')}<th>القبلي</th><th>البعدي</th><th></th></tr></thead><tbody>${rows.map((r, i) => `<tr><th>${esc(r.n)}</th>${r.p.map((p, j) => `<td><span class="cells" role="img" aria-label="${[...p].map((c, k) => `${R.trips[j].steps[k][1]} ${L[c]}`).join('، ')}">${[...p].map(c => `<i class="${c}"></i>`).join('')}</span></td>`).join('')}<td>${r.pre === null ? '—' : fmt(r.pre)}</td><td>${r.post === null ? '—' : fmt(r.post)}</td><td><button class="line" data-d="${i}" aria-label="احذفي تقرير ${esc(r.n)}">حذف</button></td></tr>`).join('')}</tbody></table></div><p class="key"><span class="cells"><i class="d"></i></span> مكتمل <span class="cells"><i class="s"></i></span> تم تجاوزه <span class="cells"><i class="o"></i></span> لم يبدأ</p></section>
        <section><h3>شروح الطالبات</h3>${rows.map(r => `<details><summary>${esc(r.n)}</summary>${r.x.map((x, i) => x ? `<p><b>${R.trips[i].name}:</b> ${esc(x)}</p>` : '').join('') || '<p>لا توجد شروح.</p>'}${r.w ? `<p><b>تصميم الكوكب:</b> ${esc(r.w)}</p>` : ''}</details>`).join('')}</section>` : ''}</article>`;
      $('#cp').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText($('#code').value); b.textContent = 'نُسخ الرمز'; } catch { $('#code').select(); b.textContent = 'حدّدنا الرمز، انسخيه الآن'; } };
      $('#ad').onclick = () => { let ok = 0, bad = 0; for (const s of $('#in').value.split(/\s+/).filter(Boolean)) try { const r = unpack(s), i = D.reports.findIndex(q => q.n === r.n); i >= 0 ? D.reports[i] = r : D.reports.push(r); ok++; } catch { bad++; } save(); draw(ok || bad ? `أُضيف ${fmt(ok)}${bad ? `، وتعذرت قراءة ${fmt(bad)}` : ''}.` : 'الصقي رمزًا أولًا.'); };
      $$('[data-d]').forEach(b => b.onclick = () => { D.reports.splice(+b.dataset.d, 1); save(); draw('حُذف التقرير.'); });
    };
    draw();
  }
};
