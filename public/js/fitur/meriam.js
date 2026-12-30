/* Meriam Kembang Api Raksasa di dekat Monas. Diisi bersama oleh semua pemain di ruang; hitungannya dipegang server. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, A = NTB.audio, X = 273, PERTUNJUKAN = 23; let ctx = null, M = { n: 0, maks: 0, istirahat: 0 }, tampilan = 0, bSumbang = null, tabung = 0, kirimT = 0, jasa = 0, acara = null, goyang = 0, body = null, plus = [];
  const persen = () => M.maks ? Math.min(100, Math.floor(M.n / M.maks * 100)) : 0, dingin = () => ctx.kini() < M.istirahat;
  const badan = () => body || (body = NTB.gambar(60, 50, g => { const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    for (let i = 0; i < 26; i++) { const x = 14 + Math.round(i * 0.75), y = 32 - i; R(x, y, 19 - Math.floor(i / 9), 5, i % 9 === 0 ? '#f4b62c' : '#c02a26'); R(x, y, 4, 5, i % 9 === 0 ? '#ffe08a' : '#e8574a'); } R(33, 3, 17, 5, '#f4b62c'); R(34, 3, 15, 2, '#ffe08a'); R(36, 5, 11, 2, '#2a1420');
    R(8, 34, 34, 7, '#7a4a35'); R(8, 34, 34, 2, '#a8684a'); [[15, 40], [36, 40]].forEach(([cx, cy]) => { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j); if (d < 7.3) R(cx + i, cy + j, 1, 1, d > 5.4 ? '#4a3428' : !i || !j || Math.abs(i) === Math.abs(j) || d < 2 ? '#c9a066' : '#7a5236'); } }); R(3, 30, 7, 2, '#c9a066'); S.garisTepi(g, 60, 50); }));
  function sumbang() {
    if (dingin()) { NTB.ui.toast('Meriamnya masih panas. Tunggu sebentar, ya.'); return; } tabung++; goyang = 0.18; A.desis(7000, 0.05, 0.14); A.nada(700 + persen() * 8, 900 + persen() * 8, 0.05, 0.05); ctx.api.percik(X + 24, ctx.layar().tanah - 44, 5); plus.push({ x: X + U.rnd(-14, 22), t0: ctx.t() }); if (plus.length > 12) plus.shift();
  }
  function siapkan(seed) {
    const r = U.rng(seed), D = []; const tambah = (t, x, bentuk) => { const d = NTB.KembangApi.data(x, Math.floor(r() * 4e9)); d.tx = U.clamp(x + (r() - 0.5) * 30, 30, NTB.DUNIA - 30); d.ty = 0.12 + r() * 0.36; if (bentuk) d.bentuk = bentuk; D.push([t, d]); };
    for (let x = 80; x < NTB.DUNIA; x += 200) tambah(0.4 + x / 2400, x, '2027'); for (let t = 2.4; t < 15; t += 0.16) tambah(t, 30 + r() * (NTB.DUNIA - 60)); for (let x = 40; x < NTB.DUNIA; x += 55) tambah(12.5 + x / 1400, x, 'palem'); for (let t = 16; t < 19.5; t += 0.07) tambah(t, 30 + r() * (NTB.DUNIA - 60), r() < 0.5 ? 'willow' : undefined); for (let x = 90; x < NTB.DUNIA; x += 180) tambah(20.4, x, 'hati'); return D.sort((a, b) => a[0] - b[0]);
  }
  NTB.meriam = NTB.fitur.pasang({
    peta: 'plaza', pindah() { bSumbang.hidden = true; acara = null; tabung = jasa = 0; },
    mulai(c) { ctx = c; M = { n: 0, maks: 0, istirahat: 0 }; acara = null; jasa = tabung = tampilan = 0; bSumbang = bSumbang || NTB.fitur.tombol('bSumbang', 'Sumbang percikan', 'Z', 'merah', () => { if (Math.abs(ctx.aku.x - X) < 75) sumbang(); }); },
    berhenti() { bSumbang.hidden = true; ctx = null; },
    tuts(k) { if (k !== 'KeyZ') return false; if (Math.abs(ctx.aku.x - X) < 75) sumbang(); else NTB.ui.toast('Meriam raksasanya ada di dekat Monas. Mendekat dulu, ya.'); return true; },
    pesan(m) {
      if (m.f === 'awal' && m.meriam) M = m.meriam; if (m.f === 'meriam') M = m.m;
      if (m.f === 'ledak') {
        M = { n: 0, maks: 0, istirahat: m.istirahat }; tabung = 0; acara = { D: siapkan(m.seed), i: 0, t0: ctx.t() - Math.max(0, Math.min(2, (ctx.kini() - m.t) / 1000)) }; goyang = 1.2; A.desis(900, 1.4, 0.8); A.tangga([120, 90, 60, 40, 30], 0.14, 0.35, 'sawtooth'); A.pesta();
        NTB.ui.toast(jasa ? 'MERIAM RAKSASA MELEDAK! Kamu ikut mengisinya, dapat 3 petasan.' : 'MERIAM RAKSASA MELEDAK! Lihat ke langit!'); if (jasa) ctx.hadiah(3).catch(e => console.warn('Hadiah meriam belum tersimpan.', e)); jasa = 0;
      }
    },
    /* petasan milik sendiri juga dihitung sebagai sumbangan */
    ikut() { if (NTB.peta !== 'ronda' && !dingin()) jasa++; },
    update(dt, t) {
      goyang = Math.max(0, goyang - dt); tampilan += (persen() - tampilan) * Math.min(1, dt * 6); bSumbang.hidden = !(Math.abs(ctx.aku.x - X) < 75) || dingin(); plus = plus.filter(p => t - p.t0 < 0.8);
      if (tabung && t - kirimT > 0.9) { kirimT = t; jasa += tabung; ctx.kirim({ f: 'percik', n: Math.min(5, tabung) }); tabung = 0; }
      if (acara) {
        const { VW, tanah } = ctx.layar(), cam = ctx.cam(); while (acara.i < acara.D.length && acara.D[acara.i][0] < t - acara.t0) { const d = acara.D[acara.i++][1], j = Math.abs(d.tx - cam); if (j < VW / 2 + 60) ctx.api.luncur(d, tanah - 10, tanah, 0.22, true); }
        for (const p of ctx.pemain.values()) if (Math.random() < dt * 0.5 && !p.kend && !p.ikut && !(p.lompat && t - p.lompat < 0.5)) p.lompat = t; if (t - acara.t0 > PERTUNJUKAN) acara = null;
      }
    },
    belakang(b, cx, t) {
      const { VW, tanah } = ctx.layar(), x = X - 28 - cx + (goyang ? Math.round(Math.sin(t * 60)) : 0), y = tanah - 40; if (x < -70 || x > VW + 10) return;
      b.fillStyle = 'rgba(20,12,26,.4)'; b.fillRect(x + 6, y + 46, 40, 3); b.drawImage(badan(), x, y); if (acara || persen() > 70) { b.fillStyle = Math.floor(t * 12) % 2 ? '#ffe08a' : '#ff8a3c'; b.fillRect(x + 4, y + 27, 2, 3); b.fillRect(x + 3, y + 28, 4, 1); }
      const p = Math.round(tampilan), w = 46, bx = x + 4, by = y - 13; b.fillStyle = S.INK; b.fillRect(bx - 2, by - 2, w + 4, 9); b.fillStyle = '#4a2a3a'; b.fillRect(bx, by, w, 5); b.fillStyle = dingin() ? '#7f9bb0' : p > 70 ? '#ff6a4d' : '#f4b62c'; b.fillRect(bx, by, Math.round(w * (dingin() ? U.clamp((M.istirahat - ctx.kini()) / 40000, 0, 1) : p / 100)), 5); F.tengah(b, dingin() ? 'PANAS' : p + '%', bx + w / 2, by, '#ffffff');
      for (const q of plus) F.tulis(b, '+1', Math.round(q.x - cx), Math.round(y - 4 - (t - q.t0) * 24), '#ffe08a');
    },
    papan(b, k) { const y = k.y + k.h + 5, p = Math.round(tampilan); b.fillStyle = 'rgba(24,15,30,.7)'; b.fillRect(k.x, y, k.w, 7); b.fillStyle = dingin() ? '#7f9bb0' : '#c0502c'; b.fillRect(k.x + 1, y + 1, Math.round((k.w - 2) * (dingin() ? 1 : p / 100)), 5); F.tengah(b, dingin() ? 'MERIAM MASIH PANAS' : 'MERIAM RAKSASA ' + p + '%', k.x + k.w / 2, y + 1, '#fff1d0'); },
    klik(x, y, uji) { const q = X - cxx(), { tanah } = ctx.layar(); if (Math.abs(x - q) > 30 || y < tanah - 58 || y > tanah + 12) return false; if (!uji) { if (Math.abs(ctx.aku.x - X) < 75) sumbang(); else NTB.ui.toast('Dekati meriamnya dulu untuk menyumbang percikan.'); } return true; }
  });
  const cxx = () => { const { VW } = ctx.layar(); return Math.round(ctx.cam() - VW / 2); };
})();
