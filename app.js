// التنقل، المشهد الافتتاحي، الخريطة، وقائمة ما لم يكتمل
import { draw, lighter, load, size } from './space.js';
import { $, $$, R, S, D, T, save, fmt, clamp, calm, view, trip, flying, resetScene, count, RAD } from './core.js';
import planets from './trips/planets.js';
import shape from './trips/shape.js';
import grid from './trips/grid.js';
import day from './trips/day.js';
import seasons from './trips/seasons.js';
import surface from './trips/surface.js';
import { ready, deep, final, notes, teacher } from './extra.js';
import { beyond } from './beyond.js';
import { videos, games, sources } from './more.js';
import { TEST } from './quiz.js';
import { HELP } from './help.js';

const TRIPS = [planets, shape, grid, day, seasons, surface], ALL = Object.fromEntries([...TRIPS, ready, deep, final, notes, teacher, beyond, videos, games, sources].map(t => [t.id, t]));
R.trips = TRIPS;
const key = (p, ks) => { // قيمة بين نقاط زمنية بحركة ناعمة
  if (p <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (p <= ks[i][0]) { const [a, x] = ks[i - 1], [b, y] = ks[i], t = (p - a) / (b - a); return x + (y - x) * t * t * (3 - 2 * t); }
  return ks.at(-1)[1];
};

/* ما اكتمل وما تجاوزته الطالبة */
const isTrip = id => TRIPS.includes(ALL[id]);
R.finished = (id, s) => {
  if (isTrip(id)) { const t = T(id), z = ALL[id]; return { puzzle: () => t.guess !== null, lab: () => count(t.lab) >= z.lab, explain: () => !!t.text.trim(), game: () => count(t.game) >= z.game, quiz: () => count(t.quiz) >= 3, piece: () => ['puzzle', 'lab', 'explain', 'game', 'quiz'].every(k => R.finished(id, k)) }[s](); }
  if (ALL[id].free) return !!D.deep['to-' + s];
  return !!{ name: () => D.name, pre: () => count(D.pre) === TEST.length, launch: () => D.launched, design: () => D.planet.done, why: () => D.why.trim(), post: () => count(D.post) === TEST.length, cert: () => R.finished('final', 'post') && R.pages() === 6, all: () => true }[s]?.() || !!D.deep[s];
};
const skips = id => isTrip(id) ? T(id).skip : (D.skip[id] ??= {});
R.state = (id, s) => R.finished(id, s) ? 'did' : skips(id)[s] ? 'late' : '';
R.pages = () => TRIPS.filter(t => R.finished(t.id, 'piece')).length;
// النقاط التي تُحسب: خمسة مشاهد في كل رحلة، ثم الفحص والمهمة الختامية
const POINTS = [[ready, ['pre']], ...TRIPS.map(t => [t, ['puzzle', 'lab', 'explain', 'game', 'quiz']]), [final, ['design', 'why', 'post']]];
const label = (t, s) => t.steps.find(x => x[0] === s)[1];

/* التنقل: كل انتقال يُسجَّل في سجل المتصفح، فيعمل زر الرجوع في الجوال والكمبيوتر */
const back = $('#back'), next = $('#next'), home = $('#home'), trail = $('#trail'), map = $('#map'), gaps = $('#gaps'), behind = $('#behind'), passing = $('#passing');
let mode = 'open', pos = 0, here = { v: 'open', y: 0 }, pushed = false;
const hash = st => st.v === 'open' ? '#start' : `#${st.t}-${st.s}`;
const record = (how, st) => { try { history[how + 'State'](st, '', hash(st)); } catch {} };
const progress = () => clamp(scrollY / Math.max(1, $('#open').offsetHeight - innerHeight));

R.mark = () => { // تحديث الشريط والأزرار بعد كل إنجاز
  if (mode !== 'trip') { $('#help').hidden = true; return drawBar(); } const { t, s } = here, z = ALL[t];
  trail.innerHTML = z.steps.length > 1 && !z.hall ? z.steps.map(([k, n]) => { const st = R.state(t, k); return `<button data-s="${k}" ${k === s ? 'aria-current="step"' : ''} class="${st}">${n}${st === 'late' ? '<span class="sr">، تجاوزتِه</span>' : ''}</button>`; }).join('') : `<span>${z.name}</span>`;
  $$('button', trail).forEach(b => b.onclick = () => { if (b.dataset.s !== s) R.go(b.dataset.s); });
  next.hidden = !!(z.sheet || z.hall); next.textContent = z.free || R.finished(t, s) || s === 'piece' ? 'التالي' : 'تجاوز';
  $('#help').hidden = !helpFor(t, s); drawBar();
};
const helpFor = (t, s) => t === 'arena' && s === 'play' ? HELP[D.game] || HELP.wordwall : HELP[`${t}-${s}`] || (isTrip(t) ? HELP[s] : null);
function drawBar() {
  let left = 0, late = 0;
  $('#bar').innerHTML = POINTS.map(([t, ss]) => `<span>${ss.map(s => { const st = R.state(t.id, s); if (st !== 'did') left++; if (st === 'late') late++; return `<i class="${st} ${here.t === t.id && here.s === s ? 'now' : ''}"></i>`; }).join('')}</span>`).join('');
  const b = $('#gapbtn'); b.innerHTML = left ? `الناقص <b>${fmt(left)}</b>` : 'اكتمل كل شيء'; b.classList.toggle('late', late > 0); b.setAttribute('aria-label', `الأجزاء غير المكتملة: ${fmt(left)}${late ? `، منها ${fmt(late)} تجاوزتِها` : ''}`);
}

function show(st) {
  const z = ALL[st.t]; resetScene(); Object.assign(document.body.dataset, { trip: st.t, scene: st.s }); document.body.classList.toggle('light', !!z.sheet); document.body.classList.toggle('dim', !!z.hall);
  if (!z.sheet && !z.free) { D.last = [st.t, st.s]; save(); }
  R.mark(); trip.scrollTop = 0; (z[st.s + 'Scene'] || z[st.s]).call(z);
  if (isTrip(st.t) && st.s === 'puzzle' && !R.finished(st.t, 'piece')) { const b = document.createElement('button'); b.className = 'line passall'; b.textContent = `تجاوزي رحلة «${z.name}» كلها`; b.onclick = () => { for (const [k] of z.steps) if (k !== 'piece' && !R.finished(st.t, k)) skips(st.t)[k] = 1; save(); R.nextTrip(); }; trip.append(b); }
  const h = $('h2', trip); if (h) { h.tabIndex = -1; h.style.outline = 0; h.focus({ preventScroll: true }); }
}
function apply(st) {
  if (pop.open) pop.close();
  if (st.over !== 'map' && map.open) map.close(); if (st.over !== 'gaps' && gaps.open) gaps.close();
  const same = st.v === here.v && st.t === here.t && st.s === here.s; here = { v: st.v, t: st.t, s: st.s, y: st.y || 0 };
  if (st.over === 'map') openMap(); if (st.over === 'gaps') openGaps();
  if (same && st.v === 'trip' && mode === 'trip') return;
  if (st.v === 'trip') {
    if (mode !== 'trip') { mode = 'trip'; home.hidden = false; passing.style.opacity = 0; R.goal = R.utc = S.utc; document.body.dataset.view = 'trip'; trip.hidden = false; scrollTo(0, 0); }
    show(st);
  } else {
    mode = 'open'; resetScene(); document.body.dataset.view = 'open'; delete document.body.dataset.scene; delete document.body.dataset.trip; document.body.classList.remove('light', 'dim'); trip.hidden = true; trip.innerHTML = ''; for (const n of ['planet', 'gen']) S[n].r = 0; R.mark();
    pos = here.y; scrollTo(0, pos * ($('#open').offsetHeight - innerHeight));
  }
}
function visit(st, how = 'push') {
  if (mode === 'open' && how === 'push') record('replace', { v: 'open', y: progress() }); // ليعود الرجوع إلى موضعها نفسه
  record(how, st); apply(st);
}
R.go = (s, t = here.t) => visit({ v: 'trip', t, s });
R.nextTrip = () => { const i = TRIPS.findIndex(t => t.id === here.t), n = TRIPS.slice(i + 1).find(t => !R.finished(t.id, 'piece')); n ? R.go('puzzle', n.id) : R.go('design', 'final'); };
const begin = R.begin = how => visit(D.last && ALL[D.last[0]] ? { v: 'trip', t: D.last[0], s: D.last[1] } : { v: 'trip', t: 'ready', s: 'name' }, how);
const leave = (y = 0, how) => visit({ v: 'open', y }, how);

back.onclick = () => {
  const z = ALL[here.t], i = z.steps.findIndex(([k]) => k === here.s); if (i > 0) return R.go(z.steps[i - 1][0]);
  const j = TRIPS.indexOf(z); j > 0 ? R.go('piece', TRIPS[j - 1].id) : j === 0 ? R.go('launch', 'ready') : here.t === 'ready' || z.free && !z.hall && !z.sheet ? leave(1) : R.map();
};
next.onclick = () => {
  const { t, s } = here, z = ALL[t], i = z.steps.findIndex(([k]) => k === s);
  if (!z.free && !R.finished(t, s) && s !== 'piece') { skips(t)[s] = 1; save(); }
  i < z.steps.length - 1 ? R.go(z.steps[i + 1][0]) : isTrip(t) ? R.nextTrip() : z.free ? begin() : R.map();
};
home.onclick = () => { if (mode === 'trip') leave(); else scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
$('#skip').onclick = $('#enter').onclick = () => begin();
$('#onward').onclick = () => R.go('mars', 'beyond');
$('#gapbtn').onclick = R.gaps = () => ask('gaps'); $('#mapbtn').onclick = R.map = () => ask('map');

/* شرح المهمة، والبدء من جديد بعد التأكيد */
const pop = $('#ask');
function say(html) { pop.innerHTML = html; pop.showModal(); $('[data-x]', pop).onclick = () => pop.close(); }
pop.onclick = e => { if (e.target === pop) pop.close(); };
$('#help').onclick = () => say(`<h2 id="askh">شرح المهمة</h2><ol>${helpFor(here.t, here.s).map(x => `<li>${x}</li>`).join('')}</ol><button class="go" data-x>فهمت، هيا نبدأ</button>`);
$('#reset').onclick = () => { say(`<h2 id="askh">تبدئين من جديد؟</h2><p>سيُمسح كل ما أنجزتِه في هذا المتصفح: اسمك وإجاباتك وشروحك وكوكبك. لا يمكن استرجاعها بعد المسح.</p>${D.reports.length ? '<p>تبقى تقارير الطالبات المحفوظة في غرفة المعلمة.</p>' : ''}<div class="row"><button class="go" data-x autofocus>تراجعي</button><button class="line wipe">امسحي وابدئي من جديد</button></div>`);
  $('.wipe', pop).onclick = () => { const r = D.reports; try { localStorage.removeItem('journey-day'); localStorage.removeItem('journey-2'); if (r.length) localStorage.setItem('journey-2', JSON.stringify({ reports: r })); } catch {} record('replace', { v: 'open', y: 0 }); location.reload(); }; };

/* نافذتان فوق المشهد: الخريطة وما لم يكتمل */
function ask(over) { if (mode === 'open') here.y = progress(); if (pushed) record('replace', { ...here, over }); else { record('replace', here); record('push', { ...here, over }); pushed = true; } if (map.open) map.close(); if (gaps.open) gaps.close(); over === 'map' ? openMap() : openGaps(); }
function shut() { map.close(); gaps.close(); if (pushed) { pushed = false; try { history.back(); } catch {} } }
for (const d of [map, gaps]) d.addEventListener('cancel', e => { e.preventDefault(); shut(); });
const choose = f => () => { const how = pushed ? 'replace' : 'push'; pushed = false; map.close(); gaps.close(); f(how); }; // الاختيار يحل محل النافذة في سجل الرجوع
const to = (t, s) => choose(how => visit({ v: 'trip', t, s }, how));
const resume = t => R.finished(t.id, 'piece') ? 'piece' : (t.steps.find(([k]) => !R.finished(t.id, k)) || t.steps[0])[0];

function openMap() {
  const W = innerWidth, H = innerHeight, first = view.wide ? H * .43 : H * .2, gap = (W * (view.wide ? .9 : .8) - first) / 5.4;
  map.innerHTML = `<button class="sunbtn" id="to-sun"><img src="media/sun.jpg" alt=""><span>البداية</span></button>${TRIPS.map((t, i) => {
    const r = first + gap * i, ang = [-34, 30, -24, 14, -20, 17][i] * RAD, y = view.wide ? clamp(H / 2 + r * Math.sin(ang), 100, H - 210) : H * [.38, .51, .27, .64, .165, .765][i], x = Math.sqrt(Math.max(0, r * r - (y - H / 2) ** 2)), n = t.steps.slice(0, 5).filter(([k]) => R.finished(t.id, k)).length, late = t.steps.some(([k]) => R.state(t.id, k) === 'late');
    return `<div class="orb" style="--r:${r}px"></div><button class="stop ${late ? 'late' : ''}" data-t="${t.id}" style="--x:${Math.min(Math.max(x, view.wide ? 0 : W * .4), W - 62)}px;--y:${y}px;--p:${n * 20}%"><span class="ringed"><img src="media/${t.img}.jpg" alt=""></span>${t.name}<small>${n === 5 ? 'عادت الصفحة' : n || late ? `${fmt(n)} من ٥${late ? '، تجاوزتِ أجزاء' : ''}` : 'لم تبدأ'}</small></button>`; }).join('')}
    <button class="x" data-x>رجوع</button><div class="links"><button data-to="ready-${D.name ? 'pre' : 'name'}">فحص الجاهزية</button><button data-to="final-${resume(final)}">المهمة الختامية</button><button data-to="beyond-mars">ما بعد الأرض</button><button data-to="deep-moon">الفضاء العميق</button><button data-to="videos-all">الفيديوهات</button><button data-to="arena-all">ساحة الألعاب</button><button data-to="notes-all">الدفتر</button><button data-to="teacher-all">للمعلمة</button><button data-to="sources-all">المصادر</button></div>`;
  if (!map.open) map.showModal();
  $('[data-x]', map).onclick = shut; $('#to-sun').onclick = choose(how => leave(0, how));
  $$('[data-t]', map).forEach(b => b.onclick = to(b.dataset.t, resume(ALL[b.dataset.t]))); $$('[data-to]', map).forEach(b => b.onclick = to(...b.dataset.to.split('-')));
}
function openGaps() {
  let left = 0, all = 0; const list = POINTS.map(([t, ss]) => { const a = ss.filter(s => !R.finished(t.id, s)); all += ss.length; left += a.length; return a.length ? `<section><h3>${t.name}</h3>${a.map(s => `<button data-to="${t.id}-${s}" class="${R.state(t.id, s)}">${label(t, s)}${R.state(t.id, s) === 'late' ? '<small>تجاوزتِه</small>' : ''}</button>`).join('')}</section>` : ''; }).join('');
  gaps.innerHTML = `<div class="in"><button class="x" data-x>رجوع</button><h2>${left ? 'ما لم يكتمل بعد' : 'اكتملت الرحلة كلها'}</h2><p>${left === all ? `أمامك ${fmt(all)} نقطة.` : `أكملتِ ${fmt(all - left)} من ${fmt(all)}.`} اضغطي أي جزء لتعودي إليه مباشرة.</p><div class="lists">${list}</div></div>`;
  if (!gaps.open) gaps.showModal(); gaps.scrollTop = 0; $('[data-x]', gaps).onclick = shut; $$('[data-to]', gaps).forEach(b => b.onclick = to(...b.dataset.to.split('-')));
}

/* المشهد الافتتاحي: التمرير يحرّك الرحلة */
const beats = $$('.beat').map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b }));
function opening() {
  pos += (progress() - pos) * (calm ? 1 : .09); const p = pos, w = view.wide;
  S.sun = { x: key(p, w ? [[0, -.09], [.2, -.42], [.5, -.72]] : [[0, 0], [.2, -.1], [.5, -.6]]), y: key(p, w ? [[0, -.86], [.2, .1], [.5, .55]] : [[0, -.14], [.2, .15], [.5, .72]]), r: key(p, w ? [[0, .96], [.12, .8], [.3, .3], [.5, .035], [.62, .02]] : [[0, .39], [.12, .39], [.3, .2], [.5, .03], [.62, .018]]), a: 1 };
  S.moon = { x: key(p, w ? [[.44, 1.6], [.55, .1], [.68, -2]] : [[.44, 2.4], [.55, .2], [.68, -3]]), y: key(p, [[.44, .3], [.68, -.1]]), r: p > .44 && p < .68 ? key(p, w ? [[.44, .5], [.56, .82], [.68, 1.3]] : [[.44, .3], [.56, .46], [.68, .9]]) : 0 };
  S.earth = { x: key(p, w ? [[.6, .1], [.75, -.38], [1, -.36]] : [[.6, .2], [.75, 0]]), y: key(p, w ? [[.6, .1], [1, -.02]] : [[.6, .2], [1, .26]]), r: p > .55 ? key(p, w ? [[.55, 0], [.66, .06], [.86, .72], [1, .86]] : [[.55, 0], [.66, .05], [.86, .4], [1, .44]]) : 0 };
  // يمر الضوء بعطارد ثم الزهرة عند بُعديهما الحقيقيين على العدّاد
  const by = (t, r) => { const k = (p - t) / .042; return { x: w ? -.3 - k * .75 : .1 - k * .9, y: (w ? -.35 : -.05) - k * .12, r: Math.abs(k) < 2 ? r * Math.exp(k * .85) : 0, k }; };
  S.mercury = by(.264, w ? .24 : .13); S.venus = by(.371, w ? .4 : .2);
  for (const [n, q] of [['عطارد', S.mercury], ['الزهرة', S.venus]]) if (Math.abs(q.k) < 1.4) { passing.textContent = n; passing.style.transform = `translate(calc(${(q.x + 1) / 2 * view.w}px - 50%), ${(1 - q.y + q.r) / 2 * view.h + 8}px)`; }
  passing.style.opacity = Math.max(0, 1 - Math.min(Math.abs(S.mercury.k), Math.abs(S.venus.k)) ** 3);
  S.sunLon = 203; S.tilt = 14; S.sky = p * .5; S.star = 1; if (!calm) S.utc += .0016;
  home.hidden = p < .03; behind.style.opacity = clamp(1 - (p - .07) / .09); behind.style.transform = `translateY(${-p * 60}vh)`;
  for (const { e, a, b } of beats) { const o = clamp(Math.min((p - a) / .03 + (a === 0 ? 1 : 0), (b - p) / .03)); e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; }
  const km = clamp((p - .14) / .32) * 149.6; $('#km').textContent = fmt(Math.round(km)); const s = Math.round(km / .299792); $('#min').textContent = `${fmt(Math.floor(s / 60))}:${s % 60 < 10 ? '٠' : ''}${fmt(s % 60)}`;
}

