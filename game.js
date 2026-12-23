// "הגן על המוח": rules, screens, sound. Drawing lives in art.js, voice clips in clips.js.
{
const $ = id => document.getElementById(id);
const cv = $('c'); ctx = cv.getContext('2d');

// ---------- layout ----------
// iPhone home-screen apps report innerHeight WITHOUT the status bar although the page starts at the very top,
// which left an empty strip at the bottom. There the real height is the screen's own.
const standalone = navigator.standalone === true;
let W, H, DPR, u, bx, by, S, R, floor = null;
function resize() {
  W = innerWidth; H = innerHeight;
  if (standalone) { const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height); H = Math.max(H, H > W ? long : short); }
  document.documentElement.style.setProperty('--H', H + 'px');
  DPR = Math.min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR;
  u = clamp(Math.min(W, H * 0.6) / 390, 0.8, 1.6); S = clamp(Math.min(W * 0.46, H * 0.26), 140, 290);
  bx = W / 2; by = H * 0.55; R = S * 0.38; paintFloor();
}
function paintFloor() { const l = L || LEVELS[0]; floor = makeFloor(W, H, DPR, u, bx, by, R, l.w, l.props); }
addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.scroll')) e.preventDefault(); }, { passive: false });
addEventListener('scroll', () => scrollTo(0, 0));

// ---------- saved data ----------
const KEY = 'gtb2';
let save = { stars: {}, best: 0, wave: 0, music: true, voice: true, sfx: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

// ---------- sound ----------
let ac = null, gMusic, gVoice, gSfx, music = null, musicKey = null; const buf = {};
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} // ignore the iPhone ringer switch
function audio() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    const mk = v => { const g = ac.createGain(); g.gain.value = v; g.connect(ac.destination); return g; };
    gMusic = mk(0); gVoice = mk(1); gSfx = mk(0.55); loadAll();
  }
  if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
  return ac;
}
['touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, audio, { passive: true }));
function load(k, again) { return fetch('audio/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { buf[k] = b; }).catch(() => again ? 0 : new Promise(r => setTimeout(r, 1500)).then(() => load(k, true))); }
async function loadAll() {
  await Promise.all(SFX_FILES.map(k => load('s-' + k)));
  const ks = Object.keys(CLIPS).map(k => 'v-' + k); while (ks.length) await Promise.all(ks.splice(0, 6).map(k => load(k)));
  await load('m-playful'); playMusic(musicKey, true); await load('m-intrigue'); playMusic(musicKey, true);
}
function play(k, gain = 1, rate = 1, out = gSfx) {
  if (!ac || !buf[k]) return null;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g).connect(out); s.start(); return s;
}
const fx = (k, g = 1, r = 1) => { if (save.sfx) play('s-' + k, g, r); };
function tone(a, b, d, type, g) { if (!save.sfx || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), n = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); n.gain.setValueAtTime(g, t); n.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(n).connect(gSfx); o.start(t); o.stop(t + d + 0.02); }
function playMusic(k, retry) {
  if (!retry && k === musicKey) return; musicKey = k; if (!ac || !k || !buf['m-' + k]) return; if (music && music.k === k) return;
  if (music) music.s.stop(); const s = ac.createBufferSource(); s.buffer = buf['m-' + k]; s.loop = true; s.connect(gMusic); s.start(); music = { k, s };
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

// ---------- voices: one line at a time, with a speech bubble ----------
const NAMES = { main: 'המוח', girl: 'מיכל', skeptic: 'הספקן', robot: 'אזעקת החרדה', roach: 'הג׳וק', bossRoach: 'הג׳וקית', beetle: 'החיפושית', ant: 'הנמלה', worm: 'התולעת', mite: 'הקרדית', bossMite: 'הדייר', louse: 'הכינה', tick: 'הקרצייה', germ: 'החיידק', mouse: 'העכבר' };
let line_ = null, lineQ = [], src = null, faceCtx = null;
/** prio 2 = cuts everything (story beats), 1 = waits in line, 0 = only if nobody is talking */
function say(keys, prio = 1) {
  if (!Array.isArray(keys)) keys = [keys]; if (prio === 0 && (line_ || lineQ.length)) return;
  if (prio === 2) hush(); if (lineQ.length > 3) return; lineQ.push(...keys);
}
function hush() { lineQ = []; line_ = null; if (src) { try { src.stop(); } catch (e) {} src = null; } $('talk').classList.remove('on'); }
function voiceStep(dt) {
  if (line_) { line_.t += dt; if (line_.t > line_.dur) { line_ = null; if (!lineQ.length) $('talk').classList.remove('on'); } }
  if (!line_ && lineQ.length) {
    const c = CLIPS[lineQ.shift()]; if (!c) return; const k = Object.keys(CLIPS).find(x => CLIPS[x] === c);
    line_ = { ...c, t: 0, dur: (save.voice ? c.dur : Math.max(1.4, c.dur)) + 0.16 };
    if (save.voice) src = play('v-' + k, 1, 1, gVoice);
    $('who').textContent = NAMES[c.who] || ''; $('said').textContent = c.text; $('talk').className = 'on ' + (CAST[c.who] ? c.who : c.who === 'robot' ? 'robot' : 'bug');
  }
  if (gMusic) gMusic.gain.setTargetAtTime(save.music && !document.hidden ? (line_ && save.voice ? 0.07 : state === 'play' ? 0.2 : 0.15) : 0, ac.currentTime, 0.12);
}
/** head of a character on a small canvas; also used for the level icons */
function portrait(c, who, t, talk, bg) {
  const n = c.canvas.width; withCtx(c, () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, n, n); if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, n, n); }
    if (CAST[who]) drawBrain({ who, x: n * 0.5, y: n * 0.52, size: n * 1.22, t, talk, face: true, mood: who === 'main' ? 'annoyed' : who === 'girl' ? 'relieved' : 'suspicious' });
    else if (who === 'robot') { ctx.translate(n / 2, n / 2); ctx.scale(n / 110, n / 110); const a = Math.abs(Math.sin(t * 9)); ell(0, 12, 48, 40); fs(`rgba(239,68,68,${a * 0.5})`); rr(-24, -20, 48, 46, 18); fs('#ef4444', INK, 5); rr(-32, 22, 64, 14, 6); fs('#334155', INK, 5); shine(-10, -2, 5, 12, 0.6); }
    else { ctx.translate(n / 2, n / 2); const k = n / ({ mite: 44, ant: 74, germ: 62, beetle: 72, bossMite: 118, bossRoach: 112, rat: 118, bossRat: 118, mouse: 100, worm: 100, scorpion: 118, spider: 92, fly: 78, louse: 72, tick: 66 }[who] || 100); ctx.scale(k, k); ctx.rotate(-0.5); if (/worm/.test(who)) ctx.translate(18, 0); if (/rat|mouse/i.test(who)) ctx.translate(-8, 0); ART[who]({ t: t + 0.3, hp: 3, ph: 0 }); }
  });
}

