// الفيديوهات وساحة الألعاب والمصادر: إثراء خارج النقاط المحسوبة
import { $, $$, R, D, save, esc, fmt, trip, aimAt, calm } from './core.js';

const NAMES = { planets: 'المجموعة الشمسية', shape: 'شكل الأرض', grid: 'خطوط الطول ودوائر العرض', day: 'الليل والنهار', seasons: 'الفصول الأربعة', surface: 'سطح الأرض' };
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const jump = () => { const e = R.focus && $(`[data-part=${R.focus}]`); R.focus = null; if (e) e.scrollIntoView({ block: 'start' }); };

/* رحلة، معرّف، الثواني، تاريخ النشر، القناة، العنوان عندنا، العنوان الأصلي، dub دبلجة عربية أو sub ترجمة عربية */
const V = [
  ['planets', 'MK5E_7hOi-k', 104, '2015-03-31', 'Jared Owen', 'أحجام الكواكب والمسافات بينها', 'How big is the solar system?', 'dub'],
  ['planets', 'iqeaPDyjFTs', 117, '2023-03-27', 'MBC3', 'جولة بين الكواكب', 'رحلة إلى عالم الكواكب: اكتشف زينة السماء'],
  ['planets', 'vJUHXNRityg', 197, '2018-11-28', 'iEN', 'المجموعة الشمسية', 'النظام الشمسي'],
  ['shape', 'o_W280R_Jt8', 162, '2012-12-28', 'minutephysics', 'عشرة أدلة على كروية الأرض', 'Top 10 reasons why we know the Earth is round', 'sub'],
  ['shape', 'Ym_KdV3l-lw', 231, '2019-12-08', 'باختصار', 'لماذا تختفي السفن خلف الأفق؟', 'أختفاء السفن خلف الانحناء - باختصار'],
  ['grid', '2rJwYN_SmOU', 89, '2012-08-06', 'JaviSoar', 'الفرق بين خطوط الطول ودوائر العرض', 'كيفية التمييز بين خطوط الطول ودوائر العرض', 'dub'],
  ['grid', 'lmZn8USgNdU', 266, '2022-03-11', 'مفيد', 'خطوط الطول ودوائر العرض', 'ما هي خطوط الطول ودوائر العرض ؟'],
  ['day', 'Dg3ykgbpoEY', 122, '2020-09-16', 'MBC3', 'كيف يحدث الليل والنهار؟', 'كيف يحدث الليل والنهار؟'],
  ['day', 'D9Fy_4DgGAg', 141, '2016-12-14', 'امرح وتعلم', 'دوران الأرض حول محورها', 'الليل والنهار | دوران الأرض حول نفسها'],
  ['seasons', '1r3adNq6CfQ', 113, '2020-09-02', 'MBC3', 'سبب حدوث الفصول', 'سبب حدوث فصول السنة الأربعة'],
  ['seasons', 'X_LIfG5aRcg', 146, '2020-03-04', 'منصة راويتي', 'كيف تتعاقب الفصول؟', 'كيف تحدث الفصول الأربعة من منصة راويتي'],
  ['seasons', 'ib_SdGar07k', 86, '2021-02-25', 'Star Walk', 'ميل المحور والفصول', 'ما سبب حدوث الفصول على الأرض؟ | Star Walk Kids', 'dub'],
  ['surface', 'S2I-9nPxnV8', 217, '2021-01-23', 'Star Mind', 'قارات العالم السبع', 'قارات العالم السبع | The 7 Continents in Arabic'],
  ['surface', 'EJLu6hCsjN4', 159, '2017-03-24', 'Tabshura App', 'أغنية القارات والمحيطات', 'أغنية القارّات والمحيطات'],
  ['surface', 'HXIIN8JFvjI', 222, '2017-02-27', 'عَالَم ضَاد', 'القارات وما يحيط بها', 'قارات العالم في الجغرافيا من عالم ضاد']
];
const clock = s => `${fmt(Math.floor(s / 60))}:${s % 60 < 10 ? '٠' : ''}${fmt(s % 60)}`;
const watch = id => `https://www.youtube.com/watch?v=${id}`;
const parts = f => Object.entries(NAMES).map(([k, n]) => `<section class="part" data-part="${k}"><h3>${n}</h3>${f(k)}</section>`).join('');

