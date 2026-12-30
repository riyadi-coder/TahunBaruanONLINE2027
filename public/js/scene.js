/* Latar bertema Indonesia dengan empat suasana waktu: pagi, siang, sore, malam.
   Bentuk tiap lapisan sama di semua waktu, hanya pewarnaannya yang berbeda. */
(function () {
  const U = NTB.util, F = NTB.font, DUNIA = 960;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  /* jauh/dekat: pengali warna untuk lapisan jauh dan plaza. kabut: warna udara di kejauhan. terang: seberapa terang langit (0-1). */
  const FASE = {
    pagi: { langit: ['#5fa9d6', '#86c3e0', '#afd9e4', '#d8e8d9', '#f8e4bf', '#fccb9a'], jauh: [1, 0.95, 0.9], dekat: [1.02, 0.97, 0.9], kabut: '#f6dcc0', awan: ['#fffaf0', '#fbe0cb', '#eec1ac'], lampu: 0, terang: 0.9 },
    siang: { langit: ['#2b82cd', '#4497da', '#66aee4', '#8cc7ed', '#b4dff3', '#d8f0f5'], jauh: [1, 1, 1], dekat: [1.05, 1.05, 1.02], kabut: '#cde9f3', awan: ['#ffffff', '#e8f4fa', '#bfdcea'], lampu: 0, terang: 1 },
    sore: { langit: ['#33265f', '#63377a', '#a3467a', '#dd5f5c', '#f58c4a', '#fdc263'], jauh: [0.72, 0.5, 0.56], dekat: [0.92, 0.7, 0.68], kabut: '#d9705c', awan: ['#ffb980', '#de6d78', '#8d4b88'], lampu: 0.8, terang: 0.4 },
    malam: { langit: ['#091127', '#0d1a38', '#142a4d', '#1d4163', '#2f5d74', '#55807f', '#a98e62'], jauh: [0.25, 0.34, 0.48], dekat: [0.44, 0.46, 0.58], kabut: '#1d4163', awan: ['#29476a', '#1f3858', '#172c4a'], lampu: 1, terang: 0 }
  };
  const LAMPU = [60, 250, 440, 560, 740, 910];
  const WARUNG = [{ x: 100, t: 'JAGUNG BAKAR', a: '#d8342b', k: 'jagung', id: 'jagung' }, { x: 300, t: 'BAKSO', a: '#3f9c6d', k: 'panci', id: 'bakso' }, { x: 610, t: 'ES TEH', a: '#2f7fb8', k: 'gelas', id: 'esteh' }, { x: 790, t: 'MARTABAK', a: '#e87b2f', k: 'panci', id: 'martabak' }];

  class Latar {
    constructor(w, h, fase) { this.dari = this.ke = fase || 'malam'; this.k = 1; this.ukur(w, h); }
    ukur(w, h) {
      this.w = w; this.h = h; this.tanah = h - 80; this.simpan = {};
      const r = U.rng(27); this.bintang = [];
      for (let i = 0; i < w / 4; i++) this.bintang.push([Math.floor(r() * w), Math.floor(r() * this.tanah * 0.72), r()]);
      this.awan = []; for (let i = 0; i < 7; i++) this.awan.push({ x: r() * (w + 120), y: 8 + r() * this.tanah * 0.5, v: 1.2 + r() * 2.2, j: i % 4 });
    }
    /* ---------- pergantian waktu ---------- */
    static dariJam(j) { return j < 5 ? 'malam' : j < 10 ? 'pagi' : j < 15 ? 'siang' : j < 18.5 ? 'sore' : 'malam'; }
    ganti(f, lama) { if (f === this.ke) return; if (this.k < 1 && f === this.dari) { this.dari = this.ke; this.k = 1 - this.k; } else { this.dari = this.ke; this.k = 0; } this.ke = f; this.lama = lama || 1.2; }
    update(dt) { if (this.k < 1) this.k = Math.min(1, this.k + dt / this.lama); }
    get terang() { return FASE[this.dari].terang * (1 - this.k) + FASE[this.ke].terang * this.k; }
    tiap(g, f) { if (this.k < 1) { f(this.dari); g.globalAlpha = this.k; } f(this.ke); g.globalAlpha = 1; }
    lapisan(n) { return this.simpan[n] || (this.simpan[n] = this.bangun(n)); }

    bangun(n) {
      const f = this.f = FASE[n], cache = {}, kab = U.hex(f.kabut); this.n = n;
      const olah = (mul, h, k) => { const c = U.hex(h); return 'rgb(' + c.map((v, i) => Math.min(255, Math.round(v * mul[i] * (1 - k) + kab[i] * k))).join(',') + ')'; };
      this.J = (h, k = 0.3) => cache['j' + h + k] || (cache['j' + h + k] = olah(f.jauh, h, k));   // warna lapisan jauh
      this.D = h => cache['d' + h] || (cache['d' + h] = olah(f.dekat, h, 0));                       // warna plaza
      this.N = h => f.lampu === 1 ? h : this.D(h);                                                  // benda yang disinari lampu saat malam
      return { langit: this.buatLangit(), awan: [0, 1, 2, 3].map(i => this.buatAwan(i)), kota: this.buatKota(), tengah: this.buatTengah(), plaza: this.buatPlaza() };
    }
    lapis(p) { const c = U.canvas(Math.ceil(this.w + (DUNIA - this.w) * p) + 2, this.h); return [c, c.getContext('2d'), c.width]; }

    buatLangit() {
      const c = U.canvas(this.w, this.tanah + 4), g = c.getContext('2d'), im = g.createImageData(c.width, c.height), w = this.f.langit.map(U.hex);
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        const t = Math.pow(y / c.height, 1.2) * (w.length - 1), a = Math.floor(t), q = w[Math.min(w.length - 1, t - a > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? a + 1 : a)], i = (y * c.width + x) * 4;
        im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      const cakram = (mx, my, R, isi, tepi, halo, hr) => { for (let y = -hr; y <= hr; y++) for (let x = -hr; x <= hr; x++) { const d = Math.sqrt(x * x + y * y); if (d <= R) { g.fillStyle = d > R - 2 ? tepi : isi; g.fillRect(mx + x, my + y, 1, 1); } else if (d < hr && (1 - (d - R) / (hr - R)) * 0.7 > BAYER[((my + y) & 3) * 4 + ((mx + x) & 3)] / 16) { g.fillStyle = halo; g.fillRect(mx + x, my + y, 1, 1); } } };
      const X = p => Math.floor(this.w * p), Y = p => Math.floor(this.tanah * p);
      if (this.n === 'pagi') cakram(X(0.8), Y(0.6), 10, '#fffbe6', '#ffe9a8', 'rgba(255,246,205,.5)', 30);
      if (this.n === 'siang') cakram(X(0.87), Y(0.36), 11, '#fffbe0', '#ffe27a', 'rgba(255,255,235,.38)', 26);
      if (this.n === 'sore') cakram(X(0.76), Y(0.72), 18, '#fff0b8', '#ffd070', 'rgba(255,205,120,.5)', 46);
      if (this.n === 'malam') { const mx = X(0.87), my = Y(0.36); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 82 && (x + 5) * (x + 5) + (y + 3) * (y + 3) > 64) { g.fillStyle = x + y > 8 ? '#fff1d0' : '#f0d49a'; g.fillRect(mx + x, my + y, 1, 1); } }
      return c;
    }
    buatAwan(i) {
      const r = U.rng(50 + i), w = 44 + i * 12, h = 17, c = U.canvas(w, h), g = c.getContext('2d'), b = [];
      for (let k = 0; k < 6 + i; k++) { const q = k / (5 + i); b.push([8 + q * (w - 16), 11 - Math.sin(q * 3.14) * 4 + r() * 2, 4 + Math.sin(q * 3.14) * 4 + r() * 1.5]); }
      const isi = (x, y) => y < 14 && b.some(q => (x - q[0]) ** 2 + (y - q[1]) ** 2 < q[2] * q[2]);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isi(x, y)) { g.fillStyle = this.f.awan[!isi(x, y - 3) ? 0 : y > 11 ? 2 : (y > 9 && (x + y) % 2) ? 2 : y > 6 ? 1 : 0]; g.fillRect(x, y, 1, 1); }
      return c;
    }
    /* ---------- kejauhan: gedung kantor dan Monas ---------- */
    buatKota() {
      const [c, g, W] = this.lapis(0.25), r = U.rng(9), y0 = this.tanah, J = this.J, malam = this.f.lampu, mx = Math.round(W * 0.27);
      for (let b = 0; b < 2; b++) for (let x = -4 - b * 7; x < W;) {
        const w = 13 + Math.floor(r() * 17), h = (b ? 24 : 40) + Math.floor(r() * (b ? 30 : 44)), gaya = Math.floor(r() * 4), q = [r(), r(), r()], dekat = x + w > mx - 25 && x < mx + 25;
        if (!dekat) {
          const kb = b ? 0.22 : 0.42, dasar = ['#7f9bb0', '#93a7b5', '#6f8ea6', '#a49f98'][gaya], y = y0 - h;
          g.fillStyle = J(dasar, kb); g.fillRect(x, y, w, h + 4); g.fillStyle = J('#c6d5de', kb); g.fillRect(x, y, 1, h + 4); g.fillStyle = J('#56728a', kb); g.fillRect(x + w - 2, y, 2, h + 4);
          if (q[0] < 0.3) { g.fillStyle = J(dasar, kb); g.fillRect(x + 3, y - 4, w - 6, 4); g.fillRect(x + (w >> 1), y - 13, 1, 9); if (malam) { g.fillStyle = '#ff5a48'; g.fillRect(x + (w >> 1), y - 13, 1, 1); } }
          else if (q[0] < 0.45) { g.fillStyle = J(dasar, kb); for (let i = 0; i < w / 2; i++) g.fillRect(x + i, y - (i >> 1), w - i * 2, 1); }
          for (let a = x + 3; a < x + w - 3; a += gaya === 2 ? 2 : 3) for (let d = y + 3; d < y0 - 6; d += gaya === 1 ? 3 : 4) { const n = r(); if (malam ? n < 0.42 * malam : n < 0.8) { g.fillStyle = malam ? (n < 0.3 ? '#f2bd5e' : '#8fc0c9') : J(n < 0.25 ? '#e3f1f7' : '#557792', kb); g.fillRect(a, d, gaya === 1 ? 2 : 1, 2); } }
        }
        x += w + Math.floor(r() * 5);
      }
      this.monas(g, mx, y0 + 2); return c;
    }
    monas(g, x, y) {
      const m = this.f.lampu === 1, T = h => m ? h : this.J(h, 0.06), R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); };
      const putih = m ? '#e9dcbc' : T('#faf4e6'), teduh = m ? '#a8926e' : T('#c4b8a4'), emas = T('#f4b62c'), kilau = T('#ffe58f');
      if (m) { g.fillStyle = 'rgba(255,205,110,.3)'; for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) { const d = 1 - Math.sqrt(i * i + j * j) / 34; if (d > 0 && d * 0.8 > BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] / 16) g.fillRect(x + i, y - 96 + j, 1, 1); } }
      R(-26, -5, 52, 5, teduh); R(-26, -6, 52, 1, putih); R(-18, -9, 36, 3, teduh); R(-7, -16, 14, 8, teduh); R(-7, -16, 5, 8, putih);
      for (let i = 0; i < 7; i++) { const w = 18 + i * 4; R(-w / 2, -16 - i, w, 1, i > 4 ? putih : teduh); } R(-21, -24, 42, 2, putih); R(-21, -22, 42, 1, teduh);
      for (let i = 0; i < 64; i++) { const w = Math.round(11 - i / 64 * 6.5), a = -(w >> 1); R(a, -25 - i, w, 1, putih); R(a + Math.ceil(w * 0.6), -25 - i, w - Math.ceil(w * 0.6), 1, teduh); }
      R(-5, -91, 10, 3, putih); R(-5, -89, 10, 1, teduh); R(-3, -93, 6, 2, emas);
      [[6, 8], [7, 9], [7, 9], [6, 8], [5, 7], [4, 6], [3, 4], [2, 3], [1, 2]].forEach(([a, w], i) => { R(-(a >> 1) - 1 + (i > 5 ? 1 : 0), -94 - i, w, 1, emas); R(-(a >> 1) + (i > 5 ? 1 : 0), -94 - i, Math.max(1, w >> 1), 1, kilau); });
    }
    /* ---------- tengah: candi, rumah gadang, gapura, pura meru, dan rumah kampung ---------- */
    buatTengah() {
      const [c, g, W] = this.lapis(0.5), r = U.rng(41), y0 = this.tanah + 2, J = h => this.J(h, 0.1), nyala = this.f.lampu;
      const tokoh = [[0.19, 46, 'candi'], [0.395, 50, 'gadang'], [0.635, 28, 'meru'], [0.82, 34, 'gapura']].map(([p, s, n]) => ({ x: Math.round(W * p), s, n }));
      for (let x = -6; x < W;) {
        const w = 32 + Math.floor(r() * 20), h = 13 + Math.floor(r() * 8), rf = 9 + Math.floor(r() * 5), y = y0 - h, q = [r(), r(), r(), r()], kena = tokoh.some(t => x + w > t.x - t.s && x < t.x + t.s);
        if (!kena) {
          g.fillStyle = J(['#e8d5b0', '#a9cfc4', '#e3b79b'][Math.floor(q[0] * 3)]); g.fillRect(x + 2, y, w - 4, h);
          for (let i = 0; i < rf; i++) { g.fillStyle = J(i % 3 === 0 ? '#97442f' : '#bd5c3c'); g.fillRect(x + Math.floor(i * 1.1), y - i, w - Math.floor(i * 2.2), 1); }
          for (let a = x + 6; a < x + w - 9; a += 11) { g.fillStyle = nyala && q[1] < 0.85 ? '#ffc862' : J('#5f8296'); g.fillRect(a, y + 4, 5, 5); g.fillStyle = J('#7a4d2c'); g.fillRect(a + 2, y + 4, 1, 5); }
          if (q[2] < 0.5) { const tx = x + w - 10, ty = y - rf - 8; g.fillStyle = J('#6b6f78'); g.fillRect(tx + 1, ty + 8, 1, 10); g.fillRect(tx + 7, ty + 8, 1, 10); [['#ef7f2e', 0, 9], ['#ffa65a', 1, 2]].forEach(([k, a, b]) => { g.fillStyle = J(k); g.fillRect(tx + a, ty, b, 9); }); g.fillStyle = J('#b9581c'); g.fillRect(tx, ty + 3, 9, 1); g.fillRect(tx, ty + 6, 9, 1); }
          if (q[3] < 0.5) this.kelapa(g, x + w, y0, 34 + Math.floor(q[3] * 40));
        }
        x += w + 2 + Math.floor(r() * 6);
      }
      tokoh.forEach(t => { this[t.n](g, t.x, y0); }); this.kelapa(g, tokoh[3].x + 44, y0, 52); this.kelapa(g, tokoh[0].x + 54, y0, 42);
      // semak di kaki bangunan
      for (let x = 0; x < W; x += 5) { const h = 3 + Math.floor(r() * 4); g.fillStyle = J(r() < 0.5 ? '#4b8a4c' : '#3c7543'); g.fillRect(x, y0 - h, 6, h + 2); }
      return c;
    }
    kelapa(g, x, y0, h) {
      const J = k => this.J(k, 0.1); g.fillStyle = J('#7d5c40'); for (let i = 0; i < h; i++) g.fillRect(x + Math.round(Math.sin(i / h * 1.6) * 4), y0 - i, 2, 1);
      const tx = x + 4, ty = y0 - h; [[-1, 0.2], [1, 0.2], [-1, 0.8], [1, 0.8], [-0.6, -0.5], [0.7, -0.5]].forEach(([a, b], n) => { g.fillStyle = J(n % 2 ? '#4f9a50' : '#3b7f45'); for (let i = 0; i < 13; i++) g.fillRect(Math.round(tx + a * i), Math.round(ty + b * i * 0.4 + i * i * 0.045 - 2), 1, 3 - (i > 8)); });
      g.fillStyle = J('#6b4a2c'); g.fillRect(tx - 1, ty, 2, 2); g.fillRect(tx + 2, ty + 1, 2, 2);
    }
    candi(g, x, y) {
      const J = k => this.J(k, 0.08), m = this.f.lampu === 1;
      const menara = (cx, s, tk) => {
        let yy = y, w = 34 * s; const t = [12, 9, 8, 7, 6, 6].map(v => Math.round(v * s));
        for (let i = 0; i < tk; i++) { const h = t[i], ww = Math.round(w); yy -= h; const a = Math.round(cx - ww / 2); g.fillStyle = J('#8e867b'); g.fillRect(a, yy, ww, h); g.fillStyle = J('#aba294'); g.fillRect(a - 1, yy, ww + 2, 2); g.fillRect(a, yy, Math.ceil(ww * 0.22), h); g.fillStyle = J('#655e57'); g.fillRect(a + Math.floor(ww * 0.76), yy + 2, Math.ceil(ww * 0.24), h - 2); g.fillRect(a, yy + h - 1, ww, 1);
          if (i) { g.fillStyle = J('#aba294'); [a - 1, a + ww - 1].forEach(q => { g.fillRect(q, yy - 3, 2, 3); }); if (ww > 14) g.fillRect(cx - 1, yy - 3, 3, 3); } w *= 0.79; }
        g.fillStyle = J('#aba294'); g.fillRect(cx - 2, yy - 4, 4, 4); g.fillRect(cx - 1, yy - 9, 2, 5);
        const p = Math.max(4, Math.round(7 * s)); g.fillStyle = m ? '#f2a94a' : J('#3b3531'); g.fillRect(cx - (p >> 1), y - Math.round(10 * s), p, Math.round(10 * s)); g.fillStyle = J('#655e57'); g.fillRect(cx - (p >> 1) - 1, y - Math.round(11 * s), p + 2, 1);
      };
      menara(x - 32, 0.8, 5); menara(x + 32, 0.8, 5); menara(x, 1.5, 6);
    }
    gadang(g, x, y) {
      const J = k => this.J(k, 0.06), m = this.f.lampu, R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h); };
      for (let a = -34; a <= 32; a += 11) R(a, -7, 2, 7, J('#5c4030'));
      R(-37, -21, 74, 14, J('#a5422a')); R(-37, -21, 74, 1, J('#f0b84a')); R(-37, -9, 74, 2, J('#7c2f20')); for (let a = -36; a < 36; a += 4) { R(a, -11, 2, 1, J('#f0b84a')); R(a + 1, -19, 1, 1, J('#6fae72')); }
      for (let a = -31; a < 30; a += 12) { R(a, -17, 6, 6, J('#f0d9a8')); R(a + 1, -16, 4, 5, m ? '#ffc862' : J('#4d3a34')); }
      R(-5, -18, 10, 18, J('#7c2f20')); R(-3, -16, 6, 9, m ? '#ffc862' : J('#3a2820')); R(-6, -2, 12, 2, J('#8f8478')); R(-5, -5, 10, 2, J('#a59a8c'));
      const atap = (L, dasar, t, n, ex) => { for (let a = -L; a <= L; a++) { const k = Math.abs(a) / L, h = Math.round(t + n * Math.pow(k, ex)), tb = Math.round(k * k * 3); g.fillStyle = J('#57453d'); g.fillRect(x + a, y + dasar - h, 1, h - tb + 1); g.fillStyle = J('#7c675a'); g.fillRect(x + a, y + dasar - h, 1, 2); if (a % 4 === 0) { g.fillStyle = J('#473730'); g.fillRect(x + a, y + dasar - h + 3, 1, Math.max(0, h - 5 - tb)); } } [-L, L].forEach(a => { g.fillStyle = J('#f0b84a'); g.fillRect(x + a, y + dasar - t - n - 3, 1, 4); }); };
      atap(25, -28, 9, 21, 3); atap(43, -21, 9, 25, 3.2);
    }
    gapura(g, x, y) {   // candi bentar khas Bali
      const J = k => this.J(k, 0.06);
      [-1, 1].forEach(s => { let yy = y; [[24, 11], [20, 10], [17, 9], [13, 9], [9, 8], [6, 7], [3, 6]].forEach(([w, h], i) => { yy -= h; const a = s < 0 ? x - 6 - w : x + 6; g.fillStyle = J('#c4683f'); g.fillRect(a, yy, w, h); g.fillStyle = J('#a14f2f'); for (let k = yy + 3; k < yy + h; k += 3) g.fillRect(a, k, w, 1); g.fillStyle = J('#c9c0ae'); g.fillRect(s < 0 ? a - 2 : a, yy, w + 2, 2); g.fillStyle = J('#8f8676'); g.fillRect(s < 0 ? a : a + w - 3, yy + 2, 3, h - 2); if (i < 6) { g.fillStyle = J('#c9c0ae'); g.fillRect(s < 0 ? a - 2 : a + w, yy - 3, 2, 3); } }); g.fillStyle = J('#e0a83c'); g.fillRect(s < 0 ? x - 8 : x + 7, yy - 3, 1, 3); });
      g.fillStyle = J('#a59a8c'); g.fillRect(x - 6, y - 2, 12, 2); g.fillRect(x - 5, y - 4, 10, 2);
    }
    meru(g, x, y) {
      const J = k => this.J(k, 0.08), R = (a, b, w, h, k) => { g.fillStyle = J(k); g.fillRect(x + a, y + b, w, h); };
      R(-19, -7, 38, 7, '#b0a696'); R(-19, -7, 38, 1, '#d1c8b8'); R(-10, -17, 20, 10, '#b45d38'); g.fillStyle = this.f.lampu ? '#ffc862' : J('#3f2c24'); g.fillRect(x - 3, y - 15, 6, 8);
      let yy = -17; [44, 36, 29, 22, 15].forEach(w => { for (let i = 0; i < 6; i++) R(-w / 2 + i * 1.6 | 0, yy - i, w - (i * 3.2 | 0), 1, i < 1 ? '#c99a4a' : i < 3 ? '#4c4038' : '#64564b'); yy -= 6; R(-w / 5 | 0, yy - 4, Math.ceil(w / 2.5), 4, '#a5502f'); yy -= 4; }); R(-1, yy - 5, 2, 6, '#f0b84a');
    }
    /* ---------- plaza ---------- */
    buatPlaza() {
      const [c, g] = this.lapis(1), y0 = this.tanah, H = this.h, r = U.rng(5), D = this.D, lampu = this.f.lampu, B = (h, a, b, w, t) => { g.fillStyle = h; g.fillRect(a, b, w, t); };
      B(D('#94827e'), 0, y0, DUNIA, H - y0);
      for (let y = y0 + 5, n = 0, h = 5; y < H; y += h, h += 0.7, n++) {
        const yy = Math.floor(y), hh = Math.ceil(h), bw = 15 + n * 2;
        for (let x = -(n % 2) * (bw >> 1); x < DUNIA; x += bw) { const q = r(); B(D(q < 0.14 ? '#d08a6c' : q < 0.4 ? '#c6b3a7' : q < 0.7 ? '#b9a59a' : '#ac988f'), x + 1, yy, bw - 1, hh - 1); if (q > 0.93) B(D('#86b06a'), x + 2, yy + hh - 2, 2, 1); }
      }
      B(D('#cfc4b8'), 0, y0, DUNIA, 3); B(D('#6b5f66'), 0, y0 + 3, DUNIA, 2);
      for (let x = 0; x < DUNIA; x += 12) B(D((x / 12) % 2 ? '#f3ead8' : '#3f3a48'), x, y0, 12, 2);
      const cahaya = (x, y, a, b, k) => { g.fillStyle = 'rgba(255,190,96,.2)'; for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) { const q = i * i / (a * a) + j * j / (b * b); if (q < 1 && y + j > y0 + 4 && (1 - q) * k > BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] / 16) g.fillRect(x + i, y + j, 1, 1); } };
      if (lampu) { LAMPU.forEach(x => cahaya(x, y0 + 20, 52, 16, 1.2 * lampu)); WARUNG.forEach(q => cahaya(q.x + 34, y0 + 16, 54, 13, lampu)); }
      this.beringin(g, 498, y0); WARUNG.forEach(q => this.warung(g, q, y0));
      this.gerobak(g, 6, y0 + 7); NTB.jajanan.gerobakSate(g, 180, y0 + 7, h => this.N(h)); [189, 221].forEach(a => this.roda(g, a, y0 + 5, 5)); NTB.jajanan.mobilTahu(g, 372, y0 + 6, h => this.N(h)); [383, 427].forEach(a => this.roda(g, a, y0 + 5, 5)); this.motor(g, 926, y0 + 8, '#2f7fb8'); this.pot(g, 876, y0 + 6); this.pot(g, 548, y0 + 6);
      B(D('#d8d2cc'), 704, y0 - 72, 2, 78); B(D('#8c8590'), 700, y0 + 4, 10, 3); B(D('#f4b62c'), 703, y0 - 74, 4, 3);
      LAMPU.forEach(x => { const k = D('#4a4456'); B(k, x, y0 - 62, 2, 68); B(D('#7a7288'), x, y0 - 62, 1, 66); B(k, x - 2, y0 + 4, 6, 3); B(k, x - 4, y0 - 64, 10, 2); B(lampu ? '#ffe08a' : D('#e6e2d6'), x - 3, y0 - 62, 8, 4); B(lampu ? '#fff8e0' : D('#fbf9f2'), x - 1, y0 - 62, 4, 3); });
      return c;
    }
    beringin(g, x, y) {
      const r = U.rng(77), D = this.D, B = (k, a, b, w, h) => { g.fillStyle = D(k); g.fillRect(x + a, y + b, w, h); };
      B('#6b4a40', -5, -34, 11, 38); B('#8d6656', -3, -34, 3, 36); B('#6b4a40', -9, -1, 19, 4);
      const daun = (n, k, dy, s) => { g.fillStyle = D(k); for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()); g.fillRect(Math.round(x + Math.cos(a) * q * 36 - s / 2), Math.round(y - 50 + dy + Math.sin(a) * q * 18), s, s - 1); } };
      daun(190, '#2c6b45', 2, 8); daun(120, '#3f8a4f', -2, 6); daun(60, '#5dab58', -5, 4); daun(26, '#9ad36f', -8, 2);
      g.fillStyle = D('#3f8a4f'); for (let i = -30; i < 32; i += 5) g.fillRect(x + i, y - 38, 1, 5 + Math.floor(r() * 12));
      B('#d9cdbd', -24, 2, 49, 3); B('#a0948e', -22, 5, 45, 5);
    }
    warung(g, q, y) {
      const x = q.x, R = (a, b, w, h, c) => { g.fillStyle = this.N(c); g.fillRect(x + a, y + b, w, h); };
      R(2, -34, 64, 38, '#3a2830'); R(4, -30, 60, 20, '#e2a24a'); R(4, -30, 60, 4, '#f6cd7a'); R(4, -14, 60, 4, '#a5682f');
      R(8, -22, 14, 1, '#7a4a28'); [8, 12, 16].forEach((a, i) => R(a, -26, 3, 4, ['#d8342b', '#fff1d0', '#3f9c6d'][i]));
      if (q.k === 'jagung') [30, 38, 46].forEach(a => { R(a, -13, 6, 2, '#f4b62c'); R(a + 6, -13, 2, 2, '#6f8a5c'); });
      if (q.k === 'panci') { R(32, -20, 16, 9, '#a9b3bf'); R(32, -20, 16, 2, '#dfe5ea'); R(30, -18, 2, 2, '#667080'); R(48, -18, 2, 2, '#667080'); }
      if (q.k === 'gelas') [30, 38, 46].forEach(a => { R(a, -18, 5, 7, '#c06a2c'); R(a, -19, 5, 2, '#fff1d0'); R(a + 3, -23, 1, 5, '#d8342b'); });
      g.drawImage(NTB.jajanan.look(q.id) && NTB.sprites.karakter(NTB.jajanan.look(q.id)), x + (q.k === 'panci' ? 14 : 12), y - 33);
      R(0, -10, 68, 14, '#7a4a35'); R(0, -10, 68, 2, '#a8684a'); for (let a = 6; a < 68; a += 9) R(a, -8, 1, 12, '#5f382b');
      for (let i = 0; i < 9; i++) { const a = -3 + i * 8.3 | 0; R(a, -40, 8, 9, i % 2 ? '#fff1d0' : q.a); R(a + 1, -31, 6, 2, i % 2 ? '#d9c7a0' : q.a); }
      const w = F.lebar(q.t) + 6; R(34 - (w >> 1), -7, w, 9, '#2a1420'); R(34 - (w >> 1), -7, w, 1, q.a); F.tengah(g, q.t, x + 34, y - 5, '#ffe08a');
    }
    roda(g, x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.sqrt(i * i + j * j); if (d <= r + 0.3) { if (d > r - 1.3) g.fillStyle = this.D('#332c3a'); else if (!i || !j || d < 1.5) g.fillStyle = this.D('#d9d2c8'); else continue; g.fillRect(x + i, y + j, 1, 1); } } }
    gerobak(g, x, y) {
      const R = (a, b, w, h, k) => { g.fillStyle = this.D(k); g.fillRect(x + a, y + b, w, h); };
      g.drawImage(NTB.sprites.karakter(NTB.jajanan.look('siomay')), x + 22, y - 41);
      R(2, -34, 2, 18, '#7a4a35'); R(40, -34, 2, 18, '#7a4a35'); R(-2, -38, 48, 5, '#2f7fb8'); R(-2, -34, 48, 2, '#fff1d0'); R(3, -29, 24, 13, '#bfe0ea'); R(3, -29, 24, 1, '#7a4a35'); R(14, -29, 1, 13, '#7a4a35'); [5, 9, 17, 21].forEach((a, i) => R(a, -20, 3, 3, i % 2 ? '#f0d9a8' : '#c98a5a')); R(30, -23, 9, 7, '#a9b3bf'); R(30, -24, 9, 1, '#dfe5ea');
      R(0, -16, 44, 13, '#3f9c6d'); R(0, -16, 44, 2, '#f4b62c'); R(44, -14, 8, 2, '#7a4a35'); F.tengah(g, 'SIOMAY', x + 22, y - 12, this.D('#fff1d0')); R(38, -3, 2, 6, '#5f382b'); this.roda(g, x + 9, y - 1, 5);
    }
    motor(g, x, y, k) {
      const R = (a, b, w, h, c) => { g.fillStyle = this.D(c); g.fillRect(x + a, y + b, w, h); };
      R(5, -9, 15, 4, k); R(17, -13, 4, 8, k); R(3, -12, 11, 3, '#332c3a'); R(1, -10, 5, 3, k); R(18, -17, 2, 5, '#8c8590'); R(16, -18, 5, 1, '#332c3a'); R(21, -14, 2, 2, '#ffe08a'); R(0, -8, 2, 2, '#ff6a4d'); R(8, -5, 7, 3, '#8c8590'); this.roda(g, x + 4, y - 3, 3); this.roda(g, x + 21, y - 3, 3);
    }
    pot(g, x, y) { const R = (a, b, w, h, k) => { g.fillStyle = this.D(k); g.fillRect(x + a, y + b, w, h); }; R(0, -7, 12, 7, '#c4683f'); R(-1, -8, 14, 2, '#dd8558'); [[-2, -14, 6], [3, -18, 6], [8, -14, 6], [2, -12, 8]].forEach(([a, b, s], i) => R(a, b, s, 6, i % 2 ? '#5dab58' : '#3f8a4f')); R(4, -17, 2, 2, '#ff8fa8'); R(9, -13, 2, 2, '#ff8fa8'); R(0, -12, 2, 2, '#ff8fa8'); }

    /* ---------- gambar per bingkai ---------- */
    gambarLangit(g, cam, t) {
      this.tiap(g, n => {
        const L = this.lapisan(n), al = g.globalAlpha; g.drawImage(L.langit, 0, 0);
        if (n === 'malam') for (const [x, y, k] of this.bintang) { if (Math.abs(x - this.w * 0.87) < 12 && Math.abs(y - this.tanah * 0.36) < 12) continue; const q = Math.sin(t * (0.6 + k * 2) + k * 40); if (q > -0.5) { g.fillStyle = k > 0.8 && q > 0.4 ? '#ffffff' : k > 0.4 ? '#9db8c9' : '#4f7189'; g.fillRect(x, y, 1, 1); } }
        this.awan.forEach((a, i) => { if (n === 'malam' && i % 3) return; const s = L.awan[a.j]; g.globalAlpha = al * (n === 'malam' ? 0.7 : 1); g.drawImage(s, Math.round((a.x + t * a.v) % (this.w + 120)) - 90, Math.round(a.y)); }); g.globalAlpha = al;
        if (n === 'pagi' || n === 'sore') { g.fillStyle = n === 'sore' ? '#3a2450' : '#5a6f80'; for (let i = 0; i < 6; i++) { const x = Math.round((t * 9 + i * 13 + (i % 2) * 5) % (this.w + 160)) - 60, y = Math.round(this.tanah * 0.42 + Math.abs(i - 2) * 5 + Math.sin(t + i) * 2), s = Math.sin(t * 7 + i) > 0 ? -1 : 1; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y + s, 1, 1); g.fillRect(x + 1, y + s, 1, 1); g.fillRect(x - 2, y + s, 1, 1); g.fillRect(x + 2, y + s, 1, 1); } }
      });
    }
    gambarBelakang(g, cam, t) {
      this.tiap(g, n => g.drawImage(this.lapisan(n).kota, -Math.round(cam * 0.25), 0)); this.tiap(g, n => g.drawImage(this.lapisan(n).tengah, -Math.round(cam * 0.5), 0)); this.tiap(g, n => g.drawImage(this.lapisan(n).plaza, -cam, 0));
      const W = ['#d8342b', '#f4b62c', '#3f9c6d', '#9fdcf5', '#e67fa8'], nyala = FASE[this.k < 0.5 ? this.dari : this.ke].lampu > 0;
      for (let i = -1; i < LAMPU.length; i++) {
        const a = i < 0 ? -60 : LAMPU[i], b = i + 1 < LAMPU.length ? LAMPU[i + 1] : DUNIA + 60, n = Math.round((b - a) / 10);
        for (let j = 0; j <= n * 5; j++) {
          const k = j / (n * 5), x = Math.round(a + (b - a) * k - cam); if (x < -4 || x > this.w + 4) continue;
          const y = Math.round(this.tanah - 62 + 4 * k * (1 - k) * 15); g.fillStyle = '#2a2536'; g.fillRect(x, y, 2, 1);
          if (j % 5 === 2) { const m = (j / 5 | 0) + i, on = nyala && Math.sin(t * 2.4 + m * 1.7) > -0.45; g.fillStyle = on || !nyala ? W[Math.abs(m) % 5] : '#4a4152'; g.fillRect(x, y + 1, 2, 3); if (on) { g.fillStyle = '#fff8e0'; g.fillRect(x, y + 1, 1, 1); } }
        }
      }
      // merah putih berkibar
      const m = this.terang < 0.1; for (let i = 0; i < 24; i++) { const x = 706 + i - cam, y = this.tanah - 71 + Math.round(Math.sin(t * 4 - i * 0.45) * i / 14); g.fillStyle = m ? '#b52b2b' : '#e0332c'; g.fillRect(x, y, 1, 8); g.fillStyle = m ? '#c9c4cc' : '#ffffff'; g.fillRect(x, y + 8, 1, 8); }
    }
    /* Banner ramping dan tembus pandang. Digambar SEBELUM kembang api, jadi ledakan selalu tampil di depannya.
       sisa: detik menuju target. status: 'normal' | 'simulasi' | 'pesta' */
    get kotakPapan() { return { x: Math.round((this.w - 152) / 2), y: this.papanY || 5, w: 152, h: 36 }; }
    gambarPapan(g, sisa, status, t) {
      const { x, y, w, h } = this.kotakPapan, cx = x + w / 2, R = (a, b, c, d, q) => { g.fillStyle = q; g.fillRect(x + a, y + b, c, d); };
      R(0, 0, w, h, 'rgba(24,15,30,.56)'); [[0, 0, w, 1], [0, h - 1, w, 1], [0, 1, 1, h - 2], [w - 1, 1, 1, h - 2]].forEach(q => R(...q, 'rgba(224,68,52,.85)'));
      [12, w - 14].forEach(a => { for (let i = -y; i < 0; i++) R(a, i, 2, 1, i % 2 ? '#c9a66b' : '#7a5a34'); });
      for (let i = 0; i < 9; i++) { const a = Math.round(i * (w - 3) / 8), on = (i + Math.floor(t * (status === 'pesta' ? 8 : 2.5))) % 3; R(a, h - 2, 3, 3, on ? '#ffe08a' : '#8a5418'); }
      if (status === 'pesta') { const q = Math.floor(t * 4) % 2; F.tengah(g, 'SELAMAT TAHUN BARU', cx, y + 4, q ? '#ffe08a' : '#ffb39a', 2); F.angka(g, '2027', Math.round(cx - 23), y + 18, 2, q ? '#fff1d0' : '#f4b62c'); return; }
      F.tengah(g, status === 'simulasi' ? 'SIMULASI 2027' : 'HITUNG MUNDUR 2027', cx, y + 4, '#fff1d0');
      if (sisa <= 10) { const s = String(Math.max(0, sisa)); F.angka(g, s, Math.round(cx - (s.length * 18 - 3) / 2), y + 11, 3, t % 1 < 0.5 ? '#ff7a5c' : '#ffe08a'); return; }
      const v = [Math.floor(sisa / 86400), Math.floor(sisa / 3600) % 24, Math.floor(sisa / 60) % 60, sisa % 60], L = ['HARI', 'JAM', 'MENIT', 'DETIK'];
      v.forEach((n, i) => { const a = Math.round(cx - 66 + i * 37); F.angka(g, String(n).padStart(2, '0'), a, y + 11, 2, '#ffc83d'); F.tengah(g, L[i], a + 11, y + 27, '#ffd9cc'); if (i < 3 && sisa % 2 === 0) { g.fillStyle = '#ffc83d'; g.fillRect(a + 28, y + 14, 2, 2); g.fillRect(a + 28, y + 20, 2, 2); } });
    }
  }
  NTB.Latar = Latar; NTB.DUNIA = DUNIA;
})();
