/* Mini game 3: Kejar Bintang.
   Terbang bebas di atas petasan raksasa. Tiga nyawa, 30 detik. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 256, H = 160, DURASI = 30, POIN = 3;
  const awanSp = () => { const c = U.canvas(28, 24), g = c.getContext('2d', { willReadFrequently: true }), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; R(3, 6, 22, 7, '#8b87a8'); R(7, 3, 9, 5, '#8b87a8'); R(15, 4, 7, 5, '#8b87a8'); R(8, 3, 6, 2, '#b9b5d0'); R(4, 6, 5, 2, '#b9b5d0'); R(3, 11, 22, 2, '#5f5b7c'); R(12, 13, 4, 3, '#ffe08a'); R(10, 16, 5, 2, '#ffe08a'); R(11, 18, 3, 3, '#f4b62c'); R(8, 8, 2, 2, S.INK); R(16, 8, 2, 2, S.INK); R(11, 10, 4, 1, S.INK); S.garisTepi(g, 28, 24); return c; };
  function buat({ look, selesai }) {
    const kecil = S.bintang('#ffd34d'), besar = S.bintang('#ff9fc4'), awan = awanSp(), L = new NTB.Latar(W, H + 70, NTB.fase).lapisan(NTB.fase || 'malam'); let x = 60, y = 80, t = -3, tik = 3, skor = 0, nyawa = 3, kebal = 0, m1 = 0.2, m2 = 1.4, m3 = 7, tamat = false; const benda = [], efek = [];
    const roket = (() => { const c = U.canvas(48, 16), g = c.getContext('2d', { willReadFrequently: true }), R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(a, b, w, h); }; R(6, 3, 30, 10, '#d8342b'); R(6, 3, 30, 2, '#ff7a5c'); R(6, 11, 30, 2, '#8f1c22'); R(10, 3, 4, 10, '#f4b62c'); R(28, 3, 4, 10, '#f4b62c'); R(36, 4, 4, 8, '#fff1d0'); R(40, 5, 3, 6, '#fff1d0'); R(43, 7, 2, 2, '#fff1d0'); R(3, 1, 4, 4, '#2f7fb8'); R(3, 11, 4, 4, '#2f7fb8'); S.garisTepi(g, 48, 16); return c; })();
    return {
      W, H, pos: () => [x, y],
      update(dt, k) {
        if (tamat) return; t += dt; if (t < 0 && Math.ceil(-t) < tik) { tik = Math.ceil(-t); NTB.audio.tik(); }
        let vx = (k.kanan ? 1 : 0) - (k.kiri ? 1 : 0), vy = (k.bawah ? 1 : 0) - (k.atas ? 1 : 0);
        if (!vx && !vy && k.mx != null) { const a = k.mx - x, b = k.my - y, d = Math.hypot(a, b); if (d > 3) { vx = a / d; vy = b / d; } } else if (vx && vy) { vx *= 0.71; vy *= 0.71; }
        x = U.clamp(x + vx * 125 * dt, 22, W - 24); y = U.clamp(y + vy * 125 * dt, 34, H - 12); kebal = Math.max(0, kebal - dt);
        for (const e of efek) e.u -= dt; while (efek.length && efek[0].u <= 0) efek.shift(); if (t < 0) return;
        const cepat = 1 + t / DURASI * 0.7;
        if ((m1 -= dt) <= 0) { const q = Math.random(), yy = U.rnd(30, H - 18); if (q < 0.3) for (let i = 0; i < 3; i++) benda.push({ j: 'b', x: W + 12 + i * 17, y: yy + Math.sin(i) * 6, v: 78 }); else benda.push({ j: q > 0.86 ? 'B' : 'b', x: W + 12, y: yy, v: q > 0.86 ? 108 : 78 }); m1 = U.rnd(0.55, 0.95) / cepat; }
        if ((m2 -= dt) <= 0) { benda.push({ j: 'a', x: W + 16, y: U.rnd(28, H - 20), v: U.rnd(70, 105), o: Math.random() * 6 }); m2 = U.rnd(1, 1.6) / cepat; }
        if ((m3 -= dt) <= 0) { benda.push({ j: 'r', x: W + 14, y: U.clamp(y + U.rnd(-12, 12), 30, H - 16), v: 210, siap: 0.8 }); m3 = U.rnd(3.5, 5); }
        for (let i = benda.length - 1; i >= 0; i--) {
          const b = benda[i]; if (b.siap > 0) { b.siap -= dt; continue; } b.x -= b.v * cepat * dt; if (b.j === 'a') b.y += Math.sin(t * 2.5 + b.o) * 14 * dt;
          const jahat = b.j === 'a' || b.j === 'r', dx = Math.abs(b.x - x), dy = b.y - y;
          if (dx < (jahat ? 20 : 24) && dy > (jahat ? -20 : -27) && dy < (jahat ? 9 : 12)) {
            if (jahat) { if (kebal > 0) continue; nyawa--; kebal = 1.5; NTB.audio.kena(); efek.push({ x, y: y - 24, s: 'ADUH!', c: '#ff8a7a', u: 0.8 }); benda.splice(i, 1); }
            else { const n = b.j === 'B' ? 3 : 1; skor += n; NTB.audio.dapat(n > 1); efek.push({ x: b.x, y: b.y - 6, s: String(n), c: '#ffe08a', u: 0.6 }); benda.splice(i, 1); }
          } else if (b.x < -20) benda.splice(i, 1);
        }
        if (t >= DURASI || nyawa < 1) { tamat = true; const hadiah = NTB.minigame.hadiah(skor, POIN); if (hadiah) NTB.audio.menang(); selesai({ skor, hadiah }); }
      },
      gambar(g) {
        g.drawImage(L.langit, 0, 0, W, 154, 0, 0, W, H); const w = L.kota.width, s = Math.round((t + 3) * 16) % w; g.drawImage(L.kota, -s, 12); g.drawImage(L.kota, w - s, 12); g.fillStyle = 'rgba(9,17,39,.34)'; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 12; i++) g.fillRect(W - Math.round((t + 3) * (90 + i * 13) + i * 47) % (W + 20), 24 + i * 11, 6 + i % 4 * 3, 1);
        for (const b of benda) {
          if (b.j === 'r') { if (b.siap > 0) { if (b.siap * 10 % 2 < 1) { g.fillStyle = '#d8342b'; g.fillRect(W - 15, b.y - 8, 12, 16); F.tulis(g, '!', W - 11, b.y - 5, '#fff1d0', 2); } } else { const a = Math.round(b.x), q = Math.round(b.y); g.fillStyle = S.INK; g.fillRect(a - 9, q - 4, 18, 8); g.fillStyle = '#e87b2f'; g.fillRect(a - 5, q - 3, 13, 6); g.fillStyle = '#fff1d0'; g.fillRect(a - 8, q - 3, 3, 6); for (let i = 0; i < 6; i++) { g.fillStyle = i < 2 ? '#fff1d0' : '#f4b62c'; g.fillRect(a + 9 + i * 3, q - 2 + (Math.random() * 4 | 0), 2, 2); } } }
          else { const p = b.j === 'a' ? awan : b.j === 'B' ? besar : kecil, z = b.j === 'B' ? 2 : 1; g.imageSmoothingEnabled = false; g.drawImage(p, Math.round(b.x - p.width * z / 2), Math.round(b.y - p.height * z / 2 + (b.j === 'a' ? 0 : Math.sin(t * 6 + b.x * 0.05))), p.width * z, p.height * z); }
        }
        const px = Math.round(x), py = Math.round(y + Math.sin(t * 5)); if (!(kebal > 0 && kebal * 12 % 2 < 1)) {
          for (let i = 0; i < 11; i++) { g.fillStyle = i < 3 ? '#fff1d0' : i < 7 ? '#f4b62c' : '#e87b2f'; g.fillRect(px - 24 - i * 2, py - 2 + Math.round((Math.random() - 0.5) * (2 + i * 0.7)), 3, 3); }
          g.drawImage(S.karakter(look, 0, 0), px - 14, py - 27); g.drawImage(roket, px - 24, py - 7);
        }
        for (const e of efek) F.tengah(g, e.s, Math.round(e.x), Math.round(e.y - (0.7 - e.u) * 16), e.c, 2);
        g.fillStyle = 'rgba(27,18,32,.8)'; g.fillRect(4, 4, 62, 16); g.fillRect(W - 66, 4, 62, 16); g.fillRect(W / 2 - 24, 4, 48, 16); F.tulis(g, 'SKOR', 8, 10, '#d99a8a'); F.tulis(g, String(skor), 30, 7, '#ffe08a', 2);
        const sisa = Math.ceil(U.clamp(DURASI - t, 0, DURASI)); F.tulis(g, 'WAKTU', W - 62, 10, '#d99a8a'); F.tulis(g, String(sisa), W - 32, 7, sisa <= 5 ? '#ff6a4d' : '#fff1d0', 2);
        for (let i = 0; i < 3; i++) { g.globalAlpha = i < nyawa ? 1 : 0.22; g.drawImage(S.ikon('cinta'), W / 2 - 18 + i * 13, 8); } g.globalAlpha = 1;
        if (t < 0) F.angka(g, String(Math.ceil(-t)), W / 2 - 15, 44, 6, '#ffe08a');
      }
    };
  }
  NTB.minigame.pasang({
    id: 'kejar', buat, poin: POIN, nilai: ['Bintang kuning +1', 'Bintang pink +3', 'Kena rintangan: nyawa -1'], kontrol: 'Terbang: [WASD], panah, atau mouse', kontrolHP: 'Geser jari di mana saja untuk terbang',
    kartu(g, look) { const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; g.drawImage(S.karakter(look, 0, 0), 12, -5); R(10, 20, 30, 9, S.INK); R(11, 21, 26, 7, '#d8342b'); R(15, 21, 3, 7, '#f4b62c'); R(31, 21, 3, 7, '#f4b62c'); R(37, 22, 4, 5, '#fff1d0'); R(3, 22, 7, 4, '#f4b62c'); R(5, 23, 5, 2, '#fff1d0'); g.drawImage(S.bintang('#ffd34d'), 48, 4); g.drawImage(S.bintang('#ff9fc4'), 45, 17); }
  });
})();