export const videos = {
  id: 'videos', name: 'الفيديوهات', steps: [['all', 'الفيديوهات']], free: true, hall: true,
  all() {
    aimAt({ star: .45 });
    trip.innerHTML = `<article class="hall"><h2>شاهدي وافهمي</h2><p class="lead">مقاطع قصيرة لكل رحلة. اضغطي الصورة ليعمل المقطع في مكانه.</p>${parts(k => `<div class="reel">${V.filter(v => v[0] === k).map(([, id, s, , ch, t, , w]) => `<figure><div class="tv" data-v="${id}" data-w="${w || ''}"></div><figcaption><b>${t}</b><span>${ch}${w ? `، ${w === 'dub' ? 'بدبلجة عربية' : 'بالإنجليزية مع ترجمة عربية'}` : ''}</span><a href="${watch(id)}" target="_blank" rel="noopener">فتحه في يوتيوب</a></figcaption></figure>`).join('')}</div>`)}</article>`;
    const info = id => V.find(v => v[1] === id);
    const still = e => { const v = info(e.dataset.v); e.innerHTML = `<button aria-label="تشغيل: ${v[5]}، ${clock(v[2])}"><img src="https://i.ytimg.com/vi/${v[1]}/hqdefault.jpg" alt="" loading="lazy"><i></i><small>${clock(v[2])}</small></button>`; $('img', e).onerror = x => x.target.remove(); $('button', e).onclick = () => { $$('.tv iframe', trip).forEach(f => still(f.parentNode)); play(e); }; };
    const play = e => { const v = info(e.dataset.v); e.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v[1]}?autoplay=1&rel=0&playsinline=1&hl=ar${v[7] === 'sub' ? '&cc_load_policy=1&cc_lang_pref=ar' : ''}" title="${v[5]}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; $('iframe', e).focus(); };
    $$('.tv', trip).forEach(still); jump();
  }
};