function fromHash() { const m = location.hash.match(/^#([a-z]+)(?:-([a-z]+))?$/), z = m && ALL[m[1]]; if (!z) return { v: 'open', y: 0 }; const s = m[2] === 'call' ? 'game' : m[2]; return { v: 'trip', t: z.id, s: z.steps.some(([k]) => k === s) ? s : z.steps[0][0] }; }
addEventListener('popstate', e => { pushed = !!e.state?.over; apply(e.state || fromHash()); });
let was = innerWidth;
addEventListener('resize', () => { const w = view.wide; size(); if (map.open) openMap(); if (mode === 'trip' && w !== view.wide && was !== innerWidth && !ALL[here.t].sheet && !ALL[here.t].hall) show(here); was = innerWidth; }); // عند تدوير الجوال يُعاد ترتيب المشهد
let last = 0, slow = 0;
function frame(now = 0) {
  const gone = now - last, dt = Math.min(gone, 100); last = now;
  if (!calm) { S.time += dt / 1000; S.drift += dt * 4.5e-6; } // دوران بطيء للسماء، والنجوم لا تومض لأننا خارج الغلاف الجوي
  slow = gone > 30 && gone < 400 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45) { slow = 0; lighter(); }
  S.milky += ((mode === 'open' ? .42 : .07) - S.milky) * .05;
  mode === 'open' ? opening() : flying(); draw();
  if (!document.hidden) requestAnimationFrame(frame); else document.addEventListener('visibilitychange', () => requestAnimationFrame(frame), { once: true }); }
try { history.scrollRestoration = 'manual'; } catch {}
size(); { const st = fromHash(); record('replace', st); st.v === 'trip' ? apply(st) : R.mark(); }
try { load().catch(() => { $('#fail').hidden = false; }); frame(); } catch { $('#fail').hidden = false; }
