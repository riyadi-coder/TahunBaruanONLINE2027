/* Mini game 1: Tangkap Petasan.
   Kontrak: buat({look, selesai}) mengembalikan {W, H, update(dt, tombol), gambar(g)}.
   Panggil selesai({skor, hadiah}) satu kali saat permainan berakhir. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 256, H = 160, DURASI = 30, POIN = 3;
  function buat({ look, selesai }) {
    let x = W / 2, arah = 1, jalan = 0, t = -3, muncul = 0, skor = 0, pusing = 0, tamat = false, tik = 3; const benda = [], efek = [];
    const bg = U.canvas(W, H), b = bg.getContext('2d'), L = new NTB.Latar(W, H + 38, NTB.fase).lapisan(NTB.fase || 'malam');
    b.drawImage(L.langit, 0, 0); b.drawImage(L.kota, -20, 0); b.drawImage(L.tengah, -130, 0); b.drawImage(L.plaza, -240, 0); b.fillStyle = 'rgba(9,17,39,.35)'; b.fillRect(0, 0, W, H);
    b.fillStyle = '#5b525b'; b.fillRect(0, H - 16, W, 16); b.fillStyle = '#c7bba9'; b.fillRect(0, H - 16, W, 2); for (let i = 0; i < W; i += 18) { b.fillStyle = '#453d49'; b.fillRect(i, H - 14, 1, 14); }
    const emberSp = (() => { const c = U.canvas(16, 16), g = c.getContext('2d'); const R = (a, q, w, h, k) => { g.fillStyle = k; g.fillRect(a, q, w, h); }; R(3, 4, 10, 2, '#8fd3f0'); R(3, 6, 10, 3, '#2f7fb8'); R(4, 9, 8, 4, '#2f7fb8'); R(5, 6, 1, 6, '#6fb2dd'); R(4, 1, 8, 1, '#c3cbd6'); R(3, 2, 1, 2, '#c3cbd6'); R(12, 2, 1, 2, '#c3cbd6'); S.garisTepi(g, 16, 16); return c; })();
    const ptSp = e => { const c = U.canvas(9, 13), g = c.getContext('2d', { willReadFrequently: true }); S.petasan(g, 3, 2, e); S.garisTepi(g, 9, 13); return c; }, biasa = ptSp(false), emas = ptSp(true);
    const SP = { ember: emberSp, biasa, emas };
    return {
      W, H,
      update(dt, k) {
        if (tamat) return;
        t += dt;
        if (t < 0) { if (Math.ceil(-t) < tik) { tik = Math.ceil(-t); NTB.audio.tik(); } }
        pusing = Math.max(0, pusing - dt);
        let v = (k.kanan ? 1 : 0) - (k.kiri ? 1 : 0);
        if (!v && k.mx != null && Math.abs(k.mx - x) > 3) v = Math.sign(k.mx - x);
        if (pusing > 0) v = 0;
        if (v) { arah = v; jalan += dt; } else jalan = 0;
        x = U.clamp(x + v * 150 * dt, 14, W - 14);
        for (const e of efek) e.u -= dt; while (efek.length && efek[0].u <= 0) efek.shift();
        if (t < 0) return;
        const maju = t / DURASI; muncul -= dt;
        if (muncul <= 0 && t < DURASI - 1.2) { const q = Math.random(); benda.push({ x: U.rnd(12, W - 12), y: -14, v: U.rnd(58, 80) + maju * 55, j: q < 0.27 + maju * 0.1 ? 'ember' : q > 0.92 ? 'emas' : 'biasa', o: Math.random() * 6 }); muncul = U.rnd(0.42, 0.62) - maju * 0.17; }
        for (let i = benda.length - 1; i >= 0; i--) {
          const a = benda[i], lama = a.y; a.y += a.v * dt;
          if (a.y >= H - 48 && lama < H - 36 && Math.abs(a.x - x) < 15) {
            benda.splice(i, 1); const n = a.j === 'ember' ? -3 : a.j === 'emas' ? 3 : 1; skor = Math.max(0, skor + n);
            efek.push({ x: a.x, y: H - 56, u: 0.7, s: (n > 0 ? '+' : '') + n, c: n < 0 ? '#9fdcf5' : n > 1 ? '#ffe08a' : '#fff1d0' });
            if (n < 0) { pusing = 0.7; NTB.audio.kena(); } else NTB.audio.dapat(n > 1);
          } else if (a.y > H - 14) benda.splice(i, 1);
        }
        if (t >= DURASI) { tamat = true; const hadiah = NTB.minigame.hadiah(skor, POIN); if (hadiah) NTB.audio.menang(); selesai({ skor, hadiah }); }
      },
      gambar(g) {
        g.drawImage(bg, 0, 0);
        for (const a of benda) { const s = SP[a.j]; g.drawImage(s, Math.round(a.x - s.width / 2 + Math.sin(t * 5 + a.o)), Math.round(a.y)); }
        const sp = S.karakter(look, jalan ? 1 + Math.floor(jalan * 9) % 2 : 0, 3), px = Math.round(x + (pusing > 0 ? Math.sin(t * 60) : 0)), py = H - 4 - 29;
        g.save(); g.translate(px, py); if (arah < 0) g.scale(-1, 1); g.drawImage(sp, -13, 0); g.restore();
        const T = (a, q, w, h, c) => { g.fillStyle = c; g.fillRect(px + a, py + q, w, h); };   // tampah
        T(-15, 1, 30, 7, S.INK); T(-13, 8, 26, 3, S.INK); T(-14, 2, 28, 2, '#f0cf8a'); T(-14, 4, 28, 3, '#d3a55a'); T(-12, 7, 24, 2, '#a87a3a'); for (let i = -12; i < 13; i += 4) T(i, 4, 2, 2, '#b98a45');
        if (pusing > 0) { g.fillStyle = '#8fd3f0'; for (let i = 0; i < 6; i++) g.fillRect(px - 12 + i * 5, py + 12 + ((t * 40 + i * 5) % 14 | 0), 1, 3); }
        for (const e of efek) { g.fillStyle = S.INK; const m = e.s.slice(1), ex = Math.round(e.x), ey = Math.round(e.y - (0.7 - e.u) * 20); if (e.s[0] === '+') { g.fillStyle = e.c; g.fillRect(ex - 8, ey + 4, 6, 2); g.fillRect(ex - 6, ey + 2, 2, 6); } else { g.fillStyle = e.c; g.fillRect(ex - 8, ey + 4, 6, 2); } F.tulis(g, m, ex, ey, e.c, 2); }
        const sisa = Math.ceil(U.clamp(DURASI - t, 0, DURASI)); g.fillStyle = 'rgba(27,18,32,.8)'; g.fillRect(4, 4, 62, 16); g.fillRect(W - 66, 4, 62, 16);
        F.tulis(g, 'SKOR', 8, 10, '#d99a8a'); F.tulis(g, String(skor), 30, 7, '#ffe08a', 2); F.tulis(g, 'WAKTU', W - 62, 10, '#d99a8a'); F.tulis(g, String(sisa), W - 32, 7, sisa <= 5 ? '#ff6a4d' : '#fff1d0', 2);
        if (t < 0) F.angka(g, String(Math.ceil(-t)), W / 2 - 15, 44, 6, '#ffe08a');
        else if (t < 0.7) F.tengah(g, 'MULAI!', W / 2, 54, '#ffe08a', 5);
      }
    };
  }
  NTB.minigame.pasang({
    id: 'tangkap', buat, poin: POIN, nilai: ['Petasan merah +1', 'Petasan emas +3', 'Ember air -3'], kontrol: 'Gerak: [A] [D], panah, atau mouse', kontrolHP: 'Geser jari ke kiri dan kanan',
    kartu(g, look) { g.drawImage(S.karakter(look, 0, 1), 19, -1); [[6, 4], [50, 12], [12, 18]].forEach(([x, y]) => S.petasan(g, x, y, x > 40)); }
  });
})();
