/* Bakar-bakaran bareng: bara dipanaskan bersama, makanan dimasak sendiri-sendiri. Panas bara dipegang server. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, A = NTB.audio, X = 746, DEKAT = 46, MATANG = 0.7, GOSONG = 1, SEDANG = [20, 75];
  const BAHAN = { j: ['Jagung', 3], s: ['Sosis', 9] };   // nama, nomor di menu jajanan
  let ctx = null, bara = { h: 0, t: 0 }, masak = null, kipasN = 0, kirimT = 0, tombol = null, ayun = -9, bunyiT = 0, tampil = 0;
  const panas = () => bara.h * Math.exp(-Math.max(0, ctx.kini() - bara.t) / NTBAturan.PADAM), laju = h => h < SEDANG[0] ? 0 : h <= SEDANG[1] ? 0.035 + 0.05 * (h - SEDANG[0]) / 55 : 0.1 + 0.14 * (h - SEDANG[1]) / 25;
  const dekat = () => Math.abs(ctx.aku.x - X) < DEKAT, tahap = n => n >= GOSONG ? 3 : n >= MATANG ? 2 : n >= 0.4 ? 1 : 0;
  function segar() { const d = ctx && NTB.peta !== 'ronda' && dekat() && !ctx.aku.kend && !ctx.aku.ikut; tombol.j.hidden = tombol.s.hidden = !d || !!masak; tombol.k.hidden = tombol.a.hidden = !masak; }
  function mulaiMasak(b) {
    if (masak || !dekat()) return; if (ctx.aku.kend || ctx.aku.ikut) { NTB.ui.toast('Turun dari kendaraan dulu, ya.'); return; } if (ctx.aku.makan) { NTB.ui.toast('Habiskan dulu makanan di tanganmu.'); return; }
    const p = ctx.aku, sisi = p.x < X ? -1 : 1; if (Math.abs(p.x - X) < 21) p.x = X + 24 * sisi; p.arah = -sisi; masak = { b, n: 0, tahap: 0, x: p.x }; p.bk = b + '0'; p.pose = 4; ctx.siar(); A.desis(2400, 0.5, 0.2); NTB.ui.toast(NTB.hp() ? 'Ketuk Kipas berulang. Jaga baranya di bagian hijau, lalu Angkat saat matang.' : 'Tekan E berulang untuk mengipas. Jaga baranya di bagian hijau, lalu tekan 9 saat matang.'); segar();
  }
  function selesai() { masak = null; delete ctx.aku.bk; if (ctx.aku.pose === 4) delete ctx.aku.pose; }
  function kipas() { if (!masak) return; kipasN++; ayun = ctx.t(); A.desis(1500, 0.12, 0.16); ctx.api.percik(X + U.rnd(-10, 10), ctx.layar().tanah - 9, 2); }
  function angkat() {
    if (!masak) return; const { b, n } = masak; if (n < MATANG) { NTB.ui.toast(n < 0.4 ? 'Masih mentah. Kipas lagi baranya.' : 'Belum matang, tunggu sebentar lagi.'); return; } if (n >= GOSONG) { gosong(); return; }
    const pas = n >= 0.78 && n <= 0.93; selesai(); ctx.beriMakan(BAHAN[b][1]); segar(); A.dapat(true); if (pas) { NTB.ui.toast(`${BAHAN[b][0]} matang sempurna! +1 petasan. Tekan Makan untuk menyantapnya.`); ctx.hadiah(1).catch(e => console.warn('Hadiah bakar-bakaran belum tersimpan.', e)); } else NTB.ui.toast(`${BAHAN[b][0]} matang! Tekan Makan untuk menyantapnya.`);
  }
  function gosong() { const nama = BAHAN[masak.b][0]; selesai(); ctx.siar(); ctx.lakukan({ jenis: 'batuk' }); NTB.ui.toast(nama + 'nya gosong! Lain kali angkat lebih cepat.'); segar(); }
  const tusuk = (b, x, y, k) => { const R = (a, q, w, h, c) => { b.fillStyle = c; b.fillRect(x + a, y + q, w, h); }, T = +k[1]; R(-1, -8, 4, 13, S.INK); if (k[0] === 'j') { const c = ['#ffe58f', '#f4b62c', '#d98a24', '#2b1d1d'][T]; R(0, -7, 2, 8, c); R(0, -6, 1, 1, T > 1 ? '#5f2f16' : '#fff1b8'); R(1, -3, 1, 1, T > 1 ? '#5f2f16' : '#fff1b8'); } else { const c = ['#f0a08a', '#d8604a', '#a83a2a', '#221818'][T]; R(0, -7, 2, 8, c); R(0, -5, 2, 1, T > 0 ? '#7c2418' : '#f7c0b0'); R(0, -2, 2, 1, T > 0 ? '#7c2418' : '#f7c0b0'); } R(0, 1, 1, 3, '#d9c08a'); };
  NTB.bakar = NTB.fitur.pasang({
    peta: 'plaza',
    mulai(c) { ctx = c; masak = null; kipasN = 0; bara = { h: 0, t: 0 }; const T = NTB.fitur.tombol; tombol = tombol || { j: T('bJagung', 'Bakar jagung', '9', 'kuning', () => mulaiMasak('j')), s: T('bSosis', 'Bakar sosis', '0', 'kuning', () => mulaiMasak('s')), k: T('bKipas', 'Kipas', 'E', 'merah', kipas), a: T('bAngkat', 'Angkat', '9', 'hijau', angkat) }; },
    berhenti() { Object.values(tombol).forEach(b => { b.hidden = true; }); masak = ctx = null; }, pindah() { if (masak) selesai(); segar(); },
    pesan(m) { if (m.f === 'awal' && m.bara) bara = m.bara; if (m.f === 'bara') bara = m.b; },
    tuts(k) { if (k === 'Digit9') { if (masak) angkat(); else if (dekat()) mulaiMasak('j'); else NTB.ui.toast('Panggangannya di sebelah kanan plaza, dekat bendera.'); return true; } if (k === 'Digit0') { if (!masak && dekat()) mulaiMasak('s'); return true; } return false; },
    label: () => dekat() && !masak && !ctx.aku.kend ? [X, 34, 'Bakar jagung'] : null, sapa() { if (masak) { kipas(); return true; } if (!dekat()) return false; mulaiMasak('j'); return true; },
    klik(x, y, uji) { const { VW, tanah } = ctx.layar(), wx = x + Math.round(ctx.cam() - VW / 2); if (Math.abs(wx - X) > 22 || y < tanah - 30 || y > tanah + 10) return false; if (!uji) { if (masak) kipas(); else if (dekat()) mulaiMasak('j'); else NTB.ui.toast('Dekati panggangannya dulu, ya.'); } return true; },
    /* dipanggil main.js saat ada yang batuk karena gosong */
    batuk(p) { p.batuk = ctx.t(); p.gelembung = { teks: 'Uhuk! Uhuk!', sampai: ctx.t() + 2.6 }; if (p === ctx.aku || Math.abs(p.x - ctx.cam()) < 200) [0, 0.3, 0.75, 1.05].forEach(q => { A.desis(1100, 0.13, 0.3, q); A.nada(230, 120, 0.12, 0.09, 'sawtooth', q); }); },
    update(dt, t) {
      const h = panas(); tampil += (h - tampil) * Math.min(1, dt * 7); segar(); if (kipasN && t - kirimT > 0.45) { kirimT = t; ctx.kirim({ f: 'kipas', n: Math.min(6, kipasN) }); kipasN = 0; }
      if (masak) {
        if (Math.abs(ctx.aku.x - masak.x) > 3 || ctx.aku.kend || ctx.aku.ikut) { selesai(); ctx.siar(); NTB.ui.toast('Kamu meninggalkan panggangan.'); segar(); return; }
        masak.n += laju(h) * dt; const q = tahap(masak.n); if (q !== masak.tahap) { masak.tahap = q; ctx.aku.bk = masak.b + q; ctx.siar(); if (q === 2) { A.tangga([880, 1175], 0.08, 0.08); } if (q === 3) A.kena(); } if (masak.n > 1.22) gosong(); if (h > 20 && t > bunyiT) { bunyiT = t + 0.5; A.desis(5200, 0.4, 0.05); }
      }
      if (h > 12 && Math.random() < dt * h * 0.05 && Math.abs(X - ctx.cam()) < ctx.layar().VW / 2 + 30) ctx.api.asap(X + U.rnd(-14, 14), ctx.layar().tanah - 12, 1, 5);
      for (const p of ctx.pemain.values()) if (p.batuk && t - p.batuk < 2.6 && p.tampak && Math.random() < dt * 14) ctx.api.asap(p.x + 5 * p.arah, ctx.lantai(p.d) - 22, 1, 7);
    },
    belakang(b, cx, t) {
      const { VW, tanah } = ctx.layar(), x = X - cx, y = tanah + 3, h = tampil; if (x < -40 || x > VW + 40) return; const R = (a, q, w, k, c) => { b.fillStyle = c; b.fillRect(x + a, y + q, w, k); };
      if (h > 15) { b.fillStyle = `rgba(255,140,50,${0.05 + h * 0.0016})`; b.fillRect(x - 34, y - 26, 68, 34); b.fillRect(x - 24, y - 34, 48, 46); }
      R(-20, 6, 40, 2, 'rgba(20,12,26,.4)'); [[-15, 0], [13, 0]].forEach(([a]) => (R(a - 1, -4, 4, 12, S.INK), R(a, -4, 2, 11, '#8d8798'))); R(-21, -11, 42, 8, S.INK); R(-20, -10, 40, 6, '#b8442f'); R(-20, -10, 40, 1, '#e8705a'); R(-20, -5, 40, 1, '#7c2418'); R(-18, -11, 36, 2, '#2b1d1d');
      for (let i = 0; i < 17; i++) { const k = Math.sin(i * 7.3 + t * (2 + h * 0.03)) * 0.5 + 0.5, v = h / 100; b.fillStyle = v < 0.08 ? '#4a3a3a' : v * (0.6 + k * 0.6) > 0.55 ? (k > 0.6 ? '#ffe08a' : '#ff9a3c') : v * (0.6 + k * 0.6) > 0.2 ? '#e8542e' : '#7c2418'; b.fillRect(x - 17 + i * 2, y - 11, 2, 2); } if (h > 70) for (let i = 0; i < 5; i++) { const q = (t * 2.3 + i * 0.21) % 1; b.fillStyle = q < 0.5 ? '#ffe08a' : '#ff8a3c'; b.fillRect(x - 14 + i * 7, Math.round(y - 13 - q * 8), 2, 3); }
      for (let i = -19; i < 20; i += 3) R(i, -13, 1, 1, '#c9c2cf'); R(-20, -13, 40, 1, '#8d8798');
      let i = 0; for (const p of ctx.pemain.values()) if (p.bk && i < 7) { tusuk(b, x - 16 + i * 5, y - 14, p.bk); i++; }
      if (t - ayun < 0.25) { const q = Math.floor((t - ayun) * 16) % 2; b.fillStyle = S.INK; b.fillRect(x + 21, y - 17 + q * 3, 11, 9); b.fillStyle = '#d3ad6a'; b.fillRect(x + 22, y - 16 + q * 3, 9, 7); b.fillStyle = '#b98f4e'; b.fillRect(x + 22, y - 13 + q * 3, 9, 1); }
      // meteran bara: hijau = pas
      if (h > 3 || masak) { const w = 50, a = x - 25, c = y - 34; b.fillStyle = S.INK; b.fillRect(a - 2, c - 2, w + 4, 8); b.fillStyle = '#5b7a9a'; b.fillRect(a, c, 10, 4); b.fillStyle = '#3fae66'; b.fillRect(a + 10, c, 27, 4); b.fillStyle = '#d8342b'; b.fillRect(a + 37, c, 13, 4); const z = Math.round(U.clamp(h, 0, 100) / 2); b.fillStyle = S.INK; b.fillRect(a + z - 2, c - 3, 4, 10); b.fillStyle = '#ffffff'; b.fillRect(a + z - 1, c - 2, 2, 8); F.tengah(b, 'BARA', x, c - 9, '#fff1d0'); }
    },
    depan(b, cx, t) {
      for (const p of ctx.pemain.values()) if (p.batuk && t - p.batuk < 5 && p.tampak) { const y = Math.round(p.sy - 29 - p.sz), x = Math.round(p.sx); b.globalAlpha = Math.min(0.8, 5 - (t - p.batuk)); b.fillStyle = '#2b2430'; [[-6, 14, 4, 2], [2, 15, 5, 2], [-3, 18, 4, 2], [-7, 10, 2, 2], [5, 11, 3, 2]].forEach(([a, q, w, h]) => b.fillRect(x + a, y + q, w, h)); b.globalAlpha = 1; }
      if (!masak) return; const p = ctx.aku, w = 44, x = Math.round(p.sx) - 22, y = Math.round(p.sy - 46 - (p.tPapan || 0)), k = v => Math.round(v / 1.22 * w); b.fillStyle = S.INK; b.fillRect(x - 2, y - 2, w + 4, 9); b.fillStyle = '#e8c9a0'; b.fillRect(x, y, w, 5); b.fillStyle = '#3fae66'; b.fillRect(x + k(MATANG), y, k(GOSONG) - k(MATANG), 5); b.fillStyle = '#a6f0b0'; b.fillRect(x + k(0.78), y, k(0.93) - k(0.78), 5); b.fillStyle = '#3a2a2a'; b.fillRect(x + k(GOSONG), y, w - k(GOSONG), 5);
      const z = k(Math.min(1.22, masak.n)); b.fillStyle = S.INK; b.fillRect(x + z - 2, y - 4, 4, 12); b.fillStyle = '#d8342b'; b.fillRect(x + z - 1, y - 3, 2, 10); F.tengah(b, ['MENTAH', 'HAMPIR', 'MATANG', 'GOSONG'][masak.tahap], x + 22, y - 10, masak.tahap === 2 ? '#a6f0b0' : masak.tahap === 3 ? '#ff8a7a' : '#fff1d0');
    }
  });
})();