// ---------- levels: every one is an episode of the channel, tips quoted from its script ----------
const LEVELS = [
  { w: 0, name: 'מכונת הקפה', hero: 'roach', props: ['cup', 'beans', 'spoon', 'crumbs'], intro: ['od', 'coffee1', 'coffee2', 'coffee3'], mix: { roach: 1 }, goal: 12, every: 1.15, spd: 1, tip: 'נקודות שחורות מאחורי המכונה, כמו קפה טחון? זה לא קפה.', tip2: 'פיתיון ג׳ל ליד המכונה. לא מרססים ליד אוכל.' },
  { w: 0, name: 'הפפריקה', hero: 'beetle', props: ['jar', 'pan', 'spoon', 'crumbs'], intro: ['paprika1', 'paprika2', 'paprika3'], mix: { beetle: 1, roach: 0.2 }, goal: 18, every: 0.95, spd: 1, tip: 'תבלינים אדומים עוברים למקרר. שם הן לא מתרבות.', tip2: 'שופכים כפית על צלחת לבנה. גרגיר שזז? לפח.' },
  { w: 0, name: 'שביל הנמלים', hero: 'ant', props: ['crumbs', 'cup', 'crumbs', 'spoon'], intro: ['ants1', 'ants2'], out: 'ants3', mix: { ant: 1 }, goal: 36, every: 2.0, spd: 1, tip: 'לא מרססים. שמים פיתיון נמלים ליד השביל, והן לוקחות אותו למלכה.', tip2: 'את השביל מנגבים במים וסבון. הריח נמחק והן הולכות לאיבוד.' },
  { w: 0, name: 'הסושי', hero: 'worm', props: ['sushi', 'sticks', 'cup', 'sushi'], intro: ['sushi1', 'sushi2', 'sushi3'], mix: { worm: 1, beetle: 0.25 }, goal: 18, every: 0.85, spd: 1.25, tip: 'דג פרא לנא? רק אם הוקפא. הקפאה עמוקה הורגת את התולעת.', tip2: 'שואלים במסעדה אם הדג הוקפא. נעלבו? גם זאת תשובה.' },
  { w: 0, name: 'הג׳וקית מהמשלוח', hero: 'bossRoach', boss: { type: 'bossRoach', hp: 26, minion: 'roach', sp: 2.6 }, props: ['box', 'crumbs', 'box', 'beans'], intro: ['pack1', 'pack2'], mix: { roach: 1 }, goal: 0, every: 9, spd: 1, tip: 'פותחים את החבילה בכניסה, לא על הספה, ומאירים לתוך הקפלים.', tip2: 'את הקרטון מפרקים ומוציאים לפח עוד היום.' },
  { w: 1, name: 'הכרית', hero: 'mite', props: ['sock', 'slipper', 'comb', 'sock'], intro: ['pillow1', 'pillow4', 'pillow2'], out: 'pillow3', mix: { mite: 1 }, goal: 35, every: 2.6, spd: 1, tip: 'ציפית? כביסה כל שבוע, שישים מעלות.', tip2: 'ועל הכרית כיסוי עם רוכסן נגד קרדית.' },
  { w: 1, name: 'הכינים', hero: 'louse', props: ['comb', 'sock', 'mirror', 'comb'], intro: ['lice1', 'lice2'], out: 'lice3', mix: { louse: 1, mite: 0.2 }, goal: 26, every: 0.75, spd: 1.05, tip: 'לא מכבסים את כל הבית. רק מה שנגע בראש ביומיים האחרונים.', tip2: 'מרכך על שיער רטוב ומסרק צפוף, כל כמה ימים, שבועיים.' },
  { w: 1, name: 'הנעל והשרוול', hero: 'scorpion', props: ['sneaker', 'sock', 'slipper', 'sneaker'], intro: ['shoe1', 'shoe3', 'shoe2'], mix: { spider: 1, scorpion: 0.6 }, goal: 20, every: 0.95, spd: 1, tip: 'נעליים? הופכים ודופקים לפני שנועלים.', tip2: 'מעיל ששכב חודשים בארון? מנערים לפני שלובשים.' },
  { w: 1, name: 'הקרצייה', hero: 'tick', props: ['tweezers', 'leaf', 'sock', 'leaf'], intro: ['tick1', 'tick2'], hint: 'נצמדה למוח? לחצו עליה מהר', mix: { tick: 1, louse: 0.3 }, goal: 20, every: 0.95, spd: 1.1, tip: 'לא שורפים. פינצטה דקה, צמוד לעור, ומושכים למעלה בלי לסובב.', tip2: 'חום או פריחה בשבועות הקרובים? לרופא.' },
  { w: 1, name: 'הדייר מהגבות', hero: 'bossMite', boss: { type: 'bossMite', hp: 26, minion: 'mite', sp: 4.6 }, props: ['mirror', 'tweezers', 'comb', 'slipper'], intro: ['brow1', 'brow2', 'brow3'], mix: { mite: 1 }, goal: 0, every: 9, spd: 1.05, tip: 'הקרדית הזאת גרה כמעט אצל כל מבוגר, ובדרך כלל לא מזיקה.', tip2: 'עפעפיים מגרדים שלא עוברים? לרופא.' },
  { w: 2, name: 'הזבובונים', hero: 'fly', props: ['drain', 'duck', 'paper', 'drain'], intro: ['fly1', 'fly2'], out: 'fly3', mix: { fly: 1 }, goal: 26, every: 0.85, spd: 1, tip: 'סלוטייפ על פתח הניקוז, ללילה. בבוקר יש עליו זבובים? מצאתם את הקן.', tip2: 'אקונומיקה עוברת מעל הריר. מברשת לצינור, ומשפשפים.' },
  { w: 2, name: 'מברשת השיניים', hero: 'germ', props: ['brush', 'paste', 'paper', 'duck'], intro: ['germ1', 'germ4', 'germ2', 'germ3'], hint: 'חיידק שנמעך מתחלק לשניים', mix: { germ: 1, fly: 0.25 }, goal: 15, every: 1.5, spd: 0.95, tip: 'את המברשת שומרים זקופה, שתתייבש באוויר.', tip2: 'ומקרצפים את האסלה עם חומר חיטוי.' },
  { w: 2, name: 'הג׳וק באוזן', hero: 'roach', props: ['swab', 'duck', 'swab', 'drain'], intro: ['ear1', 'ear2'], out: 'ear3', mix: { roach: 1, fly: 0.3, beetle: 0.3 }, goal: 30, every: 0.62, spd: 1.3, tip: 'לא מקלון. מטים את הראש, האוזן למעלה, וכמה טיפות שמן פושר.', tip2: 'כואב או מדמם? בלי שמן. וגם אם יצא, לרופא.' },
  { w: 2, name: 'העכבר', hero: 'mouse', props: ['trap', 'crumbs', 'trap', 'paper'], intro: ['mouse1', 'mouse2', 'mouse3'], mix: { mouse: 1, roach: 0.5 }, goal: 22, every: 0.95, spd: 1.05, tip: 'לא רעל. מלכודת קפיץ, צמוד לקיר, עם חמאת בוטנים.', tip2: 'רואים הרבה? מדביר.' },
  { w: 2, name: 'החולדה מהאסלה', hero: 'bossRat', boss: { type: 'bossRat', hp: 34, minion: 'fly', sp: 3.4 }, props: ['paper', 'drain', 'duck', 'brush'], intro: ['rat1'], mix: { fly: 1 }, goal: 0, every: 9, spd: 1.1, tip: 'מכסה האסלה סגור. תמיד. הוויכוח בבית נגמר.', tip2: 'ראיתם אחת? מכסה למטה ומורידים מים. לא ירדה? סוגרים את הדלת ומדביר.' },
];
const ALL = { roach: 1, beetle: 0.8, ant: 0.35, worm: 0.7, mite: 0.35, louse: 0.7, spider: 0.7, scorpion: 0.45, tick: 0.5, fly: 0.7, germ: 0.5, mouse: 0.45, rat: 0.3 };
function waveLevel(n) { // marathon
  const w = Math.floor((n - 1) / 2) % 3, src = LEVELS[(n * 4) % 15], keys = Object.keys(ALL), mix = {};
  keys.slice(0, 2 + n * 2).forEach(k => mix[k] = ALL[k]);
  const b = n % 5 === 0 ? LEVELS[[4, 9, 14][(n / 5 - 1) % 3]].boss : null;
  return { w: b ? [0, 1, 2][(n / 5 - 1) % 3] : w, name: 'גל ' + n, hero: src.hero, props: src.props, intro: [], mix, goal: b ? 0 : 14 + n * 3, every: Math.max(0.4, 1.15 - n * 0.07), spd: Math.min(2, 0.95 + n * 0.07), tip: src.tip, tip2: src.tip2, boss: b && { ...b, hp: Math.round(b.hp * (0.8 + n * 0.06)) } };
}

