/* What the page does for the game in a browser: music from small files, a real text box for phones, full screen, and which graphics chip is at work. */
window.KS = (() => {
  const doc = document, root = doc.documentElement, coarse = matchMedia('(pointer:coarse)').matches;
  // ---- graphics chip, asked once
  let chip = '', s3tc = false;
  try { const g = doc.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'); chip = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); s3tc = !!g.getExtension('WEBGL_compressed_texture_s3tc'); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) {}
  const soft = /swiftshader|llvmpipe|basic render|software/i.test(chip);
  // ---- very sharp screens: the page never draws more than about 1080 lines
  try { const own = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio'), get = own && own.get ? own.get.bind(window) : () => 1; Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.max(0.75, Math.min(get(), 1080 / Math.max(300, Math.min(innerHeight, innerWidth)))) }); } catch (e) {}
  // ---- full screen
  const fullEl = () => doc.fullscreenElement || doc.webkitFullscreenElement, req = root.requestFullscreen || root.webkitRequestFullscreen;
  const canFull = () => !!req && (doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? false);
  const turn = () => { try { const p = coarse && screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
  const full = on => { try { if (on && !fullEl()) { const p = req.call(root, { navigationUI: 'hide' }); if (p && p.then) return p.then(turn, () => {}); turn(); } else if (!on && fullEl()) (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); } catch (e) {} };
  // ---- music: three players, loudness through one gain each (phones ignore the volume of a plain player)
  let ctx = null, out = null, loud = 1, asleep = false; const P = [];
  const wake = () => { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = loud; out.connect(ctx.destination); } if (ctx.state !== 'running' && !asleep) ctx.resume(); } catch (e) {} for (const p of P) if (p && p.want && p.el.paused && !asleep) p.el.play().catch(() => {}); };
  for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, wake, true);
  const player = n => { if (P[n]) return P[n]; wake(); const el = new Audio(); el.preload = 'auto'; const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(el).connect(g).connect(out); const p = P[n] = { el, g, want: false }; el.onended = () => { p.want = false; }; el.onerror = () => setTimeout(() => { p.want = false; }, 15000); /* not at once: a lost connection would be asked sixty times a second */ return p; };
  const song = {
    play: (n, name, loop) => { try { const p = player(n); p.el.src = 'snd/' + name + '.mp3'; p.el.loop = !!loop; p.want = true; if (!asleep) p.el.play().catch(() => {}); } catch (e) { console.warn(e); } },
    stop: n => { const p = P[n]; if (p) { p.want = false; p.el.pause(); } },
    vol: (n, v) => { const p = P[n]; if (p) p.g.gain.value = v; },
    on: n => !!(P[n] && P[n].want), pos: n => P[n] ? P[n].el.currentTime || 0 : 0, len: n => P[n] && isFinite(P[n].el.duration) && P[n].el.duration > 0 ? P[n].el.duration : 9999,
    all: v => { loud = v; if (out) out.gain.value = v; },
    sleep: on => { asleep = on; for (const p of P) if (p) on ? p.el.pause() : p.want && p.el.play().catch(() => {}); if (ctx) on ? ctx.suspend() : ctx.resume(); }
  };
  // ---- a real text box: the keyboard of a phone opens only for one of these
  let box = null;
  const ask = (title, hint, text, max, ok, cb) => {
    if (box) box.remove();
    box = doc.createElement('form'); box.id = 'ksbox'; box.autocomplete = 'off';
    box.innerHTML = '<div><label for="ksin"></label><p><input id="ksin" type="text" enterkeyhint="done" autocapitalize="words" autocorrect="off" spellcheck="false"><button></button></p></div>';
    const l = box.querySelector('label'), i = box.querySelector('input'), b = box.querySelector('button'); l.textContent = title; i.placeholder = hint; i.value = text; i.maxLength = max; b.textContent = ok;
    const end = () => { if (!box) return; const v = i.value; delete cv.focus; box.remove(); box = null; cb(v); setTimeout(() => doc.getElementById('canvas').focus({ preventScroll: true }), 50); };
    box.onsubmit = e => { e.preventDefault(); end(); }; box.onpointerdown = e => { if (e.target === box) { e.preventDefault(); end(); } };
    for (const ev of ['keydown', 'keyup', 'keypress']) box.addEventListener(ev, e => e.stopPropagation());
    const cv = doc.getElementById('canvas'); cv.focus = () => {}; // the game asks for the focus again and again, and the keyboard would close
    doc.body.appendChild(box); i.focus({ preventScroll: true }); i.setSelectionRange(text.length, text.length); const me = box; i.onblur = () => setTimeout(() => { if (box === me && doc.activeElement !== i) i.focus({ preventScroll: true }); }, 30); // the game takes the focus back while the finger leaves the screen
  };
  const css = doc.createElement('style'); css.textContent = '#ksbox{position:fixed;inset:0;z-index:50;margin:0;background:#0c1033cc;touch-action:manipulation}#ksbox div{max-width:640px;margin:10px auto;padding:14px 18px;background:#161c49;border-radius:20px;color:#fff6e8}#ksbox label{display:block;font-size:19px;color:#ffb938;margin-bottom:8px}#ksbox p{display:flex;gap:10px;margin:0}#ksin{flex:1;min-width:0;font:600 24px/1.2 "Barlow Condensed",system-ui,sans-serif;color:#fff6e8;background:#2a3277;border:2px solid #1fd1b8;border-radius:14px;padding:10px 14px;outline:none;user-select:text;-webkit-user-select:text}#ksbox button{min-height:54px;padding:0 24px;font-size:22px;border-radius:14px}'; doc.head.appendChild(css);
  // ---- hidden page: silence, whatever the game is doing
  let hide = null; doc.addEventListener('visibilitychange', () => { const h = doc.hidden; song.sleep(h); if (hide) hide(h); });
  return { chip, soft, s3tc, more: false, touch: coarse, canFull, isFull: () => !!fullEl(), full, song, ask, onHide: f => { hide = f; } };
})();
