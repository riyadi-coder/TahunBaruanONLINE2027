/* Kembang api. Posisi partikel dihitung dari rumus waktu, jadi ringan dan sama di semua layar.
   Satu ledakan = beberapa lapis partikel + kilau + pendar cahaya di langit. */
(function () {
  const U = NTB.util, TERBANG = 1.3;
  const WARNA = [['#fff1d0', '#ff8a5c', '#e23a2e', '#8a1f2c'], ['#ffffff', '#ffe58f', '#f7b92a', '#9a5c18'], ['#f4fff0', '#a5f2a0', '#3fb76d', '#1f6650'],
    ['#ffffff', '#a8e6ff', '#3c9be0', '#24508a'], ['#fff0f8', '#ffb3d6', '#f072ae', '#8a3468'], ['#fff1d0', '#ffc27a', '#f58a30', '#8a431c'], ['#ffffff', '#d9c2ff', '#9b6cf0', '#4c3390']];
  const BENTUK = ['krisan', 'krisan', 'cincin', 'willow', 'willow', 'palem', 'bintang', 'pecah', 'strobo', 'hati', 'kucing', '2027'];
  const KUCING = ['k.......k', 'kk.....kk', 'k.kkkkk.k', 'k.......k', 'k.k...k.k', 'k.......k', 'k...k...k', '.k.k.k.k.', '..kkkkk..'];
  const ASAP = ['#f1ecf2', '#c9c2cf', '#9a93a6', '#6f687c'];
  const acak = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
  const pendar = WARNA.map(w => { const c = U.canvas(160, 160), g = c.getContext('2d'); g.fillStyle = w[2]; for (const [r, a] of [[80, 0.1], [62, 0.12], [44, 0.16], [27, 0.22], [13, 0.3]]) { g.globalAlpha = a; for (let y = -r; y < r; y += 4) { const q = Math.round(Math.sqrt(r * r - y * y) / 4) * 4; g.fillRect(80 - q, 80 + y, q * 2, 4); } } return c; });
  const lingkar = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 6.2832, i));

  class KembangApi {
    constructor() { this.depan = []; this.roket = []; this.part = []; this.cahaya = []; this.tunda = []; this.kilat = 0; this.warnaKilat = '#fff'; this.kilatAkhir = -1; this.redup = 0; this.cahayaTerakhir = -9; this.t = 0; }
    static data(x, seed) {
      const r = U.rng(seed);
      let geser = (r() < 0.5 ? -1 : 1) * (14 + r() * 46); if (x + geser < 30 || x + geser > NTB.DUNIA - 30) geser = -geser;
      return { x, tx: x + geser, ty: 0.16 + r() * 0.34, bentuk: BENTUK[Math.floor(r() * BENTUK.length)], warna: Math.floor(r() * WARNA.length), seed };
    }
    /* y: titik awal. belakang: roket dari balik kota (kembang api otomatis). Selain itu, roket digambar
       di depan plaza sejak lepas dari tangan, supaya jalurnya terlihat utuh. */
    luncur(d, y, langit, vol = 1, belakang = false) { this.roket.push({ ...d, y, ay: d.ty * langit, t0: this.t, vol, belakang }); NTB.audio.luncur(vol); }
    /* percikan sumbu di ujung petasan yang sedang dipegang */
    percik(x, y, n) { this.lapis(x, y, Array.from({ length: n }, () => { const a = Math.random() * 6.283; return [Math.cos(a), Math.sin(a) - 0.5]; }), 5 + Math.random() * 9, { umur: 0.42, g: 46, k: 6, w: WARNA[1], kilau: 0.5 }, Math.random, this.depan); if (Math.random() < 0.35) this.asap(x, y, 1, 4); }
    asap(x, y, n, R) { this.lapis(x, y, Array.from({ length: n }, () => [Math.random() * 2 - 1, -Math.random() * 1.6]), R, { umur: 0.9, g: -5, k: 2, w: ASAP, s: 2 }, Math.random, this.depan); }
    /* letupan di tangan saat roket lepas */
    letup(x, y) { this.lapis(x, y, Array.from({ length: 30 }, () => { const a = Math.random() * 3.1416; return [Math.cos(a) * 1.1, Math.sin(a) * 0.8 - 0.15]; }), 15, { umur: 0.55, g: 30, k: 6, w: WARNA[1], ekor: 1, kilau: 0.5 }, Math.random, this.depan); this.asap(x, y, 9, 9); this.sinar = { x, y, t0: this.t }; }
    /* satu lapis partikel. o: umur, g gravitasi, k hambatan, w palet, s ukuran, ekor, kilau */
    lapis(x, y, titik, R, o, r, ke = this.part) {
      for (const p of titik) { if (ke.length > 4200) return; ke.push({ x, y, dx: p[0] * R, dy: p[1] * R, t0: this.t, umur: o.umur * (0.85 + r() * 0.3), g: o.g, k: o.k || 3.4, w: o.w, s: o.s || 1, ekor: o.ekor || 0, kilau: o.kilau || 0, b: r() }); }
    }
    ledak(q) {
      const r = U.rng(q.seed + 7), W = WARNA[q.warna], W2 = WARNA[(q.warna + 2) % WARNA.length], EMAS = WARNA[1], x = q.tx, y = q.ay, R = 44 + r() * 18, L = (t, rr, o) => this.lapis(x, y, t, rr, o, r);
      const bola = (n, v) => lingkar(n, a => { const s = 1 - r() * v; return [Math.cos(a) * s, Math.sin(a) * s]; });
      const inti = (w, n = 22) => L(bola(n, 0.7), R * 0.3, { umur: 1, g: 4, w, s: 2, kilau: 0.7 });
      switch (q.bentuk) {
        case 'cincin': { const m = 0.35 + r() * 0.3; [m, -m].forEach((k, i) => L(lingkar(52, a => { const u = Math.cos(a), v = Math.sin(a) * 0.36; return [u * Math.cos(k) - v * Math.sin(k), u * Math.sin(k) + v * Math.cos(k)]; }), R * 1.1, { umur: 1.9, g: 5, w: i ? W2 : W, s: 2, ekor: 1, kilau: 0.15 })); inti(EMAS, 30); break; }
        case 'willow': L(lingkar(72, (a, i) => { const s = 0.45 + (i % 3) * 0.27; return [Math.cos(a) * s, Math.sin(a) * s - 0.2]; }), R * 1.15, { umur: 3.4, g: 9.5, k: 2.4, w: EMAS, s: 2, ekor: 9, kilau: 0.45 }); inti(WARNA[0]); break;
        case 'palem': L([].concat(...lingkar(13, a => [0.45, 0.58, 0.7, 0.8, 0.9, 1].map(s => [Math.cos(a) * s, Math.sin(a) * s - 0.12]))), R * 1.1, { umur: 2.3, g: 11, k: 2.8, w: W, s: 2, ekor: 4, kilau: 0.15 }); inti(W2); break;
        case 'bintang': [[1, W, 2, 1], [0.55, EMAS, 1, 0]].forEach(([sk, w, s, e]) => { const p = [], A = k => { const a = k * 0.6283 - 1.5708, z = k % 2 ? 0.42 : 1; return [Math.cos(a) * z, Math.sin(a) * z]; }; for (let i = 0; i < 10; i++) for (let j = 0, a = A(i), b = A(i + 1); j < 7; j++) p.push([a[0] + (b[0] - a[0]) * j / 7, a[1] + (b[1] - a[1]) * j / 7]); L(p, R * 1.05 * sk, { umur: 2.1, g: 3.5, w, s, ekor: e, kilau: 0.25 }); }); break;
        case 'hati': [[1, W, 2], [0.6, W2, 1]].forEach(([sk, w, s]) => L(lingkar(60, a => { const z = Math.sin(a); return [z * z * z, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; }), R * sk, { umur: 2.1, g: 3.5, w, s, kilau: 0.25 })); break;
        case 'kucing': { const p = []; KUCING.forEach((b, j) => [...b].forEach((k, i) => { if (k === 'k') p.push([(i - 4) / 4.5, (j - 4) / 4.5]); })); L(p, 36, { umur: 2.3, g: 2.5, w: W, s: 3, kilau: 0.2 }); L(bola(40, 0.15), R * 1.15, { umur: 1.3, g: 6, w: EMAS, ekor: 1, kilau: 0.4 }); break; }
        case '2027': L(NTB.font.titik2027(), 58, { umur: 2.9, g: 1.8, w: W, s: 3, kilau: 0.2 }); L(bola(56, 0.1), R * 1.5, { umur: 1.5, g: 7, w: EMAS, ekor: 2, kilau: 0.5 }); break;
        case 'strobo': L(bola(90, 0.75), R * 1.1, { umur: 2.7, g: 7, w: EMAS, kilau: 1 }); L(bola(40, 0.05), R * 0.8, { umur: 1.3, g: 6, w: W, s: 2, ekor: 1 }); break;
        case 'pecah': { const p = lingkar(9, a => [Math.cos(a + 0.3), Math.sin(a + 0.3)]); L(p, R * 0.95, { umur: 0.75, g: 5, w: EMAS, s: 2, ekor: 5, kilau: 0.2 }); inti(W); p.forEach((v, i) => this.tunda.push({ t: this.t + 0.52 + i * 0.03, x: x + v[0] * R * 0.8, y: y + v[1] * R * 0.8 + 1, w: i % 2 ? W : W2, seed: q.seed + i, vol: q.vol, awal: !i })); break; }
        default: L(bola(84, 0.14), R * 1.2, { umur: 2.2, g: 7, w: W, s: 2, ekor: 5, kilau: 0.25 }); L(bola(52, 0.25), R * 0.82, { umur: 1.9, g: 6, w: W2, s: 2, ekor: 3, kilau: 0.3 }); L(bola(46, 0.9), R * 1.1, { umur: 2.6, g: 8, w: EMAS, kilau: 0.9 }); inti(EMAS, 26);
      }
      this.cahaya.push({ x, y, i: q.warna, t0: this.t }); if (x > this.kiri && x < this.kanan) this.cahayaTerakhir = this.t;
      if (this.t - this.kilatAkhir > 0.4) { this.kilat = 1; this.kilatAkhir = this.t; this.warnaKilat = W[1]; }   // kilatan dibatasi supaya tidak berkedip cepat
      NTB.audio.ledak(q.vol, q.bentuk);
    }
    /* kiri dan kanan: batas layar, supaya langit hanya meredup untuk ledakan yang terlihat */
    update(dt, kiri, kanan) {
      this.t += dt; const t = this.t; this.kiri = kiri - 40; this.kanan = kanan + 40; this.kilat = Math.max(0, this.kilat - dt * 2.6);
      for (const q of this.roket) if (!q.belakang && t - q.t0 > 0.05 && t - (q.asapT || 0) > 0.05) { q.asapT = t; const [x, y] = this.posRoket(q, (t - q.t0) / TERBANG); this.asap(x, y + 6, 1, 3); }
      this.roket = this.roket.filter(q => { if (t - q.t0 < TERBANG) return true; this.ledak(q); return false; });
      this.tunda = this.tunda.filter(q => { if (t < q.t) return true; const r = U.rng(q.seed); this.lapis(q.x, q.y, lingkar(14, a => [Math.cos(a), Math.sin(a)]), 15 + r() * 5, { umur: 1.2, g: 8, w: q.w, ekor: 1, kilau: 0.4 }, r); if (q.awal) NTB.audio.gemericik(q.vol); return false; });
      this.part = this.part.filter(p => t - p.t0 < p.umur); this.depan = this.depan.filter(p => t - p.t0 < p.umur); this.cahaya = this.cahaya.filter(c => t - c.t0 < 1);
      this.redup += U.clamp((this.cahayaTerakhir > t - 1.8 ? 1 : 0) - this.redup, -dt * 0.9, dt * 1.8);
    }
    gambar(g, cam, lebar, tinggi) {
      const t = this.t;
      if (!U.kurangiGerak) {
        if (this.kilat > 0) { g.globalAlpha = this.kilat * 0.13; g.fillStyle = this.warnaKilat; g.fillRect(0, 0, lebar, tinggi); }
        for (const c of this.cahaya) { const u = t - c.t0, s = Math.round(110 + u * 70); g.globalAlpha = (1 - u) * 0.85; g.drawImage(pendar[c.i], Math.round(c.x - cam - s / 2), Math.round(c.y - s / 2), s, s); }
        g.globalAlpha = 1;
      }
      for (const q of this.roket) if (q.belakang) this.gambarRoket(g, q, cam);
      this.partikel(g, this.part, cam, lebar);
    }
    /* digambar setelah karakter */
    gambarDepan(g, cam, lebar) {
      const s = this.sinar; if (s && this.t - s.t0 < 0.4) { const u = (this.t - s.t0) / 0.4, r = Math.round(44 + u * 26); g.globalAlpha = 1 - u; g.drawImage(pendar[1], Math.round(s.x - cam - r / 2), Math.round(s.y - r / 2), r, r); g.globalAlpha = 1; }
      this.partikel(g, this.depan, cam, lebar); for (const q of this.roket) if (!q.belakang) this.gambarRoket(g, q, cam);
    }
    posRoket(q, k) { const e = 0.55 * k * k * (3 - 2 * k) + 0.45 * (1 - (1 - k) * (1 - k)); return [q.x + (q.tx - q.x) * e * (0.4 + 0.6 * k) + Math.sin(k * 22 + q.seed) * 1.5 * k, q.y + (q.ay - q.y) * e]; }
    gambarRoket(g, q, cam) {   // jejak: bara yang tertinggal, melebar, lalu jatuh
      const t = this.t, u = (t - q.t0) / TERBANG, pos = k => this.posRoket(q, k);
      for (let i = 34; i >= 0; i--) { const l = i * 0.02, k = u - l; if (k < 0) continue; const [x, y] = pos(k), h = acak(i + Math.floor(q.t0 * 50)), kd = acak(i * 3 + Math.floor(t * 24)); if (i > 8 && kd < 0.4) continue; g.fillStyle = i < 3 ? '#ffffff' : i < 9 ? '#ffe58f' : i < 20 ? '#f7a92a' : '#b5521e'; g.fillRect(Math.round(x - cam + (h - 0.5) * i * 0.45), Math.round(y + l * l * 30), i < 12 ? 2 : 1, i < 4 ? 3 : i < 12 ? 2 : 1); }
      if (u < 0.75) { const [x, y] = pos(u), a = Math.round(x - cam) - 1, b = Math.round(y) - 7; g.fillStyle = NTB.sprites.INK; g.fillRect(a - 1, b, 5, 9); g.fillRect(a, b - 2, 3, 2); NTB.sprites.petasan(g, a, b - 1); g.fillStyle = '#fff1d0'; g.fillRect(a, b, 3, 1); g.fillRect(a + 1, b - 1, 1, 1); }
    }
    partikel(g, daftar, cam, lebar) {
      const t = this.t;
      for (const p of daftar) {
        const a = t - p.t0, u = a / p.umur, kilap = p.kilau && u > 0.3 && acak(Math.floor(a * 14) + p.b * 997) < p.kilau * 0.32;
        if (u > 0.72 && !kilap && acak(Math.floor(a * 16) + p.b * 331) < (u - 0.6) * 1.6) continue;
        const n = u < 0.1 ? 0 : u < 0.42 ? 1 : u < 0.78 ? 2 : 3;
        for (let j = p.ekor; j >= 0; j--) {
          const s = a - j * 0.075; if (s < 0) continue; const e = 1 - Math.exp(-p.k * s), x = Math.round(p.x + p.dx * e - cam), y = Math.round(p.y + p.dy * e + p.g * s * s); if (x < -3 || x > lebar + 3) continue;
          g.fillStyle = p.w[Math.min(3, n + (j > 2 ? 2 : j ? 1 : 0))]; const z = j ? 1 : u > 0.75 ? Math.max(1, p.s - 1) : p.s; g.fillRect(x, y, z, z);
          if (!j && kilap) { g.fillStyle = '#ffffff'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
        }
      }
    }
  }
  NTB.KembangApi = KembangApi;
})();