// ---------- creatures ----------
const TYPES = { // spd px/s, hp, hit = tap radius, dmg = % anxiety, wa/wf = wiggle
  roach: { spd: 74, hp: 1, hit: 40, pts: 10, dmg: 20, goo: '#e3c766', wa: 0.35, wf: 5 }, beetle: { spd: 56, hp: 1, hit: 34, pts: 10, dmg: 20, goo: '#e2683a', wa: 0.7, wf: 3 },
  ant: { spd: 74, hp: 1, hit: 27, pts: 6, dmg: 10, goo: '#b45a3c', wa: 0, wf: 1 }, worm: { spd: 42, hp: 1, hit: 42, pts: 12, dmg: 20, goo: '#fbeed8', wa: 0.6, wf: 2.5 },
  mite: { spd: 80, hp: 1, hit: 28, pts: 5, dmg: 10, goo: '#ecd9a8', wa: 0.9, wf: 8 }, louse: { spd: 66, hp: 1, hit: 34, pts: 10, dmg: 20, goo: '#c22f2f', wa: 0.5, wf: 4 },
  spider: { spd: 85, hp: 1, hit: 42, pts: 15, dmg: 20, goo: '#9ccc4a', wa: 0.5, wf: 3 }, scorpion: { spd: 58, hp: 2, hit: 46, pts: 25, dmg: 20, goo: '#f0be62', wa: 0.3, wf: 3 },
  tick: { spd: 46, hp: 1, hit: 36, pts: 15, dmg: 20, goo: '#b3263a', wa: 0.2, wf: 2 }, fly: { spd: 128, hp: 1, hit: 36, pts: 15, dmg: 20, goo: '#b9d38a', wa: 0.8, wf: 7, spiral: 1.05 },
  germ: { spd: 52, hp: 1, hit: 36, pts: 10, dmg: 20, goo: '#bef264', wa: 0.4, wf: 4 }, mouse: { spd: 92, hp: 2, hit: 50, pts: 30, dmg: 20, goo: '#e04848', wa: 0.7, wf: 2.4 },
  rat: { spd: 46, hp: 3, hit: 58, pts: 40, dmg: 40, goo: '#e04848', wa: 0.2, wf: 2 },
  bossRoach: { spd: 60, hp: 26, hit: 40, pts: 400, dmg: 30, goo: '#e3c766', big: 2.0 }, bossMite: { spd: 60, hp: 34, hit: 42, pts: 500, dmg: 30, goo: '#ecd9a8', big: 1.95 }, bossRat: { spd: 60, hp: 46, hit: 52, pts: 700, dmg: 30, goo: '#e04848', big: 1.6 },
};
const CS = 1.3, BOOMS = ['פליק!', 'איכס!', 'מעוך!', 'סקוויש!', 'יאק!', 'פלאץ׳!'];

let state = 'menu', mode = 'story', L = null, lvl = 0, anx = 0, shownAnx = 0, score = 0, combo = 0, lastKill = -9, done = 0, bites = 0, spawned = 0, spawnAcc = 0, boss = null;
let creatures = [], parts = [], decals = [], booms = [], slaps = [], pickups = [], pickAt = [], helper = null;
let T = 0, hurtT = 0, shakeT = 0, breathT = 0, bannerT = 0, happyT = 0, slowT = 0, freezeT = 0, breathUsed = false, scorePop = 0, endT = 0;

function edgePoint() {
  const m = 60 * u, s = Math.random() * (2 * W + 2 * H);
  if (s < W) return { x: s, y: -m }; if (s < 2 * W) return { x: s - W, y: H + m };
  return s < 2 * W + H ? { x: -m, y: s - 2 * W } : { x: W + m, y: s - 2 * W - H };
}
function make(type, x, y, o) { const d = TYPES[type]; return Object.assign({ type, x, y, ang: Math.atan2(by - y, bx - x), hp: d.hp, t: rnd(0, 10), ph: rnd(0, TAU), side: Math.random() < 0.5 ? -1 : 1, sz: (d.big || 1) * rnd(0.94, 1.08), stun: 0, vx: 0, vy: 0, flash: 0 }, o); }
function pickType(mix) { const k = Object.keys(mix); let r = Math.random() * k.reduce((a, x) => a + mix[x], 0); for (const x of k) if ((r -= mix[x]) <= 0) return x; return k[0]; }
function spawn(type, extra) {
  const p = edgePoint(), left = extra ? 9 : L.goal - spawned; let n = 1;
  if (type === 'mite') { n = Math.min(5, left); for (let i = 0; i < n; i++) creatures.push(make(type, p.x + rnd(-40, 40) * u, p.y + rnd(-40, 40) * u, { extra })); }
  else if (type === 'ant') { n = Math.min(6, left); const a = Math.atan2(by - p.y, bx - p.x), ph = rnd(0, TAU); for (let i = 0; i < n; i++) creatures.push(make(type, p.x - Math.cos(a) * i * 44 * u, p.y - Math.sin(a) * i * 44 * u, { extra, trail: a, ph, crumb: i % 2 === 0 })); }
  else creatures.push(make(type, p.x, p.y, { extra }));
  if (!extra) spawned += n;
}

