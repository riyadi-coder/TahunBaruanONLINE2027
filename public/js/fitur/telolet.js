/* Klakson dan telolet: suara, tulisan, dan not balok di atas kendaraan. */
(function () {
  const A = NTB.audio, U = NTB.util, S = NTB.sprites, TEKS = [null, 'TIN TIN!', 'KRING KRING!', 'TING TONG!', 'IHIHIHI!', 'TET TET!'];
  // tiga lagu pendek buatan sendiri, gaya klakson bus
  const LAGU = [[[523, 1], [659, 1], [784, 1], [659, 1], [523, 1], [784, 2], [1047, 3]], [[784, 1], [784, 1], [659, 1], [784, 2], [523, 1], [587, 1], [659, 3]], [[659, 1], [523, 1], [659, 1], [784, 1], [880, 1], [784, 1], [659, 1], [587, 1], [523, 3]]];
  let ctx = null, tunggu = 0, terakhir = -1, b = null;
  function main(i, v) { let t = 0; for (const [f, n] of LAGU[i]) { const d = n * 0.105; A.tangga([f, f], d / 2, 0.075 * v, 'sawtooth', t); A.tangga([f * 1.26, f * 1.26], d / 2, 0.05 * v, 'square', t); A.tangga([f / 2, f / 2], d / 2, 0.06 * v, 'triangle', t); t += d; } }
  function bunyi() { if (!ctx.aku.kend) { NTB.ui.toast('Naik kendaraan dulu, baru bisa telolet.'); return; } const t = ctx.t(); if (t < tunggu) return; tunggu = t + 1.4; let n; do n = Math.floor(Math.random() * 3); while (n === terakhir); terakhir = n; ctx.lakukan({ jenis: 'klakson', tl: n + 1 }); }
  NTB.telolet = NTB.fitur.pasang({
    mulai(c) { ctx = c; tunggu = 0; b = b || NTB.fitur.tombol('bTelolet', 'Telolet', 'Y', 'kuning', bunyi); }, berhenti() { b.hidden = true; ctx = null; },
    tuts(k) { if (k !== 'KeyY') return false; bunyi(); return true; },
    update() { b.hidden = !ctx.aku.kend; },
    /* dipanggil main.js untuk setiap klakson yang terdengar */
    dengar(p, e, v) { const tl = e.tl >= 1 && e.tl <= 3 ? Math.floor(e.tl) : 0; if (tl) main(tl - 1, v); p.klakson = { t0: ctx.t(), teks: tl ? 'TELOLET!' : TEKS[p.kend] || 'TIN!', tl }; },
    teks(g, s, f, t) {
      for (const p of ctx.pemain.values()) {
        const k = p.klakson; if (!k || !p.tampak) continue; const u = (t - k.t0) / (k.tl ? 1.9 : 1.1); if (u >= 1) { p.klakson = null; continue; } g.globalAlpha = Math.min(1, (1 - u) * 3); const x = p.sx * s, y = (p.sy - 46 - p.sz - (p.tPapan || 0) - u * 12) * s;
        NTB.fitur.tulisan(g, k.teks, x + Math.sin(t * 24) * s * 0.7, y, Math.round(f * (k.tl ? 1.5 : 1.25)), k.tl ? '#ffe08a' : '#fff1d0');
        g.imageSmoothingEnabled = false; const ic = S.ikon('musik'); for (let i = 0; i < (k.tl ? 4 : 2); i++) { const q = (u * 1.4 + i * 0.27) % 1; g.globalAlpha = Math.min(1, (1 - u) * 3) * (1 - q); g.fillStyle = '#fff1d0'; const nx = x + (i % 2 ? 1 : -1) * (14 + i * 5) * s + Math.sin(q * 6 + i) * 3 * s, ny = y - q * 18 * s; g.fillRect(nx - 6 * s, ny - 6 * s, 11 * s, 11 * s); g.drawImage(ic, nx - 5 * s, ny - 5 * s, 9 * s, 9 * s); }
        g.globalAlpha = 1;
      }
    }
  });
})();
