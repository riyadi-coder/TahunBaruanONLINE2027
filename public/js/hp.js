/* Dukungan HP dan tablet: mode layar, stik jalan, tombol cepat, menu, keyboard layar, dan layar tetap menyala.
   Mode HP aktif di perangkat sentuh atau jendela sempit. Di desktop file ini tidak mengubah apa pun. */
(function () {
  const E = NTB.E, U = NTB.util, $ = id => document.getElementById(id), H = document.documentElement;
  const sentuh = matchMedia('(pointer:coarse)'), stik = { x: 0, y: 0 }; let hp = false, tegak = false, paksa = false, papanTik = false;
  NTB.stik = stik; NTB.hp = () => hp;
  NTB.tegak = () => hp && tegak;
  /* tinggi papan kendali di bawah plaza (hanya posisi tegak) */
  NTB.tinggiDek = () => NTB.tegak() && !$('hud').hidden ? $('bawah').offsetHeight : 0;
  /* ukuran kanvas permainan yang pas di layar, tetap tajam */
  NTB.skalaArena = (c, W, h, sisaX, sisaY) => {
    if (hp) { sisaX = 28; sisaY = (tegak ? 230 : 84) + (c.dataset.tombol ? 60 : 0); }
    const d = hp ? window.devicePixelRatio || 1 : 1, m = Math.min((innerWidth - sisaX) / W, (innerHeight - sisaY) / h), q = hp ? Math.max(0.5, Math.min(4, Math.floor(m * Math.max(d, 4)) / Math.max(d, 4))) : Math.max(1, Math.min(3, Math.floor(m)));
    c.style.width = W * q + 'px'; c.style.height = h * q + 'px';
  };

  /* ---------- menu ---------- */
  const ISI = ['menu', 'bKarakter', 'barisAtas', 'panelSuara', 'waktu', 'cuaca', 'papanSkor', 'bKado']; let menu = null, tanda = null;
  function pasangMenu() {
    if (!menu) {
      menu = NTB.panel('Menu', { id: 'mMenu', lebar: 560 });
      // jendela lain dibuka setelah menu tertutup
      menu.isi.addEventListener('click', e => { if (e.target.closest('#menu button,#bKarakter,#bKeluar,#bSim,#bPenuh')) menu.tutup(); }, true);
      const penuh = E('button.btn.mini', { id: 'bPenuh', klik: () => { if (document.fullscreenElement) document.exitFullscreen(); else H.requestFullscreen({ navigationUI: 'hide' }).catch(() => NTB.ui.toast('Browser ini tidak mengizinkan layar penuh.')); } }, 'Layar penuh'); penuh.hidden = !H.requestFullscreen; $('barisAtas').append(penuh);
    }
    if (hp && !tanda) { tanda = ISI.map(id => { const t = document.createComment(id); $(id).replaceWith(t); return [t, id]; }); const n = Object.fromEntries(ISI.map((id, i) => [id, simpan[i]])); menu.isi.replaceChildren(n.menu, n.bKarakter, n.barisAtas, n.panelSuara, n.papanSkor, n.waktu, n.cuaca, n.bKado); n.menu.append(n.bKarakter); }
    else if (!hp && tanda) { menu.tutup(); tanda.forEach(([t], i) => t.replaceWith(simpan[i])); tanda = null; }
  }
  const simpan = ISI.map($);
  $('bMenu').onclick = () => { NTB.audio.siap(); NTB.audio.klik(); lepasStik(); menu.el.hidden = false; };
  const lencana = () => { $('lMenu').hidden = $('lTeman').hidden && $('lMisi').hidden; };
  [$('lTeman'), $('lMisi')].forEach(e => new MutationObserver(lencana).observe(e, { attributes: true }));
  addEventListener('keydown', e => { if (!e.isTrusted) return; if (e.code === 'KeyW' || e.code === 'KeyD') papanTik = true; });

  /* ---------- mode dan ukuran ---------- */
  let wLama = 0;
  function mode() {
    const ketik = /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || ''); if (hp && ketik && innerWidth === wLama) return;   // keyboard layar, bukan layar yang berubah
    wLama = innerWidth; const lama = hp; hp = paksa || sentuh.matches || innerWidth <= 820 || innerHeight <= 480; tegak = innerHeight > innerWidth;
    H.classList.toggle('hp', hp); H.classList.toggle('tegak', hp && tegak); H.classList.toggle('datar', hp && !tegak); if (hp !== lama) pasangMenu();
    [['cGame', 90, 200], ['cMabar', 100, 190]].forEach(([id, x, y]) => { const c = $(id); if (c && c.style.width) NTB.skalaArena(c, c.width, c.height, x, y); });
  }
  addEventListener('resize', mode); if (sentuh.addEventListener) sentuh.addEventListener('change', () => dispatchEvent(new Event('resize')));
  // laptop layar sentuh: beralih saat disentuh, kecuali pemain memang memakai keyboard
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !hp && !papanTik) { paksa = true; dispatchEvent(new Event('resize')); } });
  new MutationObserver(() => dispatchEvent(new Event('resize'))).observe($('hud'), { attributes: true, attributeFilter: ['hidden'] });
  const vv = window.visualViewport, kb = () => { H.style.setProperty('--kb', vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px' : '0px'); H.style.setProperty('--vvh', (vv ? Math.round(vv.height) : innerHeight) + 'px'); };
  if (vv) { vv.addEventListener('resize', kb); vv.addEventListener('scroll', kb); } addEventListener('resize', kb); kb();
  addEventListener('focusout', () => setTimeout(() => { if (hp && !/INPUT/.test((document.activeElement || {}).tagName || '')) { scrollTo(0, 0); dispatchEvent(new Event('resize')); } }, 120));
  addEventListener('gesturestart', e => e.preventDefault());

  /* ---------- stik jalan ---------- */
  const S = $('stik'), K = $('kepalaStik'); let jari = null;
  function lepasStik() { jari = null; stik.x = stik.y = 0; K.style.transform = ''; S.classList.remove('aktif'); }
  const geser = e => {
    if (e.pointerId !== jari) return; const r = S.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    K.style.transform = `translate(${Math.round(x * R * 0.55)}px,${Math.round(y * R * 0.55)}px)`; stik.x = Math.abs(x) > 0.28 ? Math.sign(x) : 0; stik.y = Math.abs(y) > 0.42 ? Math.sign(y) : 0;
  };
  S.addEventListener('pointerdown', e => { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); jari = e.pointerId; S.setPointerCapture(jari); S.classList.add('aktif'); geser(e); });
  S.addEventListener('pointermove', geser); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => S.addEventListener(n, e => { if (e.pointerId === jari) lepasStik(); })); addEventListener('blur', lepasStik);
  document.addEventListener('contextmenu', e => { if (hp && !/INPUT|IMG/.test(e.target.tagName)) e.preventDefault(); });

  /* Saat satu jari menahan stik, browser tidak mengirim "click" untuk jari kedua. Tombol ini bereaksi langsung saat disentuh. */
  NTB.tombolCepat = b => {
    let kapan = -1e9;
    b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !b.onclick) return; kapan = performance.now(); b.onclick({ currentTarget: b }); });
    b.addEventListener('click', e => { if (performance.now() - kapan < 900) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  };
  ['bNyala', 'bLompat', 'bKlakson', 'bMakan', 'bIkut'].forEach(id => NTB.tombolCepat($(id)));

  /* ---------- emote ---------- */
  $('bEmote').onclick = () => { NTB.audio.klik(); const v = $('hud').classList.toggle('emote-buka'); $('bEmote').setAttribute('aria-expanded', v); };
  addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#bEmote,#emote')) { $('hud').classList.remove('emote-buka'); $('bEmote').setAttribute('aria-expanded', false); } });
  $('emote').addEventListener('click', () => $('hud').classList.remove('emote-buka'));

  /* ---------- layar tetap menyala selama di plaza ---------- */
  let kunci = null; async function jaga() { if (!hp || $('hud').hidden || document.hidden || !navigator.wakeLock || (kunci && !kunci.released)) return; try { kunci = await navigator.wakeLock.request('screen'); } catch (e) { /* baterai lemah atau tidak diizinkan */ } }
  document.addEventListener('visibilitychange', jaga); addEventListener('pointerup', jaga);
  mode();
})();