// ---------- effects ----------
function boom(text, x, y, col = '#f59e0b', size = 40) { booms.push({ text, x: clamp(x, 60 * u, W - 60 * u), y: Math.max(y, H * 0.17), t: 0, col, size, rot: rnd(-0.22, 0.22) }); }
function splat(x, y, col, n = 16, p = 1) {
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(60, 340) * u * p; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(2, 6.5) * u, life: rnd(0.35, 0.7), age: 0, col }); }
  const b = []; for (let i = 0; i < 11; i++) { const a = rnd(0, TAU), d = (i < 4 ? rnd(0, 8) : rnd(12, 38)) * u * p; b.push([Math.cos(a) * d, Math.sin(a) * d, (i < 4 ? rnd(9, 15) : rnd(2, 6)) * u * p]); }
  decals.push({ x, y, col, b, a: 0.8, t: T }); if (decals.length > 34) decals.shift();
}

// ---------- hitting ----------
function hit(c, dmg, src) {
  const d = TYPES[c.type]; c.hp -= dmg; c.flash = 0.14;
  if (c.hp > 0) {
    fx('crunch', 0.7, rnd(0.9, 1.2)); buzz(12); splat(c.x, c.y, d.goo, 6, 0.45);
    if (d.big) { c.dashHits = (c.dashHits || 0) + dmg; score += 5 * dmg; scorePop = 0.12; if ((c.st === 'warn' || c.st === 'dash') && c.dashHits >= 4) { c.st = 'back'; c.k = 0; c.stun = 0.5; push(c, 420); shakeT = 0.25; boom('הדפתם!', c.x, c.y - 70 * u, '#34d399', 44); fx('thud', 1); score += 50; } }
    else { push(c, 330); c.stun = 0.28; boom('עוד אחת!', c.x, c.y - 40 * u, '#fff', 28); }
    hud(); return;
  }
  creatures.splice(creatures.indexOf(c), 1);
  if (!c.extra) done++;
  combo = T - lastKill < 1.15 ? combo + 1 : 1; lastKill = T; const mult = Math.min(5, 1 + Math.floor(combo / 3));
  score += d.pts * mult; scorePop = 0.18;
  const p = d.big ? 3 : /rat|mouse/.test(c.type) ? 1.5 : /mite|ant/.test(c.type) ? 0.65 : 1; splat(c.x, c.y, d.goo, d.big ? 70 : 16 * p, p);
  if (src !== 'end') boom(d.big ? 'פלאץ׳!!!' : BOOMS[Math.floor(Math.random() * BOOMS.length)], c.x, c.y - 30 * u, '#f59e0b', d.big ? 80 : p > 1 ? 52 : p < 1 ? 28 : 38);
  if (mult > 1 && combo % 3 === 0) { boom('x' + mult, bx, by - S * 0.72, '#34d399', 54); tone(420 + mult * 120, 700 + mult * 160, 0.14, 'triangle', 0.35); happyT = 0.8; }
  fx('squish', 1, rnd(0.8, 1.25) / Math.sqrt(p)); if (p > 1) fx('crunch', 0.8); buzz(22);
  if (c.type === 'germ' && !c.small) for (const s of [-1, 1]) creatures.push(make('germ', c.x, c.y, { small: true, extra: true, sz: 0.62, stun: 0.35, vx: s * 230 * u, vy: rnd(-120, 120) * u }));
  if (c.att) say('tick4', 0); else if (Math.random() < 0.05) say({ worm: ['larva1', 'larva2'][Math.floor(rnd(0, 2))], mite: 'pillow3', ant: 'ants3' }[c.type] || [], 0);
  if (d.big) { boss = null; slowT = 1.1; shakeT = 0.6; fx('boom', 1); say('win', 2); for (const m of [...creatures]) hit(m, 99, 'end'); }
  hud();
}
function push(c, v) { const dx = c.x - bx, dy = c.y - by, d = Math.hypot(dx, dy) || 1; c.vx = dx / d * v * u; c.vy = dy / d * v * u; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (state !== 'play') return;
  const x = e.clientX, y = e.clientY;
  for (const p of pickups) if (Math.hypot(p.x - x, p.y - y) < 46 * u) { pickups.splice(pickups.indexOf(p), 1); return callHelper(p.kind); }
  let best = null, bd = 1e9; for (const c of creatures) { const d = Math.hypot(c.x - x, c.y - y); if (d < TYPES[c.type].hit * u * c.sz * CS + 6 && d < bd) { bd = d; best = c; } }
  if (best) return hit(best, 1);
  combo = 0; fx('pop', 0.25, 0.7); for (let i = 0; i < 6; i++) parts.push({ x, y, vx: rnd(-80, 80) * u, vy: rnd(-80, 80) * u, r: 2.5 * u, life: 0.3, age: 0, col: '#fff' });
});
function bite(c) {
  creatures.splice(creatures.indexOf(c), 1); if (!c.extra) done++; hurt(TYPES[c.type].dmg);
}
function hurt(n) {
  const was = anx; anx = Math.min(100, anx + n); bites++; hurtT = 0.8; shakeT = 0.4; combo = 0; boom(n > 20 ? 'אאאאאא!' : 'אאא!', bx + rnd(-30, 30), by - S * 0.68, '#ef4444', 46); fx('thud', 1, 0.8); fx('squeak', 0.5); buzz(90);
  const k = { 60: 'up60', 70: 'up70', 80: 'up80', 90: 'up90' }[anx]; if (k && anx > was) say(k, 1); else if (Math.random() < 0.5) say('lo', 0);
  hud(); if (anx >= 100) lose();
}

