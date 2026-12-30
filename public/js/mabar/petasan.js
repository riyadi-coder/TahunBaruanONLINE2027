/* Mabar 2: Adu Nyalain Petasan. Sembilan tempat, target muncul bergantian. Yang pertama menyalakan mendapat poinnya.
   Kepemilikan target dicatat di rebut/{nomor} yang hanya bisa ditulis sekali, jadi tidak bisa direbut dua orang. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 300, H = 168, DURASI = 30, HURUF = 'QWEASDZXC';
  const rencana = {};
  function target(seed) {
    if (rencana[seed]) return rencana[seed]; const r = U.rng(seed), a = [], isi = Array(9).fill(-1); let t = 0.6;
    while (t < DURASI - 1.6) { const kosong = [...isi.keys()].filter(i => isi[i] < t), c = kosong[Math.floor(r() * kosong.length)], umur = 2 - t / DURASI * 0.6, emas = a.length % 7 === 6; a.push({ t, c, umur, emas, poin: emas ? 3 : 1, w: Math.floor(r() * 5) }); isi[c] = t + umur + 0.5; t += 0.95 - t / DURASI * 0.4 + r() * 0.2; } return (rencana[seed] = a);
  }
  const X = i => 92 + (i % 3) * 58, Y = i => 58 + Math.floor(i / 3) * 40;
  const hitung = (uid, rebut, seed) => target(seed).reduce((n, q, i) => n + (rebut[i] === uid ? q.poin : 0), 0);
  function buat({ kursi, saya, seed, klaim, rebut }) {
    const T = target(seed), pilih = {}, api = new NTB.KembangApi(), meledak = {}; let kunci = 0, salah = -1;
    return {
      W, H, sel: (x, y) => { for (let i = 0; i < 9; i++) if (Math.abs(x - X(i)) < 24 && Math.abs(y - Y(i)) < 19) return i; return null; },
      update(dt, t, k) {
        kunci = Math.max(0, kunci - dt); const R = rebut(); T.forEach((q, i) => { if (R[i] && !meledak[i]) { meledak[i] = t; const n = kursi.findIndex(p => p.uid === R[i]), w = NTB.warnaKursi[(kursi[n] || { n: 0 }).n]; api.lapis(X(q.c), Y(q.c) - 4, Array.from({ length: 34 }, (_, j) => [Math.cos(j / 34 * 6.283) * (j % 2 ? 1 : 0.6), Math.sin(j / 34 * 6.283) * (j % 2 ? 1 : 0.6)]), q.emas ? 30 : 22, { umur: 0.9, g: 14, k: 5, w: ['#ffffff', w, w, '#4a2a3a'], s: 2, ekor: 2, kilau: 0.5 }, Math.random, api.depan); NTB.audio.desis(3000, 0.25, n === saya ? 0.4 : 0.15); if (n === saya) NTB.audio.dapat(q.emas); } });
        api.t += dt; api.depan = api.depan.filter(p => api.t - p.t0 < p.umur);
        if (t < 0 || k.sel == null || kunci) return; const i = T.findIndex((q, j) => q.c === k.sel && t >= q.t && t < q.t + q.umur && !R[j] && !pilih[j]);
        if (i < 0) { kunci = 0.45; salah = k.sel; NTB.audio.kena(); } else { pilih[i] = true; klaim(i); }
      },
      gambar(g, t, n) {
        g.fillStyle = '#1b2440'; g.fillRect(0, 0, W, H); g.fillStyle = '#5b525b'; g.fillRect(56, 32, 188, 132); for (let i = 0; i < 9; i++) { g.fillStyle = kunci && salah === i ? '#8a3a3a' : '#766a72'; g.fillRect(X(i) - 26, Y(i) - 18, 52, 36); g.fillStyle = '#8d8088'; g.fillRect(X(i) - 26, Y(i) - 18, 52, 1); F.tulis(g, HURUF[i], X(i) - 23, Y(i) + 11, '#d8ccd2'); }
        const R = rebut(); T.forEach((q, i) => { if (t < q.t || t > q.t + q.umur || R[i]) return; const s = 1 - (t - q.t) / q.umur, x = X(q.c), y = Y(q.c), m = pilih[i]; g.save(); g.translate(x - 5, y - 16); g.scale(3, 3); S.petasan(g, 0, 0, q.emas); g.restore(); g.fillStyle = '#2a1420'; g.fillRect(x - 16, y + 13, 32, 4); g.fillStyle = m ? '#ffffff' : s < 0.3 ? '#ff6a4d' : '#f4b62c'; g.fillRect(x - 15, y + 14, Math.round(30 * s), 2); if (q.emas) F.tulis(g, '3', x + 12, y - 12, '#ffe08a', 2); if (m) { g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 20, 4, 4); } });
        api.partikel(g, api.depan, 0, W);
        kursi.forEach((q, i) => { const x = i === 1 ? 250 : 2, y = i === 2 ? 98 : 34; g.fillStyle = 'rgba(42,20,32,.85)'; g.fillRect(x, y, 48, 58); g.fillStyle = NTB.warnaKursi[q.n]; g.fillRect(x, y, 48, 3); g.drawImage(S.karakter(S.rapikan(q.look), 0, 1), 0, 0, 26, 30, x + 2, y + 5, 26, 30); F.tulis(g, String(n[i]), x + 29, y + 16, '#ffe08a', 2); F.tulis(g, i === saya ? 'KAMU' : q.bot ? 'BOT' : 'LAWAN', x + 5, y + 46, '#fff1d0'); });
        g.fillStyle = '#2a1420'; g.fillRect(0, 0, W, 24); F.tengah(g, t < 0 ? 'SIAP...' : 'NYALAKAN!', W / 2, 8, '#fff1d0', 2); const s = Math.ceil(U.clamp(DURASI - t, 0, DURASI)); F.tulis(g, String(s), W - 26, 7, s < 6 ? '#ff6a4d' : '#ffe08a', 2); if (t < 0) F.angka(g, String(Math.min(3, Math.ceil(-t))), W / 2 - 18, 74, 7, '#ffe08a');
      }
    };
  }
  NTB.mabar.pasangGame({ id: 'petasan', judul: 'Adu Nyalain Petasan', ket: 'Rebutan menyalakan petasan paling banyak dalam 30 detik. Yang emas bernilai 3.', kontrolHP: 'Ketuk petasannya secepat mungkin', kontrol: 'Klik petasannya, atau tekan huruf kotaknya: [Q] [W] [E] [A] [S] [D] [Z] [X] [C]', DURASI, hadiah: [10, 6, 4], buat, hitung, tulis: v => v + ' poin',
    bot(b, t, dt, { seed, rebut, klaim }) { b.r = b.r || {}; target(seed).forEach((q, i) => { if (t < q.t || t > q.t + q.umur || rebut[i]) return; if (b.r[i] === undefined) b.r[i] = Math.random() < 0.62 ? q.t + U.rnd(0.6, 1.5) : Infinity; if (t >= b.r[i]) { b.r[i] = Infinity; klaim(i); } }); },
    kartu(g, l) { g.drawImage(S.karakter(l, 0, 1), 4, 3); [[36, 6], [52, 14], [66, 4]].forEach(([x, y], i) => { g.save(); g.translate(x, y); g.scale(2, 2); S.petasan(g, 0, 0, i === 1); g.restore(); }); [[34, 2], [68, 28], [48, 6]].forEach(([x, y]) => { g.fillStyle = '#fff'; g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y - 1, 1, 3); }); } });
})();
