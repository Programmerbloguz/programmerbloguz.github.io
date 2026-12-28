// Every sound of the interface is made here, on the device: soft struck bars and bells, no files.
let ctx = null, bus = null, on = true; export const enable = v => on = v;
const wake = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5200; bus = ctx.createGain(); bus.gain.value = .5; const d = ctx.createDelay(.5), f = ctx.createGain(), w = ctx.createGain(); d.delayTime.value = .19; f.gain.value = .28; w.gain.value = .22; bus.connect(low); bus.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(low); low.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume(); } catch { } return ctx; };
addEventListener('pointerdown', wake, { capture: true, passive: true });
// kinds of struck bars: partials as [ratio, level, seconds]
const BAR = { marimba: [[1, 1, .9], [3.93, .22, .22], [9.2, .05, .08]], bell: [[1, 1, 1.9], [2.0, .42, 1.3], [2.98, .2, .8], [4.1, .1, .5]], glass: [[1, 1, 1.5], [2.76, .3, .6], [5.4, .1, .25]] };
const hit = (kind, f, at = 0, v = .3) => { for (const [k, l, s] of BAR[kind]) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + .02 + at; o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * l, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + s); o.connect(g); g.connect(bus); o.start(t); o.stop(t + s + .05); } };
const hz = n => 440 * 2 ** ((n - 69) / 12), play = (kind, notes, v) => { if (!wake()) return; notes.forEach(([n, at, k = 1]) => hit(kind, hz(n), at, v * k)); };
export const TUNES = [['tong', 'Tong', () => play('marimba', [[67, 0], [72, .16], [76, .32], [79, .48], [76, .72, .7], [84, .88]], .34)], ['bekat', 'Bekat', () => play('bell', [[76, 0], [72, .42], [67, .84], [72, 1.3, .8]], .2)], ['yomgir', "Yomg'ir", () => play('glass', [[84, 0], [79, .13], [88, .3], [83, .43, .8], [91, .62], [86, .8, .6]], .2)]];
export const tune = id => (TUNES.find(x => x[0] === id) || TUNES[0])[2]();
export const tick = () => on && play('marimba', [[79, 0]], .12);
export const good = () => on && play('marimba', [[72, 0], [79, .09]], .24);
export const done = () => on && play('marimba', [[67, 0], [71, .1], [74, .2], [79, .3], [83, .46, .8]], .26);
export const miss = () => on && play('marimba', [[60, 0], [56, .12]], .2);