// ---------- helpers: Michal hits with a slipper, the skeptic slows everything down ----------
function callHelper(kind) {
  fx('pop', 1); happyT = 0.6;
  if (kind === 'tea') { anx = Math.max(0, anx - 30); breathT = 1; say('down', 1); boom('פחות חרדה', bx, by - S * 0.72, '#34d399', 46); return hud(); }
  helper = { kind, t: 0, dur: kind === 'girl' ? 3.4 : 5.6, next: 0.9, n: 0, side: kind === 'girl' ? 1 : -1 }; fx('whoosh', 0.8); say(kind, 2);
}
function helperStep(dt) {
  const h = helper; if (!h) return; h.t += dt; if (h.t > h.dur) { helper = null; return; }
  if (h.kind === 'girl' && h.t > h.next && h.n < 8 && h.t < h.dur - 0.4) {
    const c = creatures.filter(c => c.x > 0 && c.x < W && c.y > H * 0.08 && c.y < H).sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by))[0];
    if (c) { h.next = h.t + 0.28; h.n++; slaps.push({ x: c.x, y: c.y, t: 0 }); fx('slap', 1, rnd(0.9, 1.15)); shakeT = Math.max(shakeT, 0.14); hit(c, 3); }
  }
}
const slow = () => helper && helper.kind === 'skeptic' && helper.t > 0.5 ? 0.28 : 1;

// ---------- deep breath: hold the button 0.5 s ----------
let holding = false, holdP = 0; const bEl = $('breath');
bEl.addEventListener('pointerdown', e => { e.preventDefault(); if (!breathUsed && state === 'play') { holding = true; holdP = 0; } });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bEl.addEventListener(ev, () => { holding = false; holdP = 0; bEl.style.setProperty('--p', 0); }));
bEl.addEventListener('contextmenu', e => e.preventDefault());
function deepBreath() {
  if (state !== 'play' || breathUsed) return; breathUsed = true; bEl.disabled = true; breathT = 1.6; fx('whoosh', 1, 0.5);
  for (const c of creatures) if (!c.att) { push(c, TYPES[c.type].big ? 260 : 560); c.stun = 1.5; if (c.st) c.st = 'back'; }
  boom('שואפים… נושפים…', bx, by - S * 0.78, '#a7f3d0', 34);
}

// ---------- screens ----------
const SCREENS = ['menu', 'map', 'win', 'over', 'pause'];
function show(id) { SCREENS.forEach(s => $(s).classList.toggle('on', s === id)); $('hud').classList.toggle('on', id === null); }
function hud() {
  $('score').textContent = score.toLocaleString('en'); $('lvlname').textContent = mode === 'story' ? (lvl + 1) + '. ' + L.name : 'מרתון · ' + L.name;
  const b = boss || creatures.find(c => TYPES[c.type].big); $('prog').style.width = (L.boss ? (b ? b.hp / b.max * 100 : 0) : Math.min(100, done / L.goal * 100)) + '%'; $('prog').parentNode.classList.toggle('boss', !!L.boss);
}
function start(m, i) {
  audio(); mode = m; lvl = i; if (m === 'story' || i === 0) { score = 0; anx = 0; } else anx = Math.max(0, anx - 20);
  L = m === 'story' ? LEVELS[i] : waveLevel(i + 1); paintFloor(); hush();
  creatures = []; parts = []; decals = []; booms = []; slaps = []; pickups = []; helper = null; boss = null; spawned = done = bites = combo = 0; endT = slowT = 0; breathUsed = false; bEl.disabled = false; bannerT = 2.4; state = 'play';
  spawnAcc = L.every - 1.3; pickAt = L.boss ? [9, 20, 31, 42] : [0.3, 0.72]; L.t = 0;
  if (L.boss) { boss = make(L.boss.type, bx, -90 * u, { hp: L.boss.hp, max: L.boss.hp, st: 'back', k: 0, a: -Math.PI / 2, cd: 5, mt: 3.5, sz: TYPES[L.boss.type].big, extra: true }); creatures.push(boss); fx('sting', 0.8); }
  playMusic(L.boss ? 'intrigue' : 'playful'); say(L.intro.length ? L.intro : i === 0 ? ['od', 'someone'] : [['od'], ['scratch'], ['listen']][i % 3], 2); show(null); hud();
}
function pickKind() { const o = []; if (mode === 'marathon' || lvl >= 1) o.push('girl'); if (mode === 'marathon' || lvl >= 2) o.push('skeptic'); if (anx >= 40) o.push('tea', 'tea'); if (mode === 'story' && lvl === 2 && !bites) return 'skeptic'; return o[Math.floor(Math.random() * o.length)]; }
function dropPickup() { const kind = pickKind(); if (!kind) return; const s = Math.random() < 0.5 ? -1 : 1; pickups.push({ kind, x: s < 0 ? -40 * u : W + 40 * u, y: rnd(H * 0.24, H * 0.36), vx: -s * W / 8, t: 0 }); }
function win() {
  state = 'win'; const stars = anx === 0 ? 3 : anx <= 40 ? 2 : 1, bonus = (100 - anx) * 2; score += bonus; fx('ding', 1); tone(520, 1040, 0.3, 'triangle', 0.3);
  const last = mode === 'story' && lvl === 14;
  if (mode === 'story') { save.stars[lvl] = Math.max(save.stars[lvl] || 0, stars); store(); }
  say(last ? ['win', 'baby'] : L.boss ? ['down'] : ['down', L.out || ['clear1', 'clear2', 'clear3', 'clear4', 'tip'][lvl % 5]], L.boss ? 1 : 2);
  $('winTitle').textContent = last ? 'הבית נקי. בינתיים.' : mode === 'story' ? 'פחות חרדה!' : L.name + ' עבר';
  $('stars').innerHTML = mode === 'story' ? [1, 2, 3].map(i => STAR(i <= stars)).join('') : ''; $('winScore').textContent = score.toLocaleString('en'); $('winBonus').textContent = 'כולל בונוס רוגע ' + bonus;
  $('tip1').textContent = L.tip; $('tip2').textContent = L.tip2; $('next').textContent = last ? 'למרתון' : mode === 'story' ? 'לשלב הבא' : 'לגל הבא'; $('toMap').style.display = mode === 'story' ? '' : 'none'; hud(); show('win');
}
function lose() {
  state = 'over'; hush(); fx('boom', 1); buzz([60, 40, 120]); say([['window'], ['right'], ['lo', 'uright']][Math.floor(rnd(0, 3))], 2);
  const rec = mode === 'marathon' && score > save.best; if (rec) { save.best = score; save.wave = lvl + 1; store(); }
  $('final').textContent = score.toLocaleString('en'); $('overline').textContent = mode === 'story' ? 'שלב ' + (lvl + 1) + ': ' + L.name : 'הגעתם לגל ' + (lvl + 1);
  $('bestover').textContent = mode === 'marathon' ? (rec ? 'שיא חדש!' : 'השיא שלכם: ' + save.best.toLocaleString('en')) : 'מד החרדה הגיע ל-100%'; $('copy').style.display = mode === 'marathon' ? '' : 'none'; $('copy').textContent = 'העתקת התוצאה'; $('copybox').style.display = 'none';
  setTimeout(() => { if (state === 'over') show('over'); }, 1000);
}
const STAR = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7L12 17.6 5.6 21.2l1.6-7L1.8 9.4 9 8.6z"/></svg>`;
const nextLevel = () => { for (let i = 0; i < 15; i++) if (!save.stars[i]) return i; return 14; };
function menu() {
  state = 'menu'; helper = null; pickups = []; boss = null; anx = 0; L = LEVELS[[0, 5, 10][Math.floor(nextLevel() / 5)]]; creatures = []; decals = []; paintFloor(); playMusic('playful');
  ['roach', 'beetle', 'spider', 'fly'].forEach((k, i) => creatures.push(make(k, 0, 0, { orbit: i * TAU / 4 })));
  const n = nextLevel(), any = Object.keys(save.stars).length; $('start').textContent = any ? 'ממשיכים לשלב ' + (n + 1) : 'יאללה, להגן'; $('bestline').textContent = save.best ? 'שיא במרתון: ' + save.best.toLocaleString('en') + ' (גל ' + save.wave + ')' : 'מרתון: משחק אחד, בלי סוף, על ניקוד'; show('menu');
}
function map() {
  state = 'map'; $('worlds').innerHTML = WORLDS.map((w, i) => `<section style="--w:${w.hue}"><h3>${w.name}</h3><div>${[0, 1, 2, 3, 4].map(j => { const n = i * 5 + j, open = n === 0 || save.stars[n - 1]; return `<button data-n="${n}" ${open ? '' : 'disabled'} class="${LEVELS[n].boss ? 'bossb' : ''}" aria-label="שלב ${n + 1}: ${LEVELS[n].name}"><canvas width="112" height="112"></canvas><b>${n + 1}</b><span>${[1, 2, 3].map(s => STAR(s <= (save.stars[n] || 0))).join('')}</span></button>`; }).join('')}</div></section>`).join('');
  $('worlds').querySelectorAll('button').forEach(b => { portrait(b.querySelector('canvas').getContext('2d'), LEVELS[+b.dataset.n].hero, 0.4); b.onclick = () => start('story', +b.dataset.n); }); show('map');
}
function pause(on) { if (on && state === 'play') { state = 'pause'; if (src && ac) ac.suspend(); show('pause'); } else if (!on && state === 'pause') { state = 'play'; if (ac) ac.resume(); show(null); } }
const on = (id, f) => $(id).addEventListener('click', () => { fx('pop', 0.6, 1.2); f(); });
on('start', () => start('story', nextLevel())); on('mara', () => start('marathon', 0)); on('mapb', map); on('mapback', menu); on('toMap', map);
on('next', () => mode === 'story' ? (lvl === 14 ? start('marathon', 0) : start('story', lvl + 1)) : start('marathon', lvl + 1));
on('again', () => start(mode, mode === 'story' ? lvl : 0)); on('home', menu); on('pauseb', () => pause(true)); on('resume', () => pause(false)); on('restart', () => { pause(false); start(mode, mode === 'story' ? lvl : 0); }); on('quit', () => { pause(false); hush(); menu(); });
on('copy', () => { const t = 'הגעתי לגל ' + (lvl + 1) + ' עם ' + score.toLocaleString('en') + ' נקודות ב"הגן על המוח" 🧠 תנסו לעבור אותי. #עודחרדהלאוסף', fb = () => { $('copybox').textContent = t; $('copybox').style.display = 'block'; }; try { navigator.clipboard.writeText(t).then(() => { $('copy').textContent = 'הועתק'; }, fb); } catch (e) { fb(); } });
for (const k of ['music', 'voice', 'sfx']) { const b = $('t-' + k), p = () => b.setAttribute('aria-pressed', save[k]); p(); b.addEventListener('click', () => { save[k] = !save[k]; store(); p(); }); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true); if (ac) ac.suspend(); } else if (ac && state !== 'pause') ac.resume().catch(() => {}); });

