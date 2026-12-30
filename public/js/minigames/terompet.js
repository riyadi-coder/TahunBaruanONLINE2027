/* Mini game 2: Tiup Terompet (ritme).
   Not berjalan dari kanan. Tekan Spasi saat not tepat di lingkaran. */
(function () {
  const U = NTB.util, S = NTB.sprites, F = NTB.font, W = 256, H = 160, GARIS = 62, LAJU = 92, KETUK = 0.275, POIN = 7;
  // tiap huruf x = satu not, tiap titik = jeda
  const LAGU = ['x...x...', 'x.x.x...', 'x.x.x.x.', 'x..xx...', 'x.x.xxx.', 'x..xx.x.', 'xxx.x...', 'x.x.x.x.', 'x..xx.x.', 'xxx.xxx.', 'x.xxx.x.', 'x.......'].join('');
  const NADA = [523, 659, 784, 659, 587, 784, 880, 784, 659, 523, 587, 659, 784, 880, 1047, 880];
  function buat({ look, selesai }) {
    const not = []; [...LAGU].forEach((k, i) => { if (k === 'x') not.push({ t: 1 + i * KETUK, f: NADA[not.length % NADA.length], c: not.length % 4 }); });
    const akhir = not[not.length - 1].t + 1.1; let t = -3, tik = 3, skor = 0, kombo = 0, tiup = 0, tamat = false, teks = null; const uap = [];
    const L = new NTB.Latar(W, H + 26, NTB.fase).lapisan(NTB.fase || 'malam'), WN = ['#ff7a5c', '#ffe08a', '#8be0a0', '#9fdcf5'];
    const bilang = (s, c) => { teks = { s, c, u: 0.55 }; };
    return {
      W, H,
      update(dt, k) {
        if (tamat) return; t += dt; tiup = Math.max(0, tiup - dt); if (teks && (teks.u -= dt) <= 0) teks = null;
        for (const u of uap) { u.u -= dt; u.x += 38 * dt; u.y -= 26 * dt; } while (uap.length && uap[0].u <= 0) uap.shift();
        if (t < 0 && Math.ceil(-t) < tik) { tik = Math.ceil(-t); NTB.audio.tik(); }
        if (k.tekan) {
          k.tekan = false;
          if (t > 0) {
            tiup = 0.2; let b = null; for (const n of not) if (!n.kena && !n.lewat && Math.abs(n.t - t) < 0.15 && (!b || Math.abs(n.t - t) < Math.abs(b.t - t))) b = n;
            if (b) { const pas = Math.abs(b.t - t) < 0.075; b.kena = true; skor += pas ? 2 : 1; kombo++; NTB.audio.terompet(b.f); bilang(pas ? 'PAS!' : 'LUMAYAN', pas ? '#ffe08a' : '#9fdcf5'); uap.push({ x: 84, y: 40, u: 0.9, c: WN[b.c] }); }
            else { kombo = 0; skor = Math.max(0, skor - 1); NTB.audio.kena(); bilang('MELESET', '#ff8a7a'); }
          }
        }
        for (const n of not) if (!n.kena && !n.lewat && t - n.t > 0.15) { n.lewat = true; kombo = 0; bilang('LEWAT', '#c9b8c4'); }
        if (t > akhir) { tamat = true; const hadiah = NTB.minigame.hadiah(skor, POIN); if (hadiah) NTB.audio.menang(); selesai({ skor, hadiah }); }
      },
      gambar(g) {
        g.imageSmoothingEnabled = false; g.drawImage(L.langit, 0, -10); g.drawImage(L.kota, -20, -26); g.drawImage(L.tengah, -40, -26); g.drawImage(L.plaza, -420, -26); g.fillStyle = 'rgba(9,17,39,.3)'; g.fillRect(0, 0, W, H);
        // panggung dan pemain, digambar dua kali lebih besar
        g.fillStyle = '#2a1420'; g.fillRect(14, 104, 116, 9); g.fillStyle = '#c02a26'; g.fillRect(16, 105, 112, 6); g.fillStyle = '#f4b62c'; for (let i = 18; i < 126; i += 8) g.fillRect(i, 107, 3, 2);
        const n = tiup > 0 ? 1 : 0, px = 18, py = 105 - 58 - n; g.drawImage(S.karakter(look, 0, 4), px, py, S.W * 2, S.H * 2);
        const T = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(px + x, py + y, w, h); };   // terompet kertas
        T(30, 34, 6, 6, '#2a1420'); T(32, 35, 22 + n * 2, 6, '#2a1420'); for (let i = 0; i < 5; i++) T(33 + i * 4, 36 - (i >> 1), 4, 4 + (i >> 1) * 2, i % 2 ? '#fff1d0' : '#d8342b'); T(53 + n * 2, 30, 7, 16, '#2a1420'); T(54 + n * 2, 31, 5, 14, '#f4b62c'); T(54 + n * 2, 31, 2, 14, '#ffe08a');
        for (const u of uap) { g.fillStyle = u.c; const x = Math.round(u.x), y = Math.round(u.y); g.fillRect(x, y, 4, 3); g.fillRect(x + 3, y - 6, 1, 7); g.fillRect(x + 4, y - 6, 2, 2); }
        // jalur not
        g.fillStyle = '#2a1420'; g.fillRect(0, 118, W, 32); g.fillStyle = '#1b2440'; g.fillRect(0, 120, W, 28); g.fillStyle = '#2c3a60'; for (let i = 0; i < 4; i++) g.fillRect(0, 124 + i * 6, W, 1);
        const cincin = (x, r, c) => { g.fillStyle = c; for (let a = 0; a < 40; a++) g.fillRect(Math.round(x + Math.cos(a / 40 * 6.283) * r), Math.round(134 + Math.sin(a / 40 * 6.283) * r), 2, 2); };
        cincin(GARIS - 1, 10, tiup > 0 ? '#ffe08a' : '#fff1d0'); cincin(GARIS - 1, 12, '#8a6a4a');
        for (const q of not) { if (q.kena) continue; const x = Math.round(GARIS + (q.t - t) * LAJU); if (x < -10 || x > W + 10) continue; g.fillStyle = '#2a1420'; g.fillRect(x - 6, 128, 12, 12); g.fillStyle = q.lewat ? '#5a5468' : WN[q.c]; g.fillRect(x - 5, 129, 10, 10); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 4, 130, 4, 2); }
        if (teks || kombo > 2) { g.fillStyle = 'rgba(27,18,32,.72)'; g.fillRect(116, 50, 120, 50); }
        if (teks) F.tengah(g, teks.s, 176, 62 - Math.round((0.55 - teks.u) * 12), teks.c, 3); if (kombo > 2) F.tengah(g, 'KOMBO ' + kombo, 176, 86, '#fff1d0', 2);
        g.fillStyle = 'rgba(27,18,32,.8)'; g.fillRect(4, 4, 62, 16); F.tulis(g, 'SKOR', 8, 10, '#d99a8a'); F.tulis(g, String(skor), 30, 7, '#ffe08a', 2);
        g.fillStyle = '#2a1420'; g.fillRect(W - 90, 7, 84, 8); g.fillStyle = '#f4b62c'; g.fillRect(W - 88, 9, Math.round(80 * U.clamp(t / akhir, 0, 1)), 4);
        if (t < 0) F.angka(g, String(Math.ceil(-t)), 162, 44, 6, '#ffe08a');
      }
    };
  }
  NTB.minigame.pasang({
    id: 'terompet', buat, poin: POIN, nilai: ['Pas +2', 'Lumayan +1', 'Meleset -1'], sunyi: true /* musik latar diredam, game ini punya nada sendiri */, kontrol: 'Tiup: [Spasi] atau klik', kontrolHP: 'Ketuk layar saat not masuk lingkaran',
    kartu(g, look) { g.drawImage(S.karakter(look, 0, 4), 10, -1); const T = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; T(26, 16, 12, 4, S.INK); T(26, 17, 11, 2, '#d8342b'); T(37, 13, 4, 10, S.INK); T(38, 14, 2, 8, '#f4b62c'); [[46, 12, '#9fdcf5'], [54, 7, '#ffe08a']].forEach(([x, y, c]) => { T(x, y + 6, 4, 3, c); T(x + 3, y, 1, 7, c); T(x + 4, y, 2, 2, c); }); }
  });
})();