/* رحلة، رقم النشاط، رمز التضمين، نوع اللعبة، الاسم عندنا، الاسم الأصلي، صاحبة النشاط */
const W = [
  ['planets', 88153942, 'fbb2ab44e6344cf2b4d1e04cc4f00897', 'رتّبي الكواكب من الشمس', 'ترتيب كواكب المجموعة الشمسية', 'noname9130'],
  ['planets', 5968104, '728add3903a8424cb6a76247f9ae5e27', 'ترتيب الكواكب', 'ترتيب الكواكب', 'ablamoudhi'],
  ['planets', 8646779, '20d638890f33421797ce20caeb75eb0c', 'طابقي كل كوكب بموقعه', 'ترتيب الكواكب في المجموعة الشمسية', 'lobnakittany'],
  ['planets', 44197832, 'ad13accb0ea9455a896cfaa421a3ddc4', 'صنّفي الكواكب', 'كواكب المجموعة الشمسية', 'hmkhateeb9'],
  ['grid', 13088247, 'd43ff5f8b2474560b7821532e178f41e', 'أسئلة الطول والعرض', 'خطوط الطول ودوائر العرض', 'hanan55'],
  ['grid', 100056623, 'e0a9349fd57244eab416406aa6ff3d82', 'افتحي الصندوق', 'خطوط الطول ودوائر العرض', 'shahdz062013'],
  ['grid', 37326509, '49a7cb37deaa4f76a22ca6d18786f07c', 'تحدي الخطوط والدوائر', 'خطوط الطول ودوائر العرض', 'manal21434'],
  ['grid', 13449706, 'e684df68aa4347f3b187e6a6a4957dc1', 'مطابقة الخطوط والدوائر', 'خطوط الطول ودوائر العرض', 'fatmtalhjy7'],
  ['day', 4301784, '7baa6afbce8a49c8956b3226f58e73d9', 'الحركة اليومية والسنوية', 'الحركة اليومية والحركة السنوية للأرض', 'amera6']
];
const NASA = [
  ['switch-a-roo/en', 'بدّلي أماكن الكواكب', 'Solar System Switch-a-Roo'], ['explore-mars/en', 'قودي مركبة على المريخ', 'Explore Mars'],
  ['snap-it-eclipse-game/en', 'صوّري الكسوف', 'Snap It! An Eclipse Photo Adventure'], ['ocean-currents/en', 'تيارات المحيط', 'Go With the Flow']
];
const OWN = { memory: ['shape', 'ذاكرة الأرض'], order: ['surface', 'من الأكبر إلى الأصغر'] };
export const games = {
  id: 'arena', name: 'ساحة الألعاب', steps: [['all', 'الألعاب'], ['play', 'اللعبة']], free: true, hall: true,
  all() {
    aimAt({ star: .45 }); const go = (id, t, by) => `<button data-g="${id}"><b>${t}</b><span>${by}</span></button>`;
    const list = k => W.filter(w => w[0] === k).map(w => go(w[1], w[3], `Wordwall، إعداد ${w[5]}`)).join('') + Object.entries(OWN).filter(([, o]) => o[0] === k).map(([id, o]) => go(id, o[1], 'لعبة الموقع')).join('');
    trip.innerHTML = `<article class="hall"><h2>ساحة الألعاب</h2><p class="lead">اختاري لعبة وتفتح لك هنا. اللعب اختياري ولا يؤثر في نقاط رحلتك.</p>${Object.entries(NAMES).filter(([k]) => k !== 'seasons').map(([k, n]) => `<section class="part" data-part="${k}"><h3>${k === 'day' ? 'حركتا الأرض' : n}</h3><div class="picks">${list(k)}</div></section>`).join('')}<section class="part"><h3>ألعاب ناسا</h3><div class="picks">${NASA.map(([u, t]) => `<a href="https://spaceplace.nasa.gov/${u}/" target="_blank" rel="noopener"><b>${t}</b><span>بالإنجليزية، تفتح في صفحة ناسا</span></a>`).join('')}</div></section></article>`;
    $$('[data-g]', trip).forEach(b => b.onclick = () => { D.game = b.dataset.g; save(); R.go('play'); });
    if (R.focus === 'seasons') R.focus = 'day'; jump();
  },
  play() {
    aimAt({ star: .45 }); const g = D.game; if (g === 'memory') return memory(); if (g === 'order') return order();
    const w = W.find(x => x[1] === +g); if (!w) return R.go('all');
    trip.innerHTML = `<div class="stage"><div class="row"><h2>${w[3]}</h2><button class="line" data-out>كل الألعاب</button></div><iframe src="https://wordwall.net/ar/embed/${w[2]}?ref=oembed" title="${w[3]}" allow="fullscreen" allowfullscreen></iframe><p class="credit">Wordwall، إعداد ${w[5]}. <a href="https://wordwall.net/ar/resource/${w[1]}" target="_blank" rel="noopener">إن لم تظهر اللعبة افتحيها في صفحتها</a></p></div>`;
    out();
  }
};
const out = () => $$('[data-out]', trip).forEach(b => b.onclick = () => R.go('all'));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* لعبة الذاكرة: من أسئلة «شكل الأرض» في بنك الأسئلة */
const PAIRS = [['طول القطر القطبي', '١٢٧١٤ كم'], ['طول القطر الاستوائي', '١٢٧٥٧ كم'], ['مساحة سطح الأرض', 'نحو ٥١٠ ملايين كم²'], ['موضع انبعاج الأرض', 'خط الاستواء'], ['موضع تفلطح الأرض', 'القطبان'], ['أول رائد فضاء عربي مسلم', 'الأمير سلطان بن سلمان']];
function memory() {
  const cards = shuffle(PAIRS.flatMap((p, i) => p.map(t => ({ i, t })))); let open = [], got = 0, tries = 0, lock = false;
  trip.innerHTML = `<div class="stage own"><div class="row"><h2>ذاكرة الأرض</h2><button class="line" data-out>كل الألعاب</button></div><p role="status">اقلبي بطاقتين، واجمعي كل وصف بما يناسبه.</p><div class="flip">${cards.map((c, j) => `<button data-c="${j}" aria-label="بطاقة ${fmt(j + 1)} مقلوبة"><span></span></button>`).join('')}</div></div>`; out();
  const say = $('[role=status]', trip), face = (j, up) => { const b = $(`[data-c="${j}"]`, trip); b.classList.toggle('up', up); $('span', b).textContent = up ? cards[j].t : ''; b.setAttribute('aria-label', up ? cards[j].t : `بطاقة ${fmt(j + 1)} مقلوبة`); return b; };
  $$('[data-c]', trip).forEach(b => b.onclick = () => {
    const j = +b.dataset.c; if (lock || open.includes(j) || b.classList.contains('got')) return; face(j, true); open.push(j); if (open.length < 2) return;
    tries++; const [a, c] = open; open = [];
    if (cards[a].i === cards[c].i) { for (const k of [a, c]) $(`[data-c="${k}"]`, trip).classList.add('got'); got++; say.textContent = got < PAIRS.length ? `صحيح: ${PAIRS[cards[a].i].join('، ')}.` : `أحسنتِ. جمعتِ البطاقات كلها في ${fmt(tries)} محاولة.`; if (got === PAIRS.length) again(memory); }
    else { lock = true; say.textContent = 'ليستا زوجًا. تذكّري مكانيهما.'; setTimeout(() => { lock = false; if (say.isConnected) { face(a, false); face(c, false); } }, 1500); }
  });
}
const again = f => { const b = document.createElement('button'); b.className = 'go'; b.textContent = 'العبي مرة أخرى'; b.onclick = f; $('.stage', trip).append(b); b.scrollIntoView({ block: 'nearest' }); };