// ---------- update ----------
const turn = (a, b, k) => a + (((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI) * k;
function bossStep(c, dt) {
  const rx = W * 0.36, ry = H * 0.25, dx = bx - c.x, dy = by - c.y, d = Math.hypot(dx, dy); c.k += dt;
  if (c.st === 'back') { const tx = bx + Math.cos(c.a) * rx, ty = by + Math.sin(c.a) * ry; c.x += (tx - c.x) * Math.min(1, dt * 2.2); c.y += (ty - c.y) * Math.min(1, dt * 2.2); c.ang = turn(c.ang, Math.atan2(dy, dx), dt * 5); if (Math.hypot(tx - c.x, ty - c.y) < 12) { c.st = 'orbit'; c.k = 0; } }
  else if (c.st === 'orbit') { c.a += dt * 0.55 * c.side * L.spd; const nx = bx + Math.cos(c.a) * rx, ny = by + Math.sin(c.a) * ry; c.ang = turn(c.ang, Math.atan2(ny - c.y, nx - c.x), dt * 6); c.x = nx; c.y = ny; if (c.k > (c.hp < c.max / 2 ? 2.6 : 4)) { c.st = 'warn'; c.k = 0; c.dashHits = 0; fx('sting', 0.55, 1.3); } }
  else if (c.st === 'warn') { c.ang = turn(c.ang, Math.atan2(dy, dx), dt * 10); if (c.k > 1.0) { c.st = 'dash'; c.k = 0; fx('whoosh', 1, 0.7); } }
  else { const v = 215 * u * L.spd; c.ang = Math.atan2(dy, dx); c.x += dx / d * v * dt; c.y += dy / d * v * dt; if (d < R + 60 * u) { c.a = Math.atan2(c.y - by, c.x - bx); c.st = 'back'; c.k = 0; c.side *= -1; push(c, 300); c.stun = 0.3; hurt(TYPES[c.type].dmg); } }
  c.mt -= dt; if (c.mt <= 0 && creatures.length < 11) { c.mt = L.boss.sp; const m = L.boss.minion, n = m === 'mite' ? 3 : 1; for (let i = 0; i < n; i++) creatures.push(make(m, c.x, c.y, { extra: true, stun: 0.4, vx: rnd(-160, 160) * u, vy: rnd(-160, 160) * u })); fx('pop', 0.6, 0.8); }
}
function update(raw) {
  if (state === 'pause') return; T += raw; voiceStep(raw);
  if (freezeT > 0) { freezeT -= raw; return; }
  slowT = Math.max(0, slowT - raw); const dt = raw * (slowT > 0 ? 0.35 : 1);
  hurtT = Math.max(0, hurtT - dt); shakeT = Math.max(0, shakeT - raw); breathT = Math.max(0, breathT - dt); bannerT = Math.max(0, bannerT - raw); happyT = Math.max(0, happyT - dt); scorePop = Math.max(0, scorePop - raw);
  if (holding) { holdP += raw / 0.5; bEl.style.setProperty('--p', Math.min(1, holdP)); if (holdP >= 1) { holding = false; holdP = 0; bEl.style.setProperty('--p', 0); deepBreath(); } }
  shownAnx += (anx - shownAnx) * Math.min(1, raw * 7);
  if (state === 'play') {
    L.t += dt; helperStep(dt); if (!L.boss) spawnAcc += dt * (helper && helper.kind === 'skeptic' ? 0.4 : 1);
    while (!L.boss && spawnAcc >= L.every && spawned < L.goal) { spawnAcc -= L.every; spawn(pickType(L.mix)); }
    if (pickAt.length && (L.boss ? L.t > pickAt[0] : done / L.goal > pickAt[0])) { pickAt.shift(); dropPickup(); }
    if ((L.boss ? !boss : spawned >= L.goal) && !creatures.length) { endT += raw; if (endT > (L.boss ? 1.7 : 0.7) && state === 'play') win(); }
  }
  for (const p of [...pickups]) { p.t += dt; p.x += p.vx * dt; p.y += Math.sin(p.t * 2.4) * 0.5; if (p.x < -60 * u || p.x > W + 60 * u) pickups.splice(pickups.indexOf(p), 1); }
  const sf = slow();
  for (const c of [...creatures]) {
    if (!creatures.includes(c)) continue; const d = TYPES[c.type], ct = dt * sf; c.t += ct; c.flash = Math.max(0, c.flash - raw);
    if (c.orbit !== undefined) { c.orbit += dt * 0.4; const nx = bx + Math.cos(c.orbit) * W * 0.4, ny = by + Math.sin(c.orbit) * H * 0.2; c.ang = Math.atan2(ny - c.y, nx - c.x); c.x = nx; c.y = ny; continue; }
    if (state !== 'play' && state !== 'over') continue;
    if (c.att) { c.x = bx + Math.cos(c.att.a) * S * 0.3; c.y = by - S * 0.04 + Math.sin(c.att.a) * S * 0.27; c.ang = c.att.a + Math.PI; c.att.t -= ct; c.full = 1 - c.att.t / 3.2; if (c.att.t <= 0 && state === 'play') bite(c); continue; }
    if (c.stun > 0) { c.stun -= dt; c.x += c.vx * dt; c.y += c.vy * dt; const f = Math.pow(0.04, dt); c.vx *= f; c.vy *= f; continue; }
    if (d.big) { if (state === 'play') bossStep(c, ct); continue; }
    const dx = bx - c.x, dy = by - c.y, dist = Math.hypot(dx, dy), near = clamp((dist - R) / (R * 3), 0, 1);
    let want = Math.atan2(dy, dx) + Math.sin(c.t * d.wf + c.ph) * d.wa * near; if (d.spiral) want += d.spiral * c.side * near; if (c.trail !== undefined) want = Math.atan2(dy, dx) + Math.sin(dist / (46 * u) + c.ph) * 0.75 * near;
    c.ang = turn(c.ang, want, Math.min(1, ct * (d.spiral || c.trail !== undefined ? 11 : 6)));
    let sp = d.spd * u * (L ? L.spd : 1); if (c.type === 'spider' || c.type === 'mouse') { c.still = Math.sin(c.t * 3.2 + c.ph) < -0.1; sp *= c.still ? 0.1 : 1.9; }
    c.x += Math.cos(c.ang) * sp * ct; c.y += Math.sin(c.ang) * sp * ct;
    if (dist < R + 12 * u && state === 'play') { if (c.type === 'tick') { c.att = { a: Math.atan2(c.y - by, c.x - bx), t: 3.2 }; fx('squish', 0.6, 0.6); boom('נצמדה!', c.x, c.y - 40 * u, '#ef4444', 34); say('tick3', 0); } else bite(c); }
  }
  for (const p of parts) { p.age += dt; const f = Math.pow(0.02, dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; } parts = parts.filter(p => p.age < p.life);
  for (const b of booms) { b.t += raw; b.y -= 30 * raw; } booms = booms.filter(b => b.t < 0.95); for (const s of slaps) s.t += raw; slaps = slaps.filter(s => s.t < 0.3);
}

// ---------- draw ----------
function text(s, x, y, size, col, w = 900, lw = 8) { ctx.font = `${w} ${size * u}px Rubik, sans-serif`; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = lw * u; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
function creature(c) {
  const s = u * c.sz * CS; ctx.save(); ctx.translate(c.x + (c.st === 'warn' ? rnd(-4, 4) : 0), c.y); if (c.type !== 'fly') { ctx.save(); ctx.translate(4 * s, 7 * s); ctx.rotate(c.ang); ell(-2 * s, 0, ({ mite: 13, ant: 20, worm: 40, germ: 24, beetle: 24, louse: 28, tick: 24, rat: 48, bossRat: 48, mouse: 36, bossMite: 50 }[c.type] || 34) * s, ({ worm: 9, ant: 9, mite: 10, bossMite: 17 }[c.type] || 18) * s); fs('rgba(0,0,0,.28)'); ctx.restore(); } else { ell(10 * s, 30 * s, 16 * s, 8 * s); fs('rgba(0,0,0,.22)'); }
  ctx.rotate(c.ang); ctx.scale(s, s); ART[c.type](c); if (c.flash > 0) { ctx.globalAlpha = c.flash / 0.14 * 0.6; ell(0, 0, 40, 22); fs('#fff'); ctx.globalAlpha = 1; } ctx.restore();
}
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); const amp = shakeT * 24;
  ctx.save(); ctx.translate(bx + rnd(-amp, amp), by + rnd(-amp, amp)); const z = 1.02 + Math.sin(T * 0.5) * 0.008; ctx.scale(z, z); ctx.translate(-bx, -by); ctx.drawImage(floor, 0, 0, W, H);
  for (const d of decals) { ctx.globalAlpha = d.a * clamp(1.4 - (T - d.t) / 14, 0.12, 1); for (const [x, y, r] of d.b) { ell(d.x + x, d.y + y, r, r * 0.88); fs(d.col); } ctx.globalAlpha *= 0.5; ell(d.x - 3 * u, d.y - 4 * u, 5 * u, 2.5 * u, -0.4); fs('#fff'); } ctx.globalAlpha = 1;
  const flying = c => c.type === 'fly' || c.att || TYPES[c.type].big; creatures.filter(c => !flying(c)).forEach(creature);
  // the brains
  let near = null, nd = 1e9; for (const c of creatures) { const d = Math.hypot(c.x - bx, c.y - by); if (d < nd) { nd = d; near = c; } }
  const a = near ? Math.atan2(near.y - by, near.x - bx) : 0, look = near ? { x: Math.cos(a) * 13, y: Math.sin(a) * 13 } : { x: 0, y: 0 }, won = state === 'win';
  let mood = 'suspicious'; if (won || breathT > 0 || happyT > 0) mood = 'relieved'; else if (hurtT > 0 || state === 'over' || (state === 'play' && (anx >= 60 || nd < R * 2.1))) mood = 'panicked'; else if (anx >= 20 || line_ && line_.who === 'skeptic') mood = 'annoyed';
  const talk = w => !!(line_ && line_.who === w && line_.t < line_.dur - 0.16);
  if (state === 'menu') { drawBrain({ who: 'skeptic', x: bx - Math.min(S * 0.72, W / 2 - S * 0.33), y: by - S * 0.24, size: S * 0.7, t: T + 1, look, calm: true }); drawBrain({ who: 'girl', x: bx + Math.min(S * 0.72, W / 2 - S * 0.33), y: by - S * 0.24, size: S * 0.7, t: T + 2, look, mood: 'relieved', slipper: 0.3 + Math.sin(T * 3) * 0.2 }); }
  if (helper) { const h = helper, e = Math.min(1, h.t / 0.45, (h.dur - h.t) / 0.4), q = e * e * (3 - 2 * e), hs = S * 0.74, x = bx + h.side * (Math.min(S * 0.86, W / 2 - hs * 0.44) + (1 - q) * W * 0.7), m = h.n && h.t - (h.next - 0.28) < 0.2; drawBrain({ who: h.kind, x, y: by + S * 0.24, size: hs, t: T, walk: q < 1, look, talk: talk(h.kind), mood: h.kind === 'girl' ? 'annoyed' : 'relieved', slipper: h.kind === 'girl' ? (m ? 1.5 : 0.2) : 0, calm: h.kind === 'skeptic' }); }
  drawBrain({ x: bx, y: by, size: S, t: T, mood, look, shake: hurtT > 0 || (state === 'play' && anx >= 80), talk: talk('main'), cheer: happyT > 0 || won });
  creatures.filter(flying).forEach(creature);
  for (const c of creatures) if (c.st === 'warn') { ctx.textAlign = 'center'; text('!', c.x, c.y - 70 * u, 70 + Math.sin(T * 30) * 10, '#ef4444'); } else if (c.att) { ctx.beginPath(); ctx.arc(c.x, c.y, 40 * u, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, c.att.t / 3.2)); fs(null, '#ef4444', 5 * u); }
  for (const s of slaps) { const k = s.t / 0.3, z2 = (k < 0.35 ? 3.2 - k / 0.35 * 1.6 : 1.6) * u; ctx.save(); ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; ctx.translate(s.x, s.y); ctx.rotate(0.5); ctx.scale(z2, z2); slipper(); ctx.restore(); }
  for (const p of parts) { ctx.globalAlpha = 1 - p.age / p.life; ell(p.x, p.y, p.r, p.r); fs(p.col); } ctx.globalAlpha = 1;
  for (const p of pickups) { // helper bubbles
    const r = 34 * u * (1 + Math.sin(p.t * 5) * 0.05); ell(p.x, p.y, r + 9 * u, r + 9 * u); fs(`rgba(253,224,71,${0.25 + Math.sin(p.t * 8) * 0.12})`); ell(p.x, p.y, r, r); fs({ girl: '#f5d0fe', skeptic: '#dbeafe', tea: '#d1fae5' }[p.kind], INK, 4 * u);
    if (p.kind === 'tea') { ctx.save(); ctx.translate(p.x, p.y + 4 * u); ctx.scale(u * 0.62, u * 0.62); PROPS.cup(); ell(0, 0, 20, 20); fs('#d9a520'); ell(0, 0, 8, 8); fs('#fff'); ell(0, 0, 3.6, 3.6); fs('#f59e0b'); ctx.restore(); } else drawBrain({ who: p.kind, x: p.x, y: p.y + 2 * u, size: r * 2.1, t: T, face: true, mood: p.kind === 'girl' ? 'relieved' : 'suspicious' });
    ell(p.x - r * 0.4, p.y - r * 0.55, r * 0.26, r * 0.12, -0.6); fs('rgba(255,255,255,.85)');
  }
  ctx.restore();
  const sf = slow(); if (sf < 1) { ctx.fillStyle = 'rgba(96,140,200,.2)'; ctx.fillRect(0, 0, W, H); }
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const b of booms) { const s = b.t < 0.1 ? b.t / 0.1 * 1.3 : 1.3 - Math.min(0.3, (b.t - 0.1) * 2.4); ctx.save(); ctx.globalAlpha = b.t > 0.65 ? (0.95 - b.t) / 0.3 : 1; ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.scale(s, s); text(b.text, 0, 0, b.size, b.col); ctx.restore(); }
  if (bannerT > 0 && state === 'play') { const e = Math.min(1, bannerT / 0.35, (2.4 - bannerT) / 0.22); ctx.save(); ctx.globalAlpha = e; ctx.translate(W / 2, H * 0.27); ctx.scale(1.25 - e * 0.25, 1.25 - e * 0.25); const s = Math.min(46, (W - 40) / u / (L.name.length * 0.62)); text(L.name, 0, 0, s, '#fff', 900, 11); const sub = L.boss ? 'בוס! כשמופיע סימן קריאה, הדפו אותו' : L.hint || (mode === 'marathon' ? '' : WORLDS[L.w].name + ' · שלב ' + (lvl + 1)); text(sub, 0, 42 * u, 19, L.boss ? '#fca5a5' : '#fbbf24', 700, 7); ctx.restore(); }
  const v = (hurtT > 0 ? hurtT * 0.6 : 0) + (state === 'play' ? anx / 100 * 0.35 * (1 + Math.sin(T * 5) * (anx >= 60 ? 0.4 : 0)) : 0);
  if (v > 0.01) { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(239,30,40,0)'); g.addColorStop(1, `rgba(239,30,40,${Math.min(0.85, v)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (breathT > 0) { ctx.fillStyle = `rgba(16,185,129,${breathT * 0.12})`; ctx.fillRect(0, 0, W, H); }
  if (line_) { faceCtx = faceCtx || $('face').getContext('2d'); portrait(faceCtx, line_.who, T, talk(line_.who)); }
  $('anx').style.width = shownAnx + '%'; $('anxn').textContent = Math.round(shownAnx) + '%'; $('meter').classList.toggle('hot', anx >= 60); $('score').style.transform = `scale(${1 + scorePop * 1.4})`;
}
let last = performance.now(), auto = true;
function loop(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (auto && !document.hidden) { update(dt); draw(); } requestAnimationFrame(loop); }
addEventListener('resize', resize); resize(); menu(); if (document.fonts) document.fonts.load('900 40px Rubik').catch(() => {}); requestAnimationFrame(loop);
window.gtb = { update, draw, start, map, menu, hit, callHelper, win, LEVELS, manual(v) { auto = !v; }, god() { anx = 0; }, get: () => ({ state, mode, lvl, anx, score, done, spawned, goal: L.goal, bites, boss, creatures, pickups, helper, line: line_ && line_.text, loaded: Object.keys(buf).length, W, H }) };
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
}
