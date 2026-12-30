/* Cuaca: gerimis sesekali, payung, dan berteduh di tenda pedagang atau di bawah beringin.
   Jadwalnya dihitung dari jam server, jadi semua pemain kehujanan bersamaan tanpa mengirim pesan apa pun. */
(function () {
  const U = NTB.util, S = NTB.sprites, A = NTB.audio, $ = id => document.getElementById(id), SLOT = 480e3, target = Date.parse(NTB.config.target);
  const WARNA = [['#d8342b', '#fff1d0'], ['#2f7fb8', '#ffe08a'], ['#3f9c6d', '#fff1d0'], ['#e67fa8', '#fff0f8'], ['#f4b62c', '#d8342b'], ['#6b5bb0', '#d9c2ff']];
  let ctx = null, deras = 0, tes = '', turun = false, bPayung = null, tutupT = 0, cipratan = [];
  function jadwal(ms) {
    if (ms > target - 15 * 60e3 && ms < target + 45 * 60e3) return false;   // malam puncaknya selalu cerah
    const n = Math.floor(ms / SLOT), r = U.rng(n * 7 + 3), hujan = r() < 0.32, mulai = 40e3 + r() * 180e3, lama = 100e3 + r() * 80e3, q = ms - n * SLOT; return hujan && q > mulai && q < mulai + lama;
  }
  const TEDUH = [...NTB.jajanan.PEDAGANG.map(p => [p.x - 4, p.x + p.w + 4]), [462, 536]];
  const teduh = p => p.d < 0.45 && (NTB.peta === 'ronda' ? [[190, 370]] : TEDUH).some(([a, b]) => p.x > a && p.x < b);
  function tampilPayung() { if (!ctx) return; const p = ctx.aku; bPayung.hidden = !(turun || p.py); bPayung.firstChild.data = p.py ? 'Tutup payung ' : 'Buka payung '; }
  function payung() { const p = ctx.aku; if (!p.py && !turun) { NTB.ui.toast('Payungnya disimpan dulu, belum hujan.'); return; } if (p.py) delete p.py; else p.py = 1; A.nada(p.py ? 300 : 500, p.py ? 620 : 260, 0.1, 0.08, 'triangle'); A.desis(3000, 0.12, 0.12); ctx.siar(); tampilPayung(); }
  function tombolTes() {
    const N = [['', 'Cuaca otomatis'], ['cerah', 'Cerah'], ['gerimis', 'Gerimis']]; $('cuaca').hidden = !NTB.config.tombolWaktu;
    $('cuaca').replaceChildren(...N.map(([v, n]) => { const b = NTB.E('button', { 'aria-pressed': String(v === tes) }, n); b.onclick = () => { b.blur(); A.klik(); tes = v; tombolTes(); }; return b; }));
  }
  const warna = id => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return WARNA[h % WARNA.length]; };
  function gambarPayung(b, x, y, w, arah) {   // (x, y) = puncak kepala
    const R = (a, q, l, t, k) => { b.fillStyle = k; b.fillRect(x + a, y + q, l, t); }, T = [[5, 0], [9, 1], [12, 2], [14, 3], [15, 4], [16, 5]];
    R(5 * arah, -7, 1, 19, S.INK); R(-1, -16, 2, 3, S.INK); T.forEach(([l, i]) => R(-l - 1, -14 + i, l * 2 + 2, 2, S.INK));
    T.forEach(([l, i]) => { for (let a = -l; a < l; a += 1) R(a, -13 + i, 1, 1, w[Math.abs(Math.floor((a + 24) / (l / 2.5))) % 2]); }); for (let a = -16; a < 16; a += 8) R(a + 3, -7, 3, 1, S.INK); R(-9, -12, 4, 1, 'rgba(255,255,255,.5)');
  }
  NTB.cuaca = NTB.fitur.pasang({
    hujan: () => turun, teduh,
    mulai(c) { ctx = c; deras = 0; turun = false; if (!bPayung) bPayung = NTB.fitur.tombol('bPayung', 'Buka payung', 'U', 'hijau', payung); tombolTes(); tampilPayung(); },
    berhenti() { A.hujan(0); ctx = null; bPayung.hidden = true; },
    tuts(k) { if (k !== 'KeyU') return false; payung(); return true; },
    update(dt) {
      const h = tes ? tes === 'gerimis' : jadwal(ctx.kini());
      if (h !== turun) { turun = h; if (h) NTB.ui.toast(NTB.hp() ? 'Gerimis! Buka payung, atau cari tempat neduh.' : 'Gerimis! Tekan U untuk payung, atau cari tempat neduh.'); else tutupT = 4; tampilPayung(); }
      if (!turun && ctx.aku.py && (tutupT -= dt) <= 0) { delete ctx.aku.py; ctx.siar(); tampilPayung(); }
      deras = U.clamp(deras + (turun ? dt : -dt) / 3.5, 0, 1); A.hujan(deras);
      for (const p of ctx.pemain.values()) {
        const kena = deras > 0.5 && !p.py && !teduh(p); p.basah = U.clamp((p.basah || 0) + (kena ? dt / 14 : -dt / 9), 0, 1);
        if (p.basah >= 1 && Math.random() < dt * 0.09 && !(p.gelembung && p.gelembung.sampai > ctx.t())) { p.gelembung = { teks: 'Hatsyi!', sampai: ctx.t() + 1.6 }; if (p === ctx.aku) { A.nada(300, 700, 0.12, 0.08, 'triangle'); A.desis(4000, 0.25, 0.3, 0.14); } }
      }
    },
    belakang(b, cx, t) {
      if (deras <= 0) return; const { VW, VH, tanah } = ctx.layar(); b.fillStyle = `rgba(24,34,58,${0.2 * deras})`; b.fillRect(0, 0, VW, VH);
      b.fillStyle = `rgba(190,215,235,${0.16 * deras})`; for (let i = 0; i < 14; i++) { const x = (i * 71 + 13) % NTB.DUNIA - cx, y = tanah + 12 + (i * 29) % 58, w = 10 + i % 4 * 5; if (x > -30 && x < VW) b.fillRect(x, y, w, 1), b.fillRect(x + 3, y + 1, w - 6, 1); }   // genangan
    },
    depan(b, cx, t) {
      const { VW, VH, tanah } = ctx.layar();
      for (const p of ctx.pemain.values()) if (p.tampak) {
        const y = p.sy - 29 - p.sz; if (p.py) gambarPayung(b, Math.round(p.sx), y, warna(p.id), p.arah);
        if (p.basah > 0.35) { b.fillStyle = '#9fdcf5'; for (let i = 0; i < Math.round(p.basah * 5); i++) { const q = (t * 1.6 + i * 0.37) % 1; b.fillRect(Math.round(p.sx) - 7 + i * 3, Math.round(y + 12 + q * 16), 1, 2); } }
      }
      if (deras <= 0) return; const n = Math.round((U.kurangiGerak ? 0.35 : 1) * VW * 0.3 * deras), v = VH + 20;
      b.fillStyle = 'rgba(190,220,240,.55)'; for (let i = 0; i < n; i++) { const q = i * 0.6180339 % 1, y = (i * 53.7 + t * (210 + i % 5 * 28)) % v - 10, x = (((q * VW + (i * 17) - y * 0.22 - cx * 0.9) % VW) + VW) % VW; b.fillRect(Math.round(x), Math.round(y), 1, 4 + i % 3); }
      if (cipratan.length < 40 && Math.random() < 0.9) cipratan.push([Math.random() * VW + cx, tanah + 6 + Math.random() * (VH - tanah - 8), t]); cipratan = cipratan.filter(c => t - c[2] < 0.25); b.fillStyle = 'rgba(210,232,245,.7)'; for (const [x, y, t0] of cipratan) { const s = t - t0 < 0.12 ? 1 : 2; b.fillRect(Math.round(x - cx) - s, Math.round(y), 1, 1); b.fillRect(Math.round(x - cx) + s, Math.round(y), 1, 1); }
    }
  });
})();
