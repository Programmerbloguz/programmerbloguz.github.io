// Motion that means something: page to page morphs, numbers that count, the ticket stamped when a task is done.
import { done } from './sound.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
export const swap = (draw, back) => {
  if (!document.startViewTransition || calm.matches || document.hidden) return draw();
  document.documentElement.dataset.nav = back ? 'back' : 'go'; const v = document.startViewTransition(draw); v.finished.catch(() => { }); v.ready.catch(() => { }); return v.updateCallbackDone;
};
export function count(root) {
  if (calm.matches) return; root.querySelectorAll('[data-count]').forEach(e => { const to = +e.dataset.count; if (!to) return; const t0 = performance.now(), f = n => { const k = Math.min(1, (n - t0) / 900); e.textContent = Math.round(to * (1 - (1 - k) ** 4)); if (k < 1 && e.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}
// A finished stage: the wheel makes its turn and closes the circle. Resolves when the page may move on.
export function stamp({ title, sub, note }) {
  done();   if (calm.matches) return Promise.resolve();
  const d = document.createElement('div'); d.className = 'ceremony'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<svg viewBox="0 0 150 150"><g class="turn"><circle cx="75" cy="75" r="70"/><circle cx="75" cy="75" r="64"/>${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<path d="M${75 + 34 * Math.cos(a)} ${75 + 34 * Math.sin(a)}L${75 + 64 * Math.cos(a)} ${75 + 64 * Math.sin(a)}"/>`; }).join('')}<circle cx="75" cy="75" r="34"/></g><circle class="arc" cx="75" cy="75" r="70" pathLength="1"/><path class="tick" pathLength="1" d="M60 76l11 11 20-23"/></svg><small></small><b></b><span></span>`;
  d.querySelector('small').textContent = sub; d.querySelector('b').textContent = title; d.querySelector('span').textContent = note || ''; document.body.append(d); navigator.vibrate?.(30);
  return new Promise(ok => { let end = 0; const f = () => { if (end) return; end = 1; d.classList.add('out'); setTimeout(() => d.remove(), 380); ok(); }; d.onclick = f; setTimeout(f, 1650); });
}