/* لعبة الترتيب: من أسئلة «سطح الأرض» في بنك الأسئلة */
const ROUNDS = [['أي قارة أكبر مساحة؟ اضغطيها بالترتيب.', ['آسيا', 'إفريقيا', 'أمريكا الشمالية', 'أمريكا الجنوبية'], 'آسيا ٣٠٪ من اليابسة، ثم إفريقيا ٢١٪، ثم أمريكا الشمالية ١٦٪، ثم أمريكا الجنوبية ١٢٪.'], ['والآن المحيطات، من الأكبر إلى الأصغر.', ['الهادئ', 'الأطلسي', 'الهندي', 'المتجمد الجنوبي', 'المتجمد الشمالي'], 'الهادئ أكبر المحيطات، والمتجمد الشمالي أصغرها.']];
function order(r = 0, slips = 0) {
  const [ask, right, why] = ROUNDS[r]; let n = 0;
  trip.innerHTML = `<div class="stage own"><div class="row"><h2>من الأكبر إلى الأصغر</h2><button class="line" data-out>كل الألعاب</button></div><p role="status">${ask}</p><ol class="stack"></ol><div class="toss">${shuffle(right).map(t => `<button>${t}</button>`).join('')}</div></div>`; out();
  const say = $('[role=status]', trip);
  $$('.toss button', trip).forEach(b => b.onclick = () => {
    if (b.textContent !== right[n]) { slips++; say.textContent = `${b.textContent} ليس دورها الآن. ابحثي عن الأكبر بين الباقي.`; if (r) say.textContent = `${b.textContent} ليس دوره الآن. ابحثي عن الأكبر بين الباقي.`; if (!calm) b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(0)' }], 260); return; }
    const li = document.createElement('li'); li.textContent = b.textContent; li.style.fontSize = `calc(var(--top) * ${1 - n * .16})`; $('.stack', trip).append(li); b.remove(); n++; say.textContent = n < right.length ? 'صحيح. وما الذي يليه؟' : why;
    if (n === right.length) { if (r < ROUNDS.length - 1) { const g = document.createElement('button'); g.className = 'go'; g.textContent = 'إلى المحيطات'; g.onclick = () => order(r + 1, slips); $('.stage', trip).append(g); g.focus({ preventScroll: true }); } else { say.textContent = `${why} ${slips ? `عدد الأخطاء ${fmt(slips)}. جرّبي أن تكمليها دون خطأ.` : 'أكملتِها دون أي خطأ.'}`; again(() => order()); } }
  });
}

/* المصادر والمراجع بنظام APA */
const wiki = f => `https://commons.wikimedia.org/wiki/File:${f}`;
const IMAGES = [
  ['ESO/S. Brunier', '٢٠٠٩', 'بانوراما درب التبانة', 'https://www.eso.org/public/images/eso0932a/', 'CC BY 4.0'],
  ['NASA/SDO', '٢٠١٠', 'الشمس بالأشعة فوق البنفسجية', wiki('The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg'), 'ملكية عامة'],
  ['NASA/Johns Hopkins APL/Carnegie Institution', '', 'عطارد بألوان معززة', wiki('Mercury_in_color_-_Prockter07-edit1.jpg'), 'ملكية عامة'],
  ['NASA/JPL-Caltech', '', 'الزهرة من مارينر ١٠', wiki('Venus_from_Mariner_10.jpg'), 'ملكية عامة'],
  ['NASA/Apollo 17 crew', '١٩٧٢', 'الأرض من أبولو ١٧', wiki('The_Earth_seen_from_Apollo_17.jpg'), 'ملكية عامة'],
  ['ESA & MPS for OSIRIS Team', '', 'المريخ بألوانه الحقيقية من روزيتا', wiki('OSIRIS_Mars_true_color_transparent_background.png'), 'CC BY-SA 3.0 IGO'],
  ['NASA, ESA, & A. Simon', '', 'المشتري من تلسكوب هابل', wiki('Jupiter_and_its_shrunken_Great_Red_Spot.jpg'), 'ملكية عامة'],
  ['NASA/JPL/Space Science Institute', '', 'زحل وقت الاعتدال من كاسيني', wiki('Saturn_during_Equinox.jpg'), 'ملكية عامة'],
  ['NASA/JPL-Caltech', '', 'أورانوس من فوياجر ٢', wiki('Uranus2.jpg'), 'ملكية عامة'],
  ['NASA', '', 'نبتون من فوياجر ٢', wiki('Neptune_Full.jpg'), 'ملكية عامة'],
  ['NASA', '١٩٨٥', 'الأمير سلطان بن سلمان في رحلة ديسكفري', wiki('Sultan_bin_Salman_bin_Abdulaziz_Al_Saud_logging_notes_STS-51-G.jpg'), 'ملكية عامة'],
  ['NASA/Scott Kelly', '', 'نافذة القبة في محطة الفضاء الدولية', wiki('ISS-43_Cupola_the_360_degree_observation_area.jpg'), 'ملكية عامة'],
  ['NASA Johnson Space Center', '٢٠٢٤', 'الرياض من محطة الفضاء الدولية', wiki('Riyadh%2C_Saudi_Arabia%27s_capital_and_largest_city_%28iss072e445326%29.jpg'), 'ملكية عامة'],
  ['NASA', '', 'مسارات النجوم فوق الجزيرة العربية', wiki('ISS-49_Star_trails_over_Arabian_Peninsula.jpg'), 'ملكية عامة'],
  ['NASA', '', 'إيفرست والهمالايا من محطة الفضاء الدولية', wiki('Everest_and_Himalayas_from_ISS.jpg'), 'ملكية عامة'],
  ['Landsat 8 (USGS/NASA)', '٢٠١٩', 'البحر الميت', wiki('Dead-sea_satellite_2019-07.jpg'), 'ملكية عامة'],
  ['NASA/DSCOVR', '٢٠١٥', 'الأرض تدور يومًا كاملًا', wiki('Earth-EpicDay260-20150917_%28cropped%29.gif'), 'ملكية عامة'],
  ['NASA/DSCOVR', '٢٠٢٣', 'الأرض في الانقلاب الصيفي', wiki('Dscvr_epic_northern_solstice_2023_06_22.gif'), 'ملكية عامة'],
  ['NASA/DSCOVR', '٢٠٢٢', 'الأرض في الانقلاب الشتوي', wiki('Dscvr_epic_southern_solstice_2022_12_21.gif'), 'ملكية عامة']
];
const link = u => `<a href="${u}" target="_blank" rel="noopener" dir="ltr">${esc(decodeURIComponent(u))}</a>`;
const stop = s => /[؟?!.]$/.test(s) ? s : s + '.';
const ref = (who, when, title, kind, where, url, tail = '') => `<li><bdi>${who}</bdi>. (${when || 'د.ت.'}). <cite>${title}</cite>${kind ? ` [${kind}]` : ''}. ${where ? stop(where) + ' ' : ''}${link(url)}${tail ? ` <span class="lic">الترخيص: <bdi>${tail}</bdi>.</span>` : ''}</li>`;
const day = d => { const [y, m, n] = d.split('-').map(Number); return `${fmt(y)}، ${fmt(n)} ${MONTHS[m - 1]}`; };
const latin = s => /^[A-Za-z]/.test(s), sorted = a => [...a].sort((x, y) => latin(x[0]) - latin(y[0]) || x[0].localeCompare(y[0], 'ar'));
export const sources = {
  id: 'sources', name: 'المصادر والمراجع', steps: [['all', 'المصادر']], sheet: true, free: true,
  all() {
    aimAt({ star: 0 });
    trip.innerHTML = `<article class="sheet refs"><h2>المصادر والمراجع</h2><p class="by">إعداد: <b>غيداء يحيى أحمد سفياني</b></p><p>التوثيق بنظام APA، الإصدار السابع. «د.ت.» تعني دون تاريخ معلن.</p>
      <section><h3>الكتاب المدرسي</h3><ul><li>المركز الوطني للمناهج. (١٤٤٨هـ/٢٠٢٦م). <cite>الدراسات الاجتماعية: الصف الأول المتوسط</cite>. وزارة التعليم، المملكة العربية السعودية. وحدة «الكون والأرض»، ص ١٠–٤٣.</li></ul><p>أُعيدت صياغة محتوى الوحدة في الموقع، وما يزيد على الكتاب معلَّم بأنه إثراء.</p></section>
      <section><h3>الصور</h3><ul>${sorted(IMAGES).map(([a, y, t, u, l]) => ref(a, y, t, 'صورة', u.includes('eso.org') ? 'المرصد الأوروبي الجنوبي' : 'ويكيميديا كومنز', u, l)).join('')}</ul><p>صُغّرت الصور وقُصّ بعضها لتناسب العرض. شمس المقدمة صورة حقيقية من مرصد ناسا، والحركة والتوهج وألسنة اللهب محاكاة أضفناها إليها.</p></section>
      <section><h3>الخرائط والبيانات</h3><ul>${ref('Solar System Scope', '', 'Solar textures', 'خرائط أسطح الكواكب والقمر', '', 'https://www.solarsystemscope.com/textures/', 'CC BY 4.0')}${ref('Natural Earth', '', '1:110m physical vectors', 'حدود اليابسة', '', 'https://www.naturalearthdata.com/downloads/110m-physical-vectors/', 'ملكية عامة')}${ref('Frohn, O.', '', 'd3-celestial', 'مواقع النجوم ولمعانها', 'GitHub', 'https://github.com/ofrohn/d3-celestial', 'BSD-3-Clause')}</ul></section>
      <section><h3>الفيديوهات</h3><ul>${sorted(V.map(v => [v[4], v])).map(([c, v]) => ref(c, day(v[3]), v[6], 'فيديو', 'يوتيوب', watch(v[1]))).join('')}</ul><p>تُعرض من يوتيوب مباشرة، وحقوقها لأصحابها.</p></section>
      <section><h3>الألعاب</h3><ul>${sorted(W.map(w => [w[5], w])).map(([c, w]) => ref(c, '', w[4], 'لعبة تفاعلية', 'Wordwall', `https://wordwall.net/ar/resource/${w[1]}`)).join('')}${NASA.map(([u, , t]) => ref('NASA Space Place', '', t, 'لعبة تفاعلية', '', `https://spaceplace.nasa.gov/${u}/`)).join('')}</ul><p>أصحاب ألعاب Wordwall مذكورون بأسماء حساباتهم كما تظهر في الموقع.</p></section>
      <section><h3>الأدوات والخط</h3><ul>${ref('three.js authors', '٢٠٢٤', 'three.js (r170)', 'مكتبة برمجية', '', 'https://threejs.org/', 'MIT')}${ref('Google Fonts', '', 'Alexandria', 'خط', '', 'https://fonts.google.com/specimen/Alexandria', 'SIL OFL 1.1')}</ul></section></article>`;
  }
};
