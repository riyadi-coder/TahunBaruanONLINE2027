/* Map Pos Ronda untuk room privat: kampung malam hari dengan langit dan siluet kota yang sama seperti plaza. Lebar dunia 560. */
(function () {
  const U = NTB.util, F = NTB.font, LEBAR = 560, POS = { x: 200, w: 160 }, TIANG = [16, 196, 364, 545];
  class LatarRonda extends NTB.Latar {
    lapis(p) { const c = U.canvas(Math.ceil(this.w + Math.max(0, LEBAR - this.w) * p) + 2, this.h); return [c, c.getContext('2d'), c.width]; }
    /* rumah kampung, kebun pisang, dan pohon kelapa; bagian dekat Monas dibiarkan terbuka */
    buatTengah() {
      const [c, g, W] = this.lapis(0.5), r = U.rng(23), y0 = this.tanah + 2, J = h => this.J(h, 0.12), nyala = this.f.lampu, buka = W * 0.3;
      for (let x = 0; x < W; x += 3) { const h = 7 + Math.round(Math.sin(x * 0.05) * 3 + r() * 3); g.fillStyle = J(r() < 0.5 ? '#3c7543' : '#4b8a4c'); g.fillRect(x, y0 - h, 4, h); }
      for (let x = -8; x < W; x += 58 + Math.floor(r() * 16)) {
        const w = 46 + Math.floor(r() * 12), h = 17, y = y0 - h, k = r(); if (x + w > buka - 40 && x < buka + 34) continue;
        g.fillStyle = J(['#e8d5b0', '#a9cfc4', '#d9b0a0'][Math.floor(k * 3)]); g.fillRect(x + 3, y, w - 6, h); for (let i = 0; i < 13; i++) { g.fillStyle = J(i % 3 ? '#b0583a' : '#8f4330'); g.fillRect(x + i, y - i, w - i * 2, 1); }
        for (const a of [8, w - 17]) { g.fillStyle = nyala ? '#ffc862' : J('#5f8296'); g.fillRect(x + a, y + 4, 8, 6); g.fillStyle = J('#7a4d2c'); g.fillRect(x + a + 4, y + 4, 1, 6); } g.fillStyle = J('#6b3f26'); g.fillRect(x + (w >> 1) - 3, y + 5, 7, h - 5);
      }
      const pisang = x => { g.fillStyle = J('#7f9a4a'); g.fillRect(x, y0 - 18, 3, 18); [[-1, -7], [1, -7], [-1, -2], [1, -2], [0, -11]].forEach(([s, b], i) => { g.fillStyle = J(i % 2 ? '#6fae52' : '#4f8f43'); for (let q = 0; q < 12; q++) g.fillRect(x + 1 + s * q, y0 - 17 + b + Math.round(q * q * 0.06), 2, 4); }); };
      [0.08, 0.5, 0.72, 0.95].forEach(p => pisang(Math.round(W * p))); this.kelapa(g, Math.round(W * 0.6), y0, 58); this.kelapa(g, Math.round(W * 0.88), y0, 46); return c;
    }
    buatPlaza() {
      const [c, g] = this.lapis(1), y0 = this.tanah, H = this.h, r = U.rng(8), D = this.D, N = this.N, lampu = this.f.lampu, B = (k, a, b, w, t) => { g.fillStyle = k; g.fillRect(a, b, w, t); }, P = (k, a, b, w, t) => B(D(k), a, y0 + b, w, t), Q = (k, a, b, w, t) => B(N(k), a, y0 + b, w, t), W = c.width;
      // halaman tanah, rumput di tepi, dan jalan semen
      B(D('#a8835c'), 0, y0, W, H - y0); for (let i = 0; i < 560; i++) B(D(r() < 0.5 ? '#97724e' : '#b8946a'), Math.floor(r() * W), y0 + 4 + Math.floor(r() * (H - y0)), 2 + Math.floor(r() * 4), 1);
      for (let x = 0; x < W; x += 2) { const h = 2 + Math.floor(r() * 4); B(D(r() < 0.5 ? '#6fae52' : '#4f8f43'), x, y0 - h + 2, 2, h + 2); }
      B(D('#b9b0a6'), 0, H - 24, W, 24); B(D('#d3cabf'), 0, H - 24, W, 1); for (let x = 0; x < W; x += 46) B(D('#988f86'), x + 9, H - 23, 1, 23); for (let i = 0; i < 60; i++) { const x = Math.floor(r() * W); B(D('#6fae52'), x, H - 26 + Math.floor(r() * 2), 1, 3); }
      const cahaya = (x, y, a, b, k) => { g.fillStyle = 'rgba(255,196,104,.24)'; for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) { const q = i * i / (a * a) + j * j / (b * b); if (q < 1 && y + j > y0 + 2 && (1 - q) * k > ((x + i) * 7 + (y + j) * 11) % 16 / 16) g.fillRect(x + i, y + j, 1, 1); } }; if (lampu) { cahaya(280, y0 + 22, 130, 26, 1.25); cahaya(486, y0 + 18, 46, 14, 1); }
      // pohon mangga dengan ayunan ban
      P('#6b4a40', 52, -58, 9, 64); P('#8d6656', 54, -58, 3, 62); P('#6b4a40', 60, -50, 26, 3); const daun = (n, k, a, b, s) => { g.fillStyle = D(k); for (let i = 0; i < n; i++) { const q = r() * 6.283, z = Math.sqrt(r()); g.fillRect(Math.round(58 + a + Math.cos(q) * z * 42 - s / 2), Math.round(y0 - 66 + b + Math.sin(q) * z * 19), s, s - 1); } }; daun(170, '#2c6b45', 0, 2, 8); daun(100, '#3f8a4f', 0, -3, 6); daun(46, '#5dab58', -4, -6, 4); [[36, -56], [70, -62], [88, -56], [50, -74]].forEach(([a, b]) => P('#f4b62c', a, b, 3, 4)); P('#d9c08a', 80, -48, 1, 34); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const d = Math.hypot(i, j); if (d < 5.4 && d > 2.4) P('#332c3a', 80 + i, -9 + j, 1, 1); }
      // bangku bambu kiri dan kanan
      [[128, 54], [388, 58]].forEach(([x, w]) => { P('#c9a94a', x, -9, w, 3); P('#e2c86a', x, -9, w, 1); for (let i = 0; i < w; i += 9) P('#8f7630', x + i, -9, 1, 3); [x + 3, x + w - 6].forEach(a => P('#a5893a', a, -6, 3, 12)); });
      // ---------- bangunan pos ----------
      const { x, w } = POS; P('#4a3428', x + 6, 4, w - 12, 5); [x + 8, x + w / 2 - 3, x + w - 14].forEach(a => P('#8f8478', a, 0, 7, 9));
      for (let j = 0; j < 30; j += 3) for (let i = 0; i < w - 16; i += 6) Q((i / 6 + j / 3) % 2 ? '#d3ad6a' : '#b98f4e', x + 8 + i, -38 + j, 6, 3); Q('#8a6430', x + 8, -39, w - 16, 2); Q('#8a6430', x + 8, -10, w - 16, 2);
      Q('#fff1d0', x + 24, -33, 15, 18); Q('#d8342b', x + 24, -33, 15, 5); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) Q('#6b4b48', x + 26 + i * 3, -26 + j * 3, 2, 2);   // kalender
      Q('#2f7fb8', x + 116, -36, 14, 21); Q('#d8e2e6', x + 116, -31, 14, 2); Q('#d8e2e6', x + 116, -24, 14, 2); Q('#1f5a86', x + 120, -36, 1, 21);   // sarung digantung
      Q('#a8703f', x, -8, w, 9); Q('#c98f56', x, -8, w, 2); for (let i = 12; i < w; i += 18) Q('#7a4c2a', x + i, -6, 1, 7); Q('#7a4c2a', x, 1, w, 2);   // lantai kayu
      Q('#3f9c6d', x + 42, -10, 78, 3); for (let i = 0; i < 78; i += 6) Q(i % 12 ? '#f4b62c' : '#d8342b', x + 42 + i, -10, 3, 3);   // tikar
      Q('#7a4a35', x + 66, -14, 28, 5); Q('#a8684a', x + 66, -14, 28, 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) Q((i + j) % 2 ? '#5f3a2a' : '#fff1d0', x + 68 + i * 2, -18 + j, 2, 1); [[69, 0], [73, 0], [79, 1], [85, 0], [89, 1]].forEach(([a, h]) => { Q(h ? '#2a1420' : '#fffaf0', x + a, -22, 2, 4); });   // meja catur
      Q('#d8342b', x + 128, -23, 8, 14); Q('#ff8a7a', x + 129, -22, 2, 12); Q('#dfe5ea', x + 129, -27, 6, 4); Q('#8d97a6', x + 136, -20, 2, 6); [[140, -12], [146, -12]].forEach(([a, b]) => { Q('#fffaf0', x + a, b, 4, 4); Q('#4a2818', x + a, b, 4, 1); });   // termos dan kopi
      Q('#4a4456', x + 14, -18, 18, 9); Q('#8d8798', x + 16, -16, 6, 5); Q('#ffe08a', x + 24, -16, 6, 2); Q('#c9c2cf', x + 28, -26, 1, 8);   // radio
      const bambu = a => { Q('#b8a04a', a, -66, 5, 66); Q('#dcc673', a, -66, 1, 66); for (let j = -60; j < -4; j += 13) Q('#8f7630', a, j, 5, 1); }; bambu(x + 3); bambu(x + w - 8);
      for (let i = 0; i < 24; i++) { const a = x - 16 + Math.round(i * 1.15); Q(i % 4 === 3 ? '#7c2f20' : i % 4 === 0 ? '#d0694a' : '#b34a30', a, -64 - i, w + 32 - Math.round(i * 2.3), 1); if (i % 4 === 1) for (let k = a + (i % 8 ? 3 : 7); k < a + w + 26 - i * 2.3; k += 8) Q('#8f3a26', k, -64 - i, 1, 3); } Q('#5f2418', x - 16, -63, w + 32, 2); Q('#8f3a26', x + 10, -89, w - 20, 2);
      Q('#2a1420', x + 40, -60, 80, 11); Q('#f4b62c', x + 41, -59, 78, 1); Q('#f4b62c', x + 41, -51, 78, 1); F.tengah(g, 'POS RONDA RT 27', x + 80, y0 - 57, '#ffe08a');
      // kucing tidur di ujung lantai
      Q('#e8913a', x + 6, -13, 9, 5); Q('#ffb765', x + 7, -13, 6, 1); Q('#e8913a', x + 3, -14, 5, 5); Q('#e8913a', x + 3, -16, 1, 2); Q('#e8913a', x + 6, -16, 1, 2); Q('#c86a22', x + 10, -12, 1, 3); Q('#2a1420', x + 4, -12, 2, 1);
      // tiang listrik, jemuran, dan gapura kampung
      P('#5a5468', 484, -84, 4, 92); P('#8d8798', 484, -84, 1, 92); P('#5a5468', 474, -78, 24, 2); B(lampu ? '#ffe08a' : D('#e6e2d6'), 490, y0 - 70, 8, 4); P('#5a5468', 486, -72, 8, 2);
      P('#8a6430', 420, -40, 2, 44); P('#8a6430', 470, -40, 2, 44); P('#e8e2ea', 420, -38, 52, 1); [['#d8342b', 425, 9, 12], ['#fff1d0', 437, 10, 14], ['#2f7fb8', 451, 8, 10], ['#f4b62c', 461, 7, 13]].forEach(([k, a, l, t]) => { P(k, a, -37, l, t); P('#8a6430', a + 1, -39, 1, 3); });
      P('#c4683f', 512, -56, 9, 60); P('#dd8558', 512, -56, 3, 60); P('#c4683f', 549, -56, 9, 60); P('#dd8558', 549, -56, 3, 60); Q('#d8342b', 506, -70, 54, 14); Q('#fff1d0', 506, -58, 54, 2); Q('#fff1d0', 506, -70, 54, 1); F.tengah(g, 'GANG 2027', 533, y0 - 66, '#fff1d0'); return c;
    }
    gambarBelakang(g, cam, t) {
      const kota = Math.round(cam * 0.25), tgh = Math.round(cam * 0.5); this.tiap(g, n => g.drawImage(this.lapisan(n).kota, -kota, 0)); this.tiap(g, n => g.drawImage(this.lapisan(n).tengah, -tgh, 0)); this.tiap(g, n => g.drawImage(this.lapisan(n).plaza, -cam, 0));
      const malam = this.terang < 0.6, W = ['#d8342b', '#f4b62c', '#3f9c6d', '#9fdcf5', '#e67fa8'];
      for (const i of [0, 2]) { const a = TIANG[i], b = TIANG[i + 1], n = Math.round((b - a) / 9), ya = i ? 62 : 74, yb = i ? 78 : 62; for (let j = 0; j <= n * 4; j++) { const k = j / (n * 4), x = Math.round(a + (b - a) * k - cam), y = Math.round(this.tanah - (ya + (yb - ya) * k) + 4 * k * (1 - k) * 16); if (x < -4 || x > this.w + 4) continue; g.fillStyle = '#2a2536'; g.fillRect(x, y, 3, 1); if (j % 4 === 2) { const m = (j >> 2) + i; g.fillStyle = Math.sin(t * 2.4 + m * 1.7) > -0.4 || !malam ? W[m % 5] : '#4a4152'; g.fillRect(x, y + 1, 2, 3); } } }
      // bohlam gantung yang bergoyang pelan
      const goyang = Math.sin(t * 1.3) * 3, bx = Math.round(280 - cam + goyang), by = this.tanah - 40; g.fillStyle = '#2a1420'; for (let j = 0; j < 9; j++) g.fillRect(Math.round(280 - cam + goyang * j / 9), by - 9 + j, 1, 1);
      if (malam) for (const [r2, a] of [[34, 0.05], [24, 0.08], [15, 0.12], [8, 0.2]]) { g.fillStyle = `rgba(255,205,110,${a})`; for (let y = -r2; y < r2; y += 2) { const q = Math.round(Math.sqrt(r2 * r2 - y * y)); g.fillRect(bx - q, by + 2 + y, q * 2, 2); } } g.fillStyle = '#5a5468'; g.fillRect(bx - 1, by - 1, 3, 2); g.fillStyle = malam ? '#fff3b8' : '#f3ead8'; g.fillRect(bx - 2, by + 1, 5, 4); g.fillRect(bx - 1, by + 5, 3, 1); g.fillStyle = '#ffffff'; g.fillRect(bx - 1, by + 1, 1, 2);
      // uap kopi
      g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i * 0.25) % 1; g.fillRect(Math.round(342 + (i % 2) * 6 - cam + Math.sin(q * 6 + i) * 1.5), Math.round(this.tanah - 14 - q * 12), 1, 2); }
    }
  }
  NTB.LatarRonda = LatarRonda; NTB.LEBAR_RONDA = LEBAR;
})();
